#!/usr/bin/env python3
"""Independent, read-only NumPy reference calculation for PROTEINLABOR V0.2b.2.

Run with Python 3 and NumPy. Original PDB files and manifest are never written.
Only --output-dir receives numeric-oracle.json and ca-residuals.csv; --check
recalculates and compares existing outputs without writing any files.
Column-vector convention: transformed_mobile = R @ mobile + t.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import math
import platform
from collections import Counter
from pathlib import Path

import numpy as np


DATA_COMMIT = "2c3487e903fdf6184171ec57a42280d4e8241f16"
MANIFEST_SHA = "cc11edacab452001979e63669ef7c204302b0706bf1ff522b587f3660ce37c86"
EXPECTED = {
    "wt": ("3HS4", 436185, "318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb"),
    "h94n": ("2H4N", 202905, "7ed9d71f2028945818e2cea210d3da2713859c8fd2924ba3f46885e32bba6067"),
}
POSITIONS = list(range(4, 261))
RANK_RTOL = 1e-12
CHECK_ATOL = 1e-9


class FitError(ValueError):
    """The inputs do not determine the requested unique proper rigid fit."""


def rank_from_singular(s):
    return int(np.count_nonzero(s > s[0] * RANK_RTOL)) if len(s) and s[0] > 0 else 0


def kabsch(moving, reference):
    """Equal-weight fit; no scale, reflection, trimming, or atom rematching."""
    x = np.asarray(moving, dtype=np.float64)
    y = np.asarray(reference, dtype=np.float64)
    if x.ndim != 2 or x.shape[1:] != (3,) or y.shape != x.shape:
        raise FitError("Both inputs must have equal shape (N, 3).")
    if len(x) < 3:
        raise FitError("At least three point pairs are required.")
    if not np.all(np.isfinite(x)) or not np.all(np.isfinite(y)):
        raise FitError("All coordinates must be finite.")
    cx, cy = x.mean(axis=0), y.mean(axis=0)
    xc, yc = x - cx, y - cy
    sx = np.linalg.svd(xc, compute_uv=False)
    sy = np.linalg.svd(yc, compute_uv=False)
    if min(rank_from_singular(sx), rank_from_singular(sy)) < 2:
        raise FitError("Coincident or collinear points do not determine a unique rotation.")
    h = xc.T @ yc
    u, s, vt = np.linalg.svd(h)
    if rank_from_singular(s) < 2:
        raise FitError("Cross-covariance is too degenerate for a unique rotation.")
    unconstrained_det = float(np.linalg.det(u @ vt))
    sign = 1.0 if unconstrained_det >= 0 else -1.0
    if sign < 0 and abs(s[-2] - s[-1]) <= RANK_RTOL * s[0]:
        raise FitError("The best proper rotation is not unique in this reflection case.")
    # NumPy stores points as rows; transpose this matrix for column-vector use.
    r_row = u @ np.diag([1.0, 1.0, sign]) @ vt
    r = r_row.T
    t = cy - r @ cx
    fitted = x @ r.T + t
    delta = fitted - y
    distances = np.linalg.norm(delta, axis=1)
    determinant = float(np.linalg.det(r))
    orth_error = float(np.linalg.norm(r.T @ r - np.eye(3), ord="fro"))
    if abs(determinant - 1.0) > 1e-10 or orth_error > 1e-10:
        raise FitError("Result is not a proper orthonormal rotation.")
    return {
        "pairCount": len(x),
        "movingCentroidAngstrom": cx.tolist(),
        "referenceCentroidAngstrom": cy.tolist(),
        "crossCovarianceMovingTransposeReference": h.tolist(),
        "crossCovarianceSingularValues": s.tolist(),
        "movingCenteredSingularValues": sx.tolist(),
        "referenceCenteredSingularValues": sy.tolist(),
        "movingCenteredRank": rank_from_singular(sx),
        "referenceCenteredRank": rank_from_singular(sy),
        "crossCovarianceRank": rank_from_singular(s),
        "rotationRowsForColumnVectors": r.tolist(),
        "rotationForRowVectors": r_row.tolist(),
        "translationAngstrom": t.tolist(),
        "rotationDeterminant": determinant,
        "unconstrainedOrthogonalDeterminant": unconstrained_det,
        "reflectionCorrectionUsed": sign < 0,
        "orthogonalityFrobeniusError": orth_error,
        "scale": 1.0,
        "rmsdAngstrom": float(np.sqrt(np.mean(distances**2))),
        "sumSquaredResidualsAngstrom2": float(np.sum(distances**2)),
        "rawCoordinateRmsdAngstrom": float(np.sqrt(np.mean(np.sum((x - y)**2, axis=1)))),
        "fittedCoordinatesAngstrom": fitted.tolist(),
        "residualVectorsAngstrom": delta.tolist(),
        "residualDistancesAngstrom": distances.tolist(),
    }


def horn_crosscheck(x, y):
    """Independent 4x4 symmetric eigensolve; scale is explicitly fixed at 1."""
    cx, cy = x.mean(axis=0), y.mean(axis=0)
    h = (x - cx).T @ (y - cy)
    xx, xy, xz = h[0]
    yx, yy, yz = h[1]
    zx, zy, zz = h[2]
    n = np.array([
        [xx + yy + zz, yz - zy, zx - xz, xy - yx],
        [yz - zy, xx - yy - zz, xy + yx, zx + xz],
        [zx - xz, xy + yx, -xx + yy - zz, yz + zy],
        [xy - yx, zx + xz, yz + zy, -xx - yy + zz],
    ])
    values, vectors = np.linalg.eigh(n)
    q = vectors[:, -1]  # Largest ALGEBRAIC eigenvalue, not largest magnitude.
    for component in q:
        if abs(component) > 1e-15:
            if component < 0:
                q = -q
            break
    w, a, b, c = q
    r = np.array([
        [1 - 2*(b*b + c*c), 2*(a*b - w*c), 2*(a*c + w*b)],
        [2*(a*b + w*c), 1 - 2*(a*a + c*c), 2*(b*c - w*a)],
        [2*(a*c - w*b), 2*(b*c + w*a), 1 - 2*(a*a + b*b)],
    ])
    t = cy - r @ cx
    return {
        "matrix": n.tolist(),
        "eigenvaluesAscending": values.tolist(),
        "topEigenvalueGap": float(values[-1] - values[-2]),
        "quaternionWXYZ": q.tolist(),
        "rotationRowsColumnVectorConvention": r.tolist(),
        "translationAngstrom": t.tolist(),
        "rmsdAngstrom": float(np.sqrt(np.mean(np.sum((x @ r.T + t - y)**2, axis=1)))),
    }


def parse_original(path):
    text = path.read_text(encoding="ascii")
    models = sum(line.startswith("MODEL ") for line in text.splitlines())
    if models > 1:
        raise ValueError("Pinned sources must contain exactly one coordinate model.")
    result = []
    for line in text.splitlines():
        if line[:6] not in ("ATOM  ", "HETATM"):
            continue
        atom = {
            "record": line[:6].strip(), "serial": int(line[6:11]),
            "atom": line[12:16].strip(), "altLoc": line[16:17].strip(),
            "resn": line[17:20].strip(), "chain": line[21:22],
            "resi": int(line[22:26]), "icode": line[26:27].strip(),
            "xyz": [float(line[30:38]), float(line[38:46]), float(line[46:54])],
            "occupancy": float(line[54:60]), "bFactor": float(line[60:66]),
            "element": line[76:78].strip(),
        }
        if not all(math.isfinite(v) for v in atom["xyz"] + [atom["occupancy"]]):
            raise ValueError("Non-finite source coordinate or occupancy.")
        result.append(atom)
    return result


def atom_key(a):
    return a["chain"], a["resi"], a["icode"], a["resn"]


def load_curated(data_dir):
    manifest_path = data_dir / "manifest.json"
    raw_manifest = manifest_path.read_bytes()
    if hashlib.sha256(raw_manifest).hexdigest() != MANIFEST_SHA:
        raise ValueError("Manifest hash differs from the independently pinned source.")
    manifest = json.loads(raw_manifest)
    data = {}
    for role, expected in EXPECTED.items():
        spec = manifest["structures"][role]
        pdbid, expected_bytes, expected_sha = expected
        raw = (data_dir / spec["file"]).read_bytes()
        if (spec["pdbId"], len(raw), hashlib.sha256(raw).hexdigest()) != expected:
            raise ValueError(f"Source identity check failed: {role}.")
        mapping = spec["modeled"]["mapping"]
        if [r["referencePosition"] for r in mapping] != POSITIONS:
            raise ValueError("Exactly P00918 positions 4–260 are required, in that order.")
        keys = [(spec["chain"], r["resi"], r["icode"], r["resn"]) for r in mapping]
        if len(set(keys)) != 257:
            raise ValueError("Mapping must be bijective within each source.")
        atoms = parse_original(data_dir / spec["file"])
        raw_ca = [a for a in atoms if a["record"] == "ATOM" and a["chain"] == spec["chain"] and a["atom"] == "CA"]
        pairs = []
        alternatives = []
        for residue, key in zip(mapping, keys):
            all_loci = [a for a in raw_ca if atom_key(a) == key]
            kept = [a for a in all_loci if a["altLoc"] in ("", "A")]
            if len(kept) != 1 or kept[0]["element"] != "C" or kept[0]["occupancy"] <= 0:
                raise ValueError(f"Missing, duplicate, or invalid C-alpha: {role} {residue}.")
            selected = dict(kept[0], referencePosition=residue["referencePosition"])
            pairs.append(selected)
            if len(all_loci) != 1 or kept[0]["occupancy"] != 1:
                alternatives.append({"referencePosition": residue["referencePosition"], "selectedAltLoc": kept[0]["altLoc"], "atoms": all_loci})
        if len(pairs) != 257:
            raise ValueError("Fit must retain all 257 C-alpha atoms.")
        if role == "wt":
            if len(alternatives) != 1 or alternatives[0]["referencePosition"] != 238:
                raise ValueError("Unexpected C-alpha alternative-location pattern.")
            if sorted((a["altLoc"], a["occupancy"]) for a in alternatives[0]["atoms"]) != [("A", 0.5), ("B", 0.5)]:
                raise ValueError("Expected GLU A239 A/B, occupancy 0.50 each.")
        elif alternatives:
            raise ValueError("Unexpected alternative or partial C-alpha in 2H4N.")
        protein = [a for a in atoms if a["record"] == "ATOM" and atom_key(a) in set(keys) and a["altLoc"] in ("", "A") and a["element"] not in ("H", "D")]
        ligand = [a for a in atoms if atom_key(a) == atom_key(spec["ligand"]) and a["altLoc"] in ("", "A") and a["element"] not in ("H", "D")]
        zinc = [a for a in atoms if atom_key(a) == atom_key(spec["zinc"]) and a["atom"] == spec["zinc"]["atom"] and a["altLoc"] in ("", "A")]
        if (len(protein), len(ligand), len(zinc)) != (spec["proteinAtomCount"], 13, 1):
            raise ValueError("Curated full-model atom counts differ from the manifest.")
        data[role] = {
            "source": {"pdbId": pdbid, "file": spec["file"], "bytes": expected_bytes,
                       "sha256": expected_sha, "downloadUrl": spec["sourceUrl"],
                       "resolutionAngstrom": spec["resolutionAngstrom"]},
            "spec": spec, "ca": pairs, "alternatives": alternatives,
            "rawCaRecordCount": len(raw_ca), "ligand": ligand, "zinc": zinc,
            "displayAtoms": protein + ligand + zinc,
        }
    return manifest, data


def self_checks():
    fixtures = []
    base = np.array([[0., 0., 0.], [1., 0., 0.], [0., 2., 0.], [0., 0., 3.], [1., 2., 4.]])
    angle = np.deg2rad(37.)
    r = np.array([[np.cos(angle), -np.sin(angle), 0.], [np.sin(angle), np.cos(angle), 0.], [0., 0., 1.]])
    offset = np.array([3., -7., 2.])
    triangle = np.array([[0., 0., 0.], [1., 0., 0.], [0., 2., 0.]])
    cases = [
        ("identity", base, base, True),
        ("known_rotation_translation", base, base @ r.T + offset, True),
        ("rotation_180_degrees", base, base @ np.diag([1., -1., -1.]) + offset, True),
        ("three_noncollinear_planar_points", triangle, triangle @ r.T + offset, True),
        ("reflection_requires_positive_residual", base, base @ np.diag([-1., 1., 1.]), False),
        ("scale_change_is_not_removed", base, 1.2 * base, False),
    ]
    for name, x, y, should_zero in cases:
        fit = kabsch(x, y)
        if should_zero:
            assert fit["rmsdAngstrom"] < 1e-12, name
        else:
            assert fit["rmsdAngstrom"] > 1e-3, name
        assert abs(fit["rotationDeterminant"] - 1) < 1e-12, name
        fixtures.append({"name": name, "status": "PASS", "rmsdAngstrom": fit["rmsdAngstrom"], "determinant": fit["rotationDeterminant"]})
    octahedron = np.array([[1.,0,0],[-1.,0,0],[0,1.,0],[0,-1.,0],[0,0,1.],[0,0,-1.]])
    invalid = [
        ("fewer_than_three_pairs", base[:2], base[:2]),
        ("coincident_points", np.zeros((3, 3)), np.zeros((3, 3))),
        ("collinear_points", np.array([[0.,0,0],[1.,0,0],[2.,0,0]]), np.array([[0.,0,0],[1.,0,0],[2.,0,0]])),
        ("unequal_shapes", base, base[:-1]),
        ("non_finite_coordinate", np.where(np.arange(15).reshape(5,3) == 1, np.nan, base), base),
        ("ambiguous_symmetric_reflection", octahedron, octahedron @ np.diag([-1.,1.,1.])),
    ]
    for name, x, y in invalid:
        try:
            kabsch(x, y)
        except FitError as exc:
            fixtures.append({"name": name, "status": "PASS", "rejectedReason": str(exc)})
        else:
            raise AssertionError(f"Expected controlled rejection: {name}")
    return fixtures


def produce(data_dir):
    manifest, data = load_curated(data_dir)
    x = np.array([a["xyz"] for a in data["h94n"]["ca"]])
    y = np.array([a["xyz"] for a in data["wt"]["ca"]])
    fit = kabsch(x, y)
    horn = horn_crosscheck(x, y)
    r = np.array(fit["rotationRowsForColumnVectors"])
    t = np.array(fit["translationAngstrom"])
    assert np.max(np.abs(r - np.array(horn["rotationRowsColumnVectorConvention"]))) < 1e-12
    assert abs(fit["rmsdAngstrom"] - horn["rmsdAngstrom"]) < 1e-12
    reverse = kabsch(y, x)
    assert np.max(np.abs(np.array(reverse["rotationRowsForColumnVectors"]) - r.T)) < 1e-12
    assert np.max(np.abs(np.array(reverse["translationAngstrom"]) + r.T @ t)) < 1e-12
    pairs = []
    for i, position in enumerate(POSITIONS):
        pairs.append({
            "referencePosition": position,
            "reference": data["wt"]["ca"][i], "moving": data["h94n"]["ca"][i],
            "transformedMovingXYZ": fit["fittedCoordinatesAngstrom"][i],
            "residualVectorAngstrom": fit["residualVectorsAngstrom"][i],
            "distanceAngstrom": fit["residualDistancesAngstrom"][i],
        })
    distances = np.array(fit["residualDistancesAngstrom"])
    alternative_b = next(a for a in data["wt"]["alternatives"][0]["atoms"] if a["altLoc"] == "B")
    yb = y.copy()
    yb[POSITIONS.index(238)] = alternative_b["xyz"]
    sensitivity_b = kabsch(x, yb)
    witnesses = []
    for a in data["h94n"]["ligand"] + data["h94n"]["zinc"]:
        witnesses.append({"sourceAtom": a, "transformedXYZ": (r @ np.array(a["xyz"]) + t).tolist()})
    mobile_display = np.array([a["xyz"] for a in data["h94n"]["displayAtoms"]])
    transformed_display = mobile_display @ r.T + t
    maximum_distance_change = 0.0
    for start in range(0, len(mobile_display), 128):
        before = np.linalg.norm(mobile_display[start:start+128, None] - mobile_display[None], axis=2)
        after = np.linalg.norm(transformed_display[start:start+128, None] - transformed_display[None], axis=2)
        maximum_distance_change = max(maximum_distance_change, float(np.max(np.abs(before - after))))
    summary = {k: v for k, v in fit.items() if k not in {"fittedCoordinatesAngstrom", "residualVectorsAngstrom", "residualDistancesAngstrom"}}
    summary.update({
        "position94DistanceAngstrom": distances[POSITIONS.index(94)].item(),
        "minimumDistanceAngstrom": float(distances.min()),
        "medianDistanceAngstrom": float(np.median(distances)),
        "maximumDistanceAngstrom": float(distances.max()),
        "maximumDistanceReferencePosition": POSITIONS[int(np.argmax(distances))],
    })
    oracle = {
        "schemaVersion": 1, "purpose": "Independent numerical oracle, not an experimental uncertainty estimate",
        "environment": {"python": platform.python_version(), "numpy": np.__version__},
        "inputs": {"dataCommit": DATA_COMMIT, "manifestSha256": MANIFEST_SHA,
                   "referenceAccession": manifest["reference"]["accession"], "referenceSequenceVersion": manifest["reference"]["sequenceVersion"],
                   "referenceSequenceSha256": manifest["reference"]["sequenceSha256"],
                   "sources": {role: d["source"] for role, d in data.items()}},
        "policy": {"moving": "2H4N", "reference": "3HS4", "proteinChain": "A",
                   "pairing": "Explicit curated P00918 positions 4–260; no sequence realignment", "atom": "CA (element C)",
                   "alternateLocations": ["", "A"], "weights": "All 257 weights equal to 1, including position 94 and occupancy-0.50 CA at position 238",
                   "reflectionAllowed": False, "scalingAllowed": False, "outlierTrimming": False,
                   "ligandOrZincUsedInFit": False, "columnVectorEquation": "p_transformed = R @ p_moving + t",
                   "rotationArrayStorage": "Three rows, each containing three entries; this is not a flattened WebGL column-major array",
                   "rmsdEquation": "sqrt(sum_i(||R*x_i+t-y_i||^2)/257)", "unit": "angstrom"},
        "selectionChecks": {role: {"rawCaRecords": d["rawCaRecordCount"], "selectedCaCount": len(d["ca"]),
                                     "selectedAltLocCounts": dict(Counter(a["altLoc"] for a in d["ca"])),
                                     "selectedOccupancyCounts": dict(Counter(str(a["occupancy"]) for a in d["ca"])),
                                     "alternativesOrPartialOccupancies": d["alternatives"]} for role, d in data.items()},
        "result": summary, "hornIndependentEigensolve": horn,
        "sensitivityNotUsedInMainFit": {"change": "Only 3HS4 CA at reference 238 uses B instead of A", "pairCount": 257,
                                           "rmsdAngstrom": sensitivity_b["rmsdAngstrom"],
                                           "rmsdDifferenceAngstrom": sensitivity_b["rmsdAngstrom"] - fit["rmsdAngstrom"], "uiOption": False},
        "rigidModelChecks": {"transformedDisplayAtomCount": len(mobile_display),
                             "maximumChangeOfAnyWithinModelDistanceAngstrom": maximum_distance_change,
                             "inverseRotationMaximumEntryDifference": float(np.max(np.abs(np.array(reverse["rotationRowsForColumnVectors"]) - r.T))),
                             "ligandAndZincWitnessAtoms": witnesses},
        "mathematicalSelfChecks": self_checks(), "pairs": pairs,
    }
    return oracle


def residual_csv(oracle):
    out = io.StringIO(newline="")
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(["reference_position", "reference_resn", "reference_pdb_resi", "reference_icode", "reference_atom_serial", "reference_altloc", "reference_occupancy", "reference_x", "reference_y", "reference_z", "moving_resn", "moving_pdb_resi", "moving_icode", "moving_atom_serial", "moving_altloc", "moving_occupancy", "moving_x", "moving_y", "moving_z", "fitted_x", "fitted_y", "fitted_z", "residual_x", "residual_y", "residual_z", "distance_angstrom"])
    for p in oracle["pairs"]:
        a, b = p["reference"], p["moving"]
        writer.writerow([p["referencePosition"], a["resn"], a["resi"], a["icode"], a["serial"], a["altLoc"], a["occupancy"], *a["xyz"], b["resn"], b["resi"], b["icode"], b["serial"], b["altLoc"], b["occupancy"], *b["xyz"], *p["transformedMovingXYZ"], *p["residualVectorAngstrom"], p["distanceAngstrom"]])
    return out.getvalue()


def compare_recursive(actual, expected, path="root"):
    if path == "root.environment":
        return  # Reproducible across compatible Python/NumPy builds.
    if isinstance(actual, float) and isinstance(expected, (float, int)):
        if not math.isclose(actual, expected, abs_tol=CHECK_ATOL, rel_tol=1e-12):
            raise AssertionError(f"Numeric mismatch at {path}: {actual} != {expected}")
    elif isinstance(actual, dict) and isinstance(expected, dict):
        assert actual.keys() == expected.keys(), path
        for key in actual:
            compare_recursive(actual[key], expected[key], path + "." + key)
    elif isinstance(actual, list) and isinstance(expected, list):
        assert len(actual) == len(expected), path
        for i, (a, b) in enumerate(zip(actual, expected)):
            compare_recursive(a, b, f"{path}[{i}]")
    else:
        assert actual == expected, f"Mismatch at {path}: {actual} != {expected}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", type=Path, default=Path(__file__).resolve().parents[3] / "data" / "ca2-h94n-v1")
    parser.add_argument("--output-dir", type=Path, default=Path(__file__).resolve().parent)
    parser.add_argument("--check", action="store_true", help="Recompute and compare existing files; no writes")
    args = parser.parse_args()
    result = produce(args.data_dir)
    oracle_path = args.output_dir / "numeric-oracle.json"
    csv_path = args.output_dir / "ca-residuals.csv"
    if args.check:
        compare_recursive(result, json.loads(oracle_path.read_text()))
        old_rows = list(csv.reader(io.StringIO(csv_path.read_text())))
        new_rows = list(csv.reader(io.StringIO(residual_csv(result))))
        assert len(old_rows) == len(new_rows) == 258
        for i, (old, new) in enumerate(zip(old_rows, new_rows)):
            assert len(old) == len(new)
            for j, (a, b) in enumerate(zip(old, new)):
                try:
                    af, bf = float(a), float(b)
                except ValueError:
                    assert a == b, (i, j, a, b)
                else:
                    assert math.isclose(af, bf, abs_tol=CHECK_ATOL, rel_tol=1e-12), (i, j, a, b)
        print("PASS: original input identities, all 257 C-alpha pairs, numeric oracle, CSV, Horn/SVD agreement, rigid distances, 12 mathematical controls")
    else:
        args.output_dir.mkdir(parents=True, exist_ok=True)
        oracle_path.write_text(json.dumps(result, indent=2, ensure_ascii=False, allow_nan=False) + "\n")
        csv_path.write_text(residual_csv(result))
        print(f"Written: {oracle_path.name}, {csv_path.name}")
    print(json.dumps({k: result["result"][k] for k in ("pairCount", "rmsdAngstrom", "position94DistanceAngstrom", "rotationDeterminant")}, ensure_ascii=False))


if __name__ == "__main__":
    main()

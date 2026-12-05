"""Rebuild or verify the pinned CA2/H94N manifest from original source snapshots.

Run from any directory:
    python docs/v0.2b.1/curation/curate.py --check
    python docs/v0.2b.1/curation/curate.py

Only Python's standard library is needed. No network request or app edit occurs.
The small category reader is restricted to the single-line loop/scalar mmCIF
categories used below; it is not a general mmCIF parser. A --check run writes
nothing. A normal run writes only data/ca2-h94n-v1/manifest.json.
"""
from collections import Counter, defaultdict
from pathlib import Path
import argparse
import hashlib
import json
import math
import shlex
import sys

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent.parent.parent
DATA = REPO / "data" / "ca2-h94n-v1"
EVIDENCE = ROOT / "sources"
SOURCE_INDEX = json.loads((ROOT / "source-index.json").read_text())
UNIPROT = json.loads((EVIDENCE / "P00918-reference.json").read_text())
SEQUENCE = UNIPROT["sequence"]["value"]
assert len(SEQUENCE) == 260
THREE = dict(zip(
    "ALA ARG ASN ASP CYS GLN GLU GLY HIS ILE LEU LYS MET PHE PRO SER THR TRP TYR VAL".split(),
    "ARNDCQEGHILKMFPSTWYV"))


def category(path, name):
    lines = path.read_text().splitlines()
    indices = [i for i, line in enumerate(lines) if line.startswith("_" + name + ".")]
    if not indices:
        return []
    start = indices[0]
    if lines[start - 1].strip() == "loop_":
        keys, i = [], start
        while lines[i].startswith("_"):
            keys.append(lines[i].strip().split(".", 1)[1])
            i += 1
        words = []
        while i < len(lines) and lines[i].strip() != "#":
            words.extend(shlex.split(lines[i]))
            i += 1
        assert len(words) % len(keys) == 0
        return [dict(zip(keys, words[i:i + len(keys)]))
                for i in range(0, len(words), len(keys))]
    result = {}
    for i in indices:
        parts = shlex.split(lines[i])
        assert len(parts) == 2, (name, lines[i])
        result[parts[0].split(".", 1)[1]] = parts[1]
    return [result]


def atom_key(atom):
    return (atom["auth_asym_id"], int(atom["auth_seq_id"]),
            atom["auth_comp_id"], atom["auth_atom_id"], atom["label_alt_id"])


def xyz(atom):
    return [float(atom["Cartn_" + axis]) for axis in "xyz"]


def audit(pdb_id, offset, expected_mutations, active_zinc, active_azm):
    cif = EVIDENCE / (pdb_id + ".cif")
    polymer = json.loads((EVIDENCE / (pdb_id + "-polymer.json")).read_text())
    seq = polymer["entity_poly"]["pdbx_seq_one_letter_code_can"]
    assert len(seq) == 260 - offset
    differences = [[i + 1 + offset, a, b]
                   for i, (a, b) in enumerate(zip(SEQUENCE[offset:], seq)) if a != b]
    assert differences == expected_mutations
    alignment = polymer["rcsb_polymer_entity_align"][0]
    assert alignment["provenance_source"] == "SIFTS"
    assert alignment["reference_database_accession"] == "P00918"
    assert alignment["aligned_regions"] == [
        {"entity_beg_seq_id": 1, "length": len(seq), "ref_beg_seq_id": 1 + offset}]

    atoms = category(cif, "atom_site")
    assert {a["pdbx_PDB_model_num"] for a in atoms} == {"1"}
    assert all(a["pdbx_PDB_ins_code"] in ("?", ".") for a in atoms)
    assert not any(a["type_symbol"] in ("H", "D") for a in atoms)
    # Independently confirm that the immutable PDB actually loaded by the app
    # has the same atom identities, occupancies and coordinates as its mmCIF.
    pdb_lines = (DATA / (pdb_id + ".pdb")).read_text().splitlines()
    pdb_atoms = [line for line in pdb_lines if line.startswith(("ATOM  ", "HETATM"))]
    assert len(pdb_atoms) == len(atoms)
    for line, atom in zip(pdb_atoms, atoms):
        assert line[:6].strip() == atom["group_PDB"]
        assert line[12:16].strip() == atom["auth_atom_id"]
        assert (line[16].strip() or ".") == atom["label_alt_id"]
        assert line[17:20].strip() == atom["auth_comp_id"]
        assert line[21] == atom["auth_asym_id"]
        assert int(line[22:26]) == int(atom["auth_seq_id"])
        assert not line[26].strip()
        assert line[76:78].strip() == atom["type_symbol"]
        assert float(line[54:60]) == float(atom["occupancy"])
        assert [float(line[i:i+8]) for i in (30, 38, 46)] == xyz(atom)
    protein = [a for a in atoms if a["group_PDB"] == "ATOM"]
    assert {a["label_asym_id"] for a in protein} == {"A"}
    assert {a["auth_asym_id"] for a in protein} == {"A"}
    selected_protein = [a for a in protein if a["label_alt_id"] in (".", "A")]
    unique_keys = [(a["auth_asym_id"], a["auth_seq_id"], a["auth_atom_id"])
                   for a in selected_protein]
    assert len(unique_keys) == len(set(unique_keys))
    modeled_labels = {int(a["label_seq_id"]) for a in protein}
    assert len(modeled_labels) == 257
    assert {pos + offset for pos in modeled_labels} == set(range(4, 261))
    scheme = category(cif, "pdbx_poly_seq_scheme")
    assert len(scheme) == len(seq)
    mapping = []
    for row in scheme:
        label = int(row["seq_id"])
        uniprot = label + offset
        author = int(row["pdb_seq_num"])
        assert THREE[row["mon_id"]] == seq[label - 1]
        assert author == uniprot + int(uniprot >= 126)
        mapping.append({"uniprot_position": uniprot, "label_seq_id": label,
                        "pdb_number": author, "residue": row["mon_id"],
                        "modeled": label in modeled_labels})

    components = defaultdict(list)
    for atom in atoms:
        if atom["group_PDB"] == "HETATM":
            components[(atom["label_asym_id"], atom["auth_asym_id"],
                        int(atom["auth_seq_id"]), atom["auth_comp_id"])].append(atom)
    instances = []
    for (label_chain, auth_chain, auth_num, name), instance in components.items():
        if name == "HOH":
            continue
        instances.append({"label_asym_id": label_chain, "auth_asym_id": auth_chain,
                          "auth_seq_id": auth_num, "comp_id": name,
                          "atom_count": len(instance),
                          "altlocs": sorted({a["label_alt_id"] for a in instance}),
                          "occupancies": sorted({float(a["occupancy"]) for a in instance})})
    chosen = [a for a in atoms if a["auth_asym_id"] == "A" and
              ((a["auth_comp_id"] == "AZM" and int(a["auth_seq_id"]) == active_azm)
               or (a["auth_comp_id"] == "ZN" and int(a["auth_seq_id"]) == active_zinc))]
    assert len(chosen) == 14
    assert all(a["label_alt_id"] == "." and float(a["occupancy"]) == 1 for a in chosen)
    zinc = next(a for a in chosen if a["auth_comp_id"] == "ZN")
    links = category(cif, "struct_conn")
    chosen_links = []
    for link in links:
        endpoints = [dict(chain=link[f"ptnr{i}_auth_asym_id"],
                          resi=int(link[f"ptnr{i}_auth_seq_id"]),
                          resn=link[f"ptnr{i}_auth_comp_id"],
                          atom=link[f"ptnr{i}_label_atom_id"],
                          symmetry=link[f"ptnr{i}_symmetry"]) for i in (1, 2)]
        if any(e["resn"] == "ZN" and e["resi"] == active_zinc for e in endpoints):
            assert link["conn_type_id"] == "metalc"
            assert all(e["symmetry"] == "1_555" for e in endpoints)
            partner = next(e for e in endpoints if e["resn"] != "ZN")
            matches = [a for a in atoms if a["auth_asym_id"] == partner["chain"]
                       and int(a["auth_seq_id"]) == partner["resi"]
                       and a["auth_atom_id"] == partner["atom"]
                       and a["auth_comp_id"] == partner["resn"]]
            assert len(matches) == 1
            measured = math.dist(xyz(zinc), xyz(matches[0]))
            assert abs(measured - float(link["pdbx_dist_value"])) < .001
            chosen_links.append({"partner": partner,
                                 "deposited_distance_A": float(link["pdbx_dist_value"]),
                                 "calculated_distance_A": round(measured, 6)})
    assert len(chosen_links) == 4
    alt_residues = sorted({(int(a["auth_seq_id"]), a["auth_comp_id"])
                           for a in protein if a["label_alt_id"] != "."})
    site94 = [a for a in protein if int(a["auth_seq_id"]) == 94]
    assert {a["auth_comp_id"] for a in site94} == ({"ASN"} if offset else {"HIS"})
    assert all(a["label_alt_id"] == "." and float(a["occupancy"]) == 1 for a in site94)
    return {
        "pdb_id": pdb_id, "protein_chain_auth_and_label": "A",
        "method": category(cif, "exptl")[0]["method"],
        "resolution_A": float(category(cif, "refine")[0]["ls_d_res_high"]),
        "deposited_sequence": seq, "deposited_count": len(seq),
        "deposited_uniprot_range": [1 + offset, 260], "substitutions": differences,
        "modeled_count": 257, "modeled_uniprot_range": [4, 260],
        "not_deposited_uniprot_positions": list(range(1, offset + 1)),
        "deposited_but_unmodeled_uniprot_positions": list(range(offset + 1, 4)),
        "mapping": mapping, "current_sifts_alignment": alignment,
        "total_atom_count": len(atoms), "protein_atoms_all_altlocs": len(protein),
        "parsed_atom_count": sum(a["label_alt_id"] in (".", "A") for a in atoms),
        "protein_atoms_blank_and_A": len(selected_protein),
        "water_atom_count": sum(a["auth_comp_id"] == "HOH" for a in atoms),
        "nonwater_nonpolymer_instances": instances,
        "selected_active_zinc_auth_resi": active_zinc,
        "selected_active_azm_auth_resi": active_azm,
        "selected_active_components_have_no_altlocs_and_full_occupancy": True,
        "selected_zinc_deposited_connections": chosen_links,
        "protein_residues_with_altlocs_auth_numbering": alt_residues,
        "all_altloc_counts": dict(Counter(a["label_alt_id"] for a in atoms)),
        "crystallization": category(cif, "exptl_crystal_grow"),
        "diffraction": category(cif, "diffrn"),
        "raw_legacy_struct_ref_seq": category(cif, "struct_ref_seq"),
        "raw_legacy_struct_ref_seq_dif": category(cif, "struct_ref_seq_dif"),
    }


def verify_sources():
    for source in SOURCE_INDEX["files"]:
        path = REPO / source["file"]
        data = path.read_bytes()
        assert len(data) == source["bytes"], f"Source byte count changed: {path}"
        assert hashlib.sha256(data).hexdigest() == source["sha256"], f"Source hash changed: {path}"
    fasta = "".join(line for line in (EVIDENCE / "P00918.fasta").read_text().splitlines()
                    if not line.startswith(">"))
    assert fasta == SEQUENCE
    assert UNIPROT["entryAudit"]["sequenceVersion"] == 2
    assert SEQUENCE[93] == "H"
    # The Tris-containing control belongs to the same primary article, but it
    # is intentionally not an allowed runtime dataset for this AZM comparison.
    tris = (EVIDENCE / "1H4N.pdb").read_text().splitlines()
    assert any(line.startswith("TITLE") and "COMPLEXED WITH TRIS" in line for line in tris)
    tris_links = [line for line in tris if line.startswith("LINK  ") and "TRS" in line]
    assert len(tris_links) == 2
    assert {line[42:46].strip() for line in tris_links} == {"N", "O2"}


def runtime_structure(facts):
    pdb_id = facts["pdb_id"]
    source = next(s for s in SOURCE_INDEX["files"]
                  if s["file"] == "data/ca2-h94n-v1/" + pdb_id + ".pdb")
    ligand_resi = facts["selected_active_azm_auth_resi"]
    zinc_resi = facts["selected_active_zinc_auth_resi"]
    ligand = {"resn": "AZM", "chain": "A", "resi": ligand_resi, "icode": "",
              "atomCount": 13,
              "atoms": {"C1": "C", "C2": "C", "C3": "C", "C4": "C",
                        "N1": "N", "N2": "N", "N3": "N", "N4": "N",
                        "O1": "O", "O2": "O", "O3": "O", "S1": "S", "S2": "S"}}
    zinc = {"resn": "ZN", "chain": "A", "resi": zinc_resi, "icode": "",
            "atom": "ZN", "atomCount": 1}
    exclusions = []
    for component in facts["nonwater_nonpolymer_instances"]:
        if (component["comp_id"], component["auth_seq_id"]) in (("AZM", ligand_resi), ("ZN", zinc_resi)):
            continue
        exclusions.append({"resn": component["comp_id"], "chain": component["auth_asym_id"],
                           "resi": component["auth_seq_id"], "icode": "",
                           "atomCount": component["atom_count"]})
    mapping = [{"referencePosition": r["uniprot_position"], "resi": r["pdb_number"],
                "icode": "", "resn": r["residue"]} for r in facts["mapping"] if r["modeled"]]
    assert len(mapping) == 257
    assert len({r["referencePosition"] for r in mapping}) == 257
    return {
        "pdbId": pdb_id,
        "file": pdb_id + ".pdb",
        "sourceUrl": source["url"],
        "entryUrl": "https://www.rcsb.org/structure/" + pdb_id,
        "bytes": source["bytes"],
        "sha256": source["sha256"],
        "downloadedAtUTC": source["downloadedAtUTC"],
        "checkedOn": SOURCE_INDEX["checkedOn"],
        "method": facts["method"],
        "resolutionAngstrom": facts["resolution_A"],
        "chain": "A",
        "parseOptions": {"keepH": False, "altLoc": "A", "multimodel": False, "doAssembly": False},
        "deposited": {"count": facts["deposited_count"],
                      "referenceStart": facts["deposited_uniprot_range"][0],
                      "referenceEnd": facts["deposited_uniprot_range"][1],
                      "sequence": facts["deposited_sequence"],
                      "notDepositedReferencePositions": facts["not_deposited_uniprot_positions"],
                      "unmodeledReferencePositions": facts["deposited_but_unmodeled_uniprot_positions"]},
        "modeled": {"count": facts["modeled_count"], "mapping": mapping},
        "expectedSubstitutions": [{"referencePosition": p, "from": a, "to": b}
                                  for p, a, b in facts["substitutions"]],
        "sourceAtomRecordCount": facts["total_atom_count"],
        "expectedParsedAtomCount": facts["parsed_atom_count"],
        "proteinAtomCount": facts["protein_atoms_blank_and_A"],
        "selectedAtomCount": facts["protein_atoms_blank_and_A"] + 14,
        "ligand": ligand,
        "zinc": zinc,
        "exclusions": {"water": True,
                       "waterAtomCountInSource": facts["water_atom_count"],
                       "additionalComponents": exclusions,
                       "alternativeLocations": [a for a in facts["all_altloc_counts"] if a not in (".", "A")],
                       "symmetryMates": True},
        "depositedMetalLinks": [{"chain": r["partner"]["chain"], "resi": r["partner"]["resi"],
                                 "icode": "", "resn": r["partner"]["resn"], "atom": r["partner"]["atom"],
                                 "distanceAngstrom": r["deposited_distance_A"]}
                                for r in facts["selected_zinc_deposited_connections"]],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify pinned sources and exact manifest; write nothing.")
    args = parser.parse_args()
    verify_sources()
    wt = audit("3HS4", 0, [], 301, 701)
    h94n = audit("2H4N", 1, [[94, "H", "N"]], 262, 264)
    assert wt["protein_atoms_blank_and_A"] == 2049
    assert h94n["protein_atoms_blank_and_A"] == 2046
    assert wt["parsed_atom_count"] == 2494 and h94n["parsed_atom_count"] == 2110
    assert h94n["all_altloc_counts"] == {".": 2110}
    result = {
        "schemaVersion": 1,
        "datasetId": "ca2-h94n-v1",
        "checkedOn": SOURCE_INDEX["checkedOn"],
        "reference": {"accession": "P00918", "sequenceVersion": UNIPROT["entryAudit"]["sequenceVersion"],
                      "length": len(SEQUENCE), "sequence": SEQUENCE,
                      "sequenceSha256": hashlib.sha256(SEQUENCE.encode()).hexdigest(),
                      "sourceUrl": "https://rest.uniprot.org/uniprotkb/P00918.fasta"},
        "structures": {"wt": runtime_structure(wt), "h94n": runtime_structure(h94n)},
    }
    output = json.dumps(result, indent=2, ensure_ascii=False) + "\n"
    manifest = DATA / "manifest.json"
    if args.check:
        if not manifest.exists() or manifest.read_text(encoding="utf-8") != output:
            print("FAIL: manifest.json is missing or differs from the verified source reconstruction.", file=sys.stderr)
            return 1
        print("PASS: source hashes, current SIFTS, PDB/mmCIF atom identity, mapping, H94N, selected components, metal links and exact manifest verified.")
    else:
        manifest.write_text(output, encoding="utf-8")
        print("Wrote data/ca2-h94n-v1/manifest.json from verified source snapshots.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

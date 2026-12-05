#!/usr/bin/env python3
"""Rebuild or verify the exact, neutral acetazolamide illustration.

Requirements: Python 3 and RDKit 2026.09.3.
Run from any directory:
    python docs/v0.2a.4/build-azm.py
    python docs/v0.2a.4/build-azm.py --check

The two committed outputs are written next to this script. No structure is
downloaded and no 3-D conformation, charge distribution or potential is inferred.
"""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

import rdkit
from rdkit import Chem
from rdkit.Chem import rdDepictor, rdMolDescriptors
from rdkit.Chem.Draw import rdMolDraw2D


RDKIT_VERSION = "2026.09.3"
SMILES = "CC(=O)Nc1nnc(s1)S(=O)(=O)N"
INCHIKEY = "BZKPWHYZMXOIDC-UHFFFAOYSA-N"
SIZE = (560, 250)
SVG_NS = "http://www.w3.org/2000/svg"
ID_PREFIX = "azm-neutral-v024"
ROOT = Path(__file__).resolve().parent
SVG_PATH = ROOT / "assets" / "azm-neutral.svg"
IDENTITY_PATH = ROOT / "azm-identity.json"

GROUPS = (
    {
        "id": "acetamide",
        "name_de": "Acetamidgruppe",
        "formula_fragment": "–NH–C(=O)–CH₃",
        "color": "#DCEEFF",
        "color_name_de": "hellblau",
        "atom_indices": [0, 1, 2, 3],
        "smarts": "[CH3][CX3](=[OX1])[NX3H1]",
    },
    {
        "id": "thiadiazole",
        "name_de": "1,3,4-Thiadiazolring",
        "formula_fragment": "C₂N₂S (aromatischer Fünfring)",
        "color": "#E9E0FA",
        "color_name_de": "hellviolett",
        "atom_indices": [4, 5, 6, 7, 8],
        "smarts": "[c]1[n][n][c][s]1",
    },
    {
        "id": "sulfonamide",
        "name_de": "Sulfonamidgruppe",
        "formula_fragment": "–S(=O)₂–NH₂",
        "color": "#FFE8C7",
        "color_name_de": "hellorange",
        "atom_indices": [9, 10, 11, 12],
        "smarts": "[SX4](=[OX1])(=[OX1])[NX3H2]",
    },
)


def require(condition: bool, message: str) -> None:
    if not condition:
        raise ValueError(message)


def make_molecule() -> Chem.Mol:
    require(rdkit.__version__ == RDKIT_VERSION,
            f"Use RDKit {RDKIT_VERSION} for reproducible SVG output; "
            f"found {rdkit.__version__}.")
    mol = Chem.MolFromSmiles(SMILES)
    require(mol is not None, "The source SMILES must be valid.")
    require(rdMolDescriptors.CalcMolFormula(mol) == "C4H6N4O3S2",
            "AZM molecular formula mismatch.")
    require(Chem.MolToInchiKey(mol) == INCHIKEY, "AZM identity mismatch.")
    require(Chem.GetFormalCharge(mol) == 0, "The drawing must be neutral.")
    require(all(a.GetFormalCharge() == 0 for a in mol.GetAtoms()),
            "The neutral drawing must have no charged atoms.")
    require(not Chem.FindMolChiralCenters(mol, includeUnassigned=True),
            "AZM must have zero chiral atom centres.")
    require(not list(Chem.FindPotentialStereo(mol)),
            "This AZM structure must have no potential stereogenic elements.")
    require(mol.GetNumAtoms() == 13 and mol.GetNumBonds() == 13,
            "Heavy-atom or bond count mismatch.")
    require(sum(a.GetTotalNumHs() for a in mol.GetAtoms()) == 6,
            "Hydrogen count mismatch.")
    require(not any(a.GetNumRadicalElectrons() for a in mol.GetAtoms()),
            "The structure must have no radicals.")

    covered = []
    for group in GROUPS:
        query = Chem.MolFromSmarts(group["smarts"])
        require(query is not None, f"Invalid group query: {group['id']}")
        matches = mol.GetSubstructMatches(query)
        expected = set(group["atom_indices"])
        require(len(matches) == 1 and set(matches[0]) == expected,
                f"Incorrect atoms in {group['name_de']}.")
        covered.extend(group["atom_indices"])
    require(sorted(covered) == list(range(mol.GetNumAtoms())),
            "Groups must partition all heavy atoms exactly once.")
    ring = mol.GetRingInfo().AtomRings()
    require(len(ring) == 1 and set(ring[0]) == set(GROUPS[1]["atom_indices"]),
            "Expected exactly the thiadiazole five-membered ring.")
    require(all(mol.GetAtomWithIdx(i).GetIsAromatic() for i in ring[0]),
            "All five ring atoms must be aromatic.")
    require([mol.GetAtomWithIdx(i).GetTotalNumHs() for i in (0, 3, 12)]
            == [3, 1, 2], "CH3, NH or NH2 label mismatch.")

    # RDKit's own deterministic 2-D depiction; no force field/3-D inference.
    rdDepictor.Compute2DCoords(mol, canonOrient=True, clearConfs=True,
                             forceRDKit=True)
    return mol


def rgb(hex_color: str) -> tuple[float, float, float]:
    return tuple(int(hex_color[i:i + 2], 16) / 255.0 for i in (1, 3, 5))


def draw_svg(mol: Chem.Mol) -> str:
    atom_colors = {}
    bond_colors = {}
    for group in GROUPS:
        indices = set(group["atom_indices"])
        color = rgb(group["color"])
        atom_colors.update({i: color for i in indices})
        for bond in mol.GetBonds():
            if bond.GetBeginAtomIdx() in indices and bond.GetEndAtomIdx() in indices:
                bond_colors[bond.GetIdx()] = color

    drawer = rdMolDraw2D.MolDraw2DSVG(*SIZE)
    options = drawer.drawOptions()
    options.useBWAtomPalette()
    options.fixedFontSize = 27
    options.minFontSize = 27
    options.maxFontSize = 27
    options.padding = 0.08
    options.explicitMethyl = True
    options.bondLineWidth = 2.2
    options.highlightRadius = 0.34
    options.highlightBondWidthMultiplier = 16
    options.additionalAtomLabelPadding = 0.13
    drawer.DrawMolecule(mol, highlightAtoms=list(atom_colors),
                        highlightAtomColors=atom_colors,
                        highlightBonds=list(bond_colors),
                        highlightBondColors=bond_colors)
    drawer.FinishDrawing()

    # RDKit renders atom labels as paths, so the SVG is independent of installed
    # web fonts. Add complete semantic text for screen-reader accessibility.
    svg = ET.fromstring(drawer.GetDrawingText())
    svg.set("width", str(SIZE[0]))
    svg.set("height", str(SIZE[1]))
    svg.set("viewBox", f"0 0 {SIZE[0]} {SIZE[1]}")
    svg.set("style", "display:block;width:100%;height:auto;max-width:560px")
    svg.set("preserveAspectRatio", "xMidYMid meet")
    svg.set("role", "img")
    svg.set("focusable", "false")
    svg.set("aria-labelledby", f"{ID_PREFIX}-title {ID_PREFIX}-desc")
    svg.set("lang", "de")

    title = ET.Element(f"{{{SVG_NS}}}title", {"id": f"{ID_PREFIX}-title"})
    title.text = "Acetazolamid (AZM): neutrale Struktur mit drei markierten Gruppen"
    desc = ET.Element(f"{{{SVG_NS}}}desc", {"id": f"{ID_PREFIX}-desc"})
    desc.text = (
        "Exakte zweidimensionale Strukturformel von Acetazolamid, C4H6N4O3S2, "
        "Gesamtladung null, ohne Stereozentren. Ein aromatischer "
        "1,3,4-Thiadiazolring aus zwei Kohlenstoff-, zwei Stickstoff- und einem "
        "Schwefelatom ist hellviolett markiert. Er trägt rechts eine hellblaue "
        "Acetamidgruppe, Ring–NH–C(=O)–CH3, und links eine hellorange "
        "Sulfonamidgruppe, Ring–S(=O)2–NH2. NH, NH2 und CH3 sind sichtbar "
        "beschriftet; unbeschriftete Ecken sind Kohlenstoffatome. Die "
        "Pastellfarben unterscheiden Strukturgruppen und zeigen weder "
        "elektrische Ladungen noch ein berechnetes elektrostatisches Potential."
    )
    svg.insert(0, title)
    svg.insert(1, desc)
    ET.register_namespace("", SVG_NS)
    result = ET.tostring(svg, encoding="unicode") + "\n"

    # Keep an inline-safe static SVG: no external resources, scripts, IDs from
    # unrelated diagrams, embedded HTML, event handlers or CSS URL references.
    allowed = {"svg", "title", "desc", "rect", "path", "ellipse", "circle",
               "line", "polyline", "polygon", "g", "text", "tspan"}
    ids = set()
    for element in svg.iter():
        require(element.tag.split("}")[-1] in allowed, "Unsafe SVG element.")
        for attribute, value in element.attrib.items():
            key = attribute.split("}")[-1].lower()
            require(not key.startswith("on") and key not in {"href", "src"},
                    "External resource or SVG event handler found.")
            require("url(" not in value.lower(), "SVG URL reference found.")
        if "id" in element.attrib:
            identifier = element.attrib["id"]
            require(re.fullmatch(r"azm-neutral-v024-[a-z]+", identifier) is not None,
                    "Unexpected or unsafe inline SVG identifier.")
            require(identifier not in ids, "Duplicate SVG ID.")
            ids.add(identifier)
    require(ids == {f"{ID_PREFIX}-title", f"{ID_PREFIX}-desc"},
            "Missing accessible SVG title/description.")
    for group in GROUPS:
        require(group["color"] in result, "A group highlight is missing.")
    return result


def identity_manifest(mol: Chem.Mol, svg: str) -> dict:
    groups = []
    for group in GROUPS:
        entry = dict(group)
        entry["atom_symbols"] = [mol.GetAtomWithIdx(i).GetSymbol()
                                 for i in group["atom_indices"]]
        indices = set(group["atom_indices"])
        entry["internal_bond_indices"] = [
            bond.GetIdx() for bond in mol.GetBonds()
            if bond.GetBeginAtomIdx() in indices and bond.GetEndAtomIdx() in indices
        ]
        groups.append(entry)
    return {
        "name": "Acetazolamid",
        "pdb_component_id": "AZM",
        "pubchem_cid": 1986,
        "smiles": SMILES,
        "smiles_provenance": "RCSB CCD AZM: OpenEye canonical SMILES",
        "rdkit_canonical_smiles": Chem.MolToSmiles(mol, canonical=True),
        "inchi_key": Chem.MolToInchiKey(mol),
        "molecular_formula": rdMolDescriptors.CalcMolFormula(mol),
        "formal_charge": Chem.GetFormalCharge(mol),
        "chiral_atom_count": len(Chem.FindMolChiralCenters(mol, includeUnassigned=True)),
        "potential_stereogenic_elements": len(list(Chem.FindPotentialStereo(mol))),
        "heavy_atom_count": mol.GetNumAtoms(),
        "hydrogen_count": sum(a.GetTotalNumHs() for a in mol.GetAtoms()),
        "bond_count": mol.GetNumBonds(),
        "aromatic_ring_atom_count": sum(a.GetIsAromatic() for a in mol.GetAtoms()),
        "structure_state": "neutral molecular form; not a claim about solution or enzyme-bound protonation",
        "atom_index_convention": "zero-based RDKit atom indices in the stated input SMILES",
        "groups": groups,
        "drawing": {
            "path": "assets/azm-neutral.svg",
            "width": SIZE[0],
            "height": SIZE[1],
            "atom_font_size_px": 27,
            "atom_label_color": "#000000",
            "background": "#FFFFFF",
            "format": "responsive SVG; atom labels are font-independent vector paths",
            "coordinate_method": "RDKit deterministic 2-D depiction, canonOrient=True, forceRDKit=True",
            "color_meaning_de": "Strukturgruppen; keine Ladungs- oder Potentialkarte",
            "accessible_title_id": f"{ID_PREFIX}-title",
            "accessible_description_id": f"{ID_PREFIX}-desc",
            "sha256": hashlib.sha256(svg.encode("utf-8")).hexdigest(),
        },
        "generator": {
            "script": "build-azm.py",
            "rdkit_version": rdkit.__version__,
            "verification_command": "python docs/v0.2a.4/build-azm.py --check",
        },
        "sources": [
            {"url": "https://www.rcsb.org/ligand/AZM",
             "purpose": "chemical identity, neutral SMILES, formula, charge, zero chiral atoms"},
            {"url": "https://pubchem.ncbi.nlm.nih.gov/compound/1986",
             "purpose": "independent identity and functional-group cross-check"},
        ],
        "verified_invariants": [
            "formula C4H6N4O3S2", "InChIKey BZKPWHYZMXOIDC-UHFFFAOYSA-N",
            "formal and per-atom charges zero", "zero stereogenic elements",
            "13 heavy atoms, 13 bonds and 6 hydrogens", "no radicals",
            "three SMARTS-verified groups partition all heavy atoms",
            "one aromatic C2N2S ring", "explicit CH3, NH and NH2 labels",
            "inline-safe SVG with accessible title and description",
        ],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true",
                        help="Verify identities and exact committed output; write nothing.")
    args = parser.parse_args()
    mol = make_molecule()
    svg = draw_svg(mol)
    manifest = json.dumps(identity_manifest(mol, svg), ensure_ascii=False,
                          indent=2) + "\n"
    outputs = ((SVG_PATH, svg), (IDENTITY_PATH, manifest))
    if args.check:
        stale = [str(path.relative_to(ROOT)) for path, content in outputs
                 if not path.exists() or path.read_text(encoding="utf-8") != content]
        if stale:
            print("FAIL: missing or non-reproducible output: " + ", ".join(stale),
                  file=sys.stderr)
            return 1
        print("PASS: AZM identity, group mapping, SVG safety and exact output are verified.")
        return 0
    for path, content in outputs:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
        print(f"Wrote {path.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

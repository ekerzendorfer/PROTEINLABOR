#!/usr/bin/env python3
"""Verify the bounded a4 additions and preserve all earlier app/test files."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile

from lxml import html

REPO = Path(__file__).resolve().parents[2]
BASE = "b5a87edefa7e7ff478e731dbbd330bd1731bb734"
OLD = REPO / "versions/v0.2a.3/index.html"
NEW = REPO / "versions/v0.2a.4/index.html"


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def remove_once(text: str, pattern: str) -> str:
    changed, count = re.subn(pattern, "", text, flags=re.S)
    assert count == 1, ("Expected exactly one delimited addition", pattern, count)
    return changed


original, candidate = OLD.read_text(), NEW.read_text()
restored = remove_once(candidate, r"    /\* V0\.2a\.4 AZM additions start:.*?    /\* V0\.2a\.4 AZM additions end\. \*/\n")
restored = remove_once(restored, r"            <!-- V0\.2a\.4 medicine start -->.*?            <!-- V0\.2a\.4 medicine end -->\n")
restored = remove_once(restored, r"            <!-- V0\.2a\.4 portrait start -->.*?            <!-- V0\.2a\.4 portrait end -->\n")
restored = remove_once(restored, r"/\* V0\.2a\.4 AZM tools start:.*?/\* V0\.2a\.4 AZM tools end\. \*/\n\n")
restored = restored.replace("  wireAZMTools();\n", "")
restored = restored.replace("Nutze dazu auch das Molekülporträt darunter. ", "")
restored = restored.replace("V0.2a.4 – AZM: Molekül und Medizin · Prüffassung", "V0.2a.3 – CA2 verständlich erklärt · Prüffassung")
restored = restored.replace("V0.2a.4 · AZM: Molekül und Medizin · Prüffassung", "V0.2a.3 · Illustrierte Fachbegleitung · Prüffassung")
restored = restored.replace("chemki.proteinlab.v02a4.", "chemki.proteinlab.v02a3.")
restored = restored.replace("PROTEINLABOR V0.2a.4 – CA2-Lernnotizen", "PROTEINLABOR V0.2a.3 – CA2-Lernnotizen")
assert restored == original, "An unlisted change exists outside the bounded a4 additions."

tree = html.fromstring(candidate)
ids = tree.xpath("//*[@id]/@id")
assert len(ids) == len(set(ids)), "Duplicate HTML/SVG IDs."
for value in tree.xpath("//*[@aria-labelledby]/@aria-labelledby"):
    assert set(value.split()) <= set(ids), ("Missing accessible label", value)
svg = (REPO / "docs/v0.2a.4/assets/azm-neutral.svg").read_text().strip()
assert candidate.count(svg) == 1, "Embedded chemical SVG differs from the checked source."
assert "AZM_STRUCTURE_SVG" not in candidate

scripts = tree.xpath("//script[not(@src)]/text()")
assert len(scripts) == 1
with tempfile.NamedTemporaryFile(mode="w", suffix=".js") as handle:
    handle.write(scripts[0])
    handle.flush()
    subprocess.run(["node", "--check", handle.name], check=True)

historical = subprocess.check_output(
    ["git", "ls-tree", "-r", "--name-only", BASE, "--", "index.html", "versions", "tests"],
    cwd=REPO, text=True,
).splitlines()
for path in historical:
    previous = subprocess.check_output(["git", "show", f"{BASE}:{path}"], cwd=REPO)
    assert (REPO / path).read_bytes() == previous, ("Historical app/test changed", path)

result = {
    "baseline_main_commit": BASE,
    "candidate": str(NEW.relative_to(REPO)),
    "candidate_sha256": sha(NEW.read_bytes()),
    "baseline_archive_sha256": sha(OLD.read_bytes()),
    "released_index_sha256": sha((REPO / "index.html").read_bytes()),
    "scope_reconstruction": "byte-identical to a3 after removing the listed a4 additions and version metadata",
    "preserved_historical_app_and_test_files": len(historical),
    "unchanged_renderer_and_existing_guide_functions": True,
    "embedded_svg_equals_checked_source": True,
    "unique_html_svg_ids": len(ids),
    "javascript_syntax": "pass",
}
target = REPO / "docs/v0.2a.4/scope-check.json"
target.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")
print(json.dumps(result, indent=2, ensure_ascii=False))

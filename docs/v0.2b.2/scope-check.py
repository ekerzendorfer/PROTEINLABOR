#!/usr/bin/env python3
"""Verify the bounded b2 review against the released b1 repository and archive."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
BASE = '52dbbadaa0295c7627ee37186793acf8050698fd'
CANDIDATE = 'versions/v0.2b.2/index.html'


def sha(value):
    return hashlib.sha256(value).hexdigest()


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--write', action='store_true')
    args = parser.parse_args()
    paths = git('ls-tree', '-r', '--name-only', BASE).decode().splitlines()
    protected = []
    for path in paths:
        if path in {'README.md', 'CHANGELOG.md'}:
            continue
        data = (ROOT / path).read_bytes()
        assert data == git('show', BASE + ':' + path), 'Existing file changed: ' + path
        protected.append({'path': path, 'sha256': sha(data)})

    original = (ROOT / 'versions/v0.2b.1/index.html').read_text()
    candidate = (ROOT / CANDIDATE).read_text()
    normalized = candidate
    operations = []

    def replace(new, old, label):
        nonlocal normalized
        assert normalized.count(new) == 1, (label, normalized.count(new))
        normalized = normalized.replace(new, old)
        operations.append(label)

    def remove(pattern, label):
        nonlocal normalized
        normalized, count = re.subn(pattern, '', normalized, flags=re.S)
        assert count == 1, (label, count)
        operations.append(label)

    remove(r'    /\* V0\.2b\.2: dedicated, explicitly opened fit view\. \*/.*?    /\* V0\.2b\.2 fit view CSS end\. \*/\n', 'New fit CSS only')
    remove(r'\n\n/\* V0\.2b\.2: an explicit rigid fit of copied curated structures\. \*/.*?/\* V0\.2b\.2 rigid fit end\. \*/\n', 'New fit math and dedicated-view lifecycle')
    remove(r'      <section id="h94nFitPanel".*?      </section>\n\n', 'New separate fit panel')
    replace('<title>PROTEINLABOR V0.2b.2 – CA2/H94N ausrichten · Prüffassung</title>', '<title>PROTEINLABOR V0.2b.1 – CA2 und H94N vergleichen · Prüffassung</title>', 'Version title')
    replace('V0.2b.2 · CA2/H94N: Ausrichtung und RMSD · Prüffassung – Autorenabnahme offen', 'V0.2b.1 · CA2/H94N: geprüftes Strukturpaar · Prüffassung – Autorenabnahme offen', 'Version badge')
    replace('chemki.proteinlab.v02b2.', 'chemki.proteinlab.v02b1.', 'Versioned local storage')
    replace('          <button id="btnFitH94N" aria-expanded="false" aria-controls="h94nFitPanel" disabled>CA2 und H94N ausrichten</button>\n', '', 'Explicit fit button')
    replace('Die Einzelansichten behalten ihre Originalkoordinaten. Die Kamerakopplung übernimmt Drehung und relative Zoomänderungen, behält aber das eigene Zentrum jeder Struktur. Der eigene Knopf „CA2 und H94N ausrichten“ berechnet zusätzlich eine starre Cα-Ausrichtung in einer separaten gemeinsamen Ansicht mit RMSD-Wert.', 'Die Ansichten werden getrennt angezeigt. Die Kamerakopplung übernimmt Drehung und relative Zoomänderungen, behält aber das eigene Zentrum jeder Struktur. Hier wird keine rechnerische Überlagerung mit Strukturfit oder RMSD-Wert berechnet.', 'Explain newly available fit')
    replace('<label for="style">Darstellung der Einzelansichten</label>', '<label for="style">Darstellung</label>', 'Clarify scope of old style control')
    replace('Die gemeinsame Rohkoordinaten-Anzeige bleibt für das geprüfte Paar gesperrt. Nutze dafür „CA2 und H94N ausrichten“: Diese eigene Ansicht berechnet eine starre Cα-Ausrichtung und erklärt den RMSD. Die Kamerakopplung darunter bedient weiterhin nur die Einzelansichten.', 'Beim geprüften Referenzpaar bleibt die gemeinsame Rohkoordinaten-Anzeige gesperrt: Eine geometrische Ausrichtung wurde noch nicht berechnet. Bei verfügbarer 3D-Anzeige kannst du die getrennten Ansichten und die Kamerakopplung verwenden.', 'Separate raw overlay and fit help')
    replace('„Rohstrukturen gemeinsam anzeigen“ verwendet bei eigenen Importen unveränderte Rohkoordinaten. Die Kamerakopplung richtet Moleküle nicht geometrisch aus. Für das geprüfte CA2/H94N-Paar gibt es oben eine eigene berechnete Überlagerung. PDB-Restnummern können von Sequenzpositionen abweichen.', 'Gemeinsame Anzeige verwendet unveränderte Rohkoordinaten, ohne Strukturfit. Kamerakopplung richtet Moleküle nicht geometrisch aus. PDB-Restnummern können von Sequenzpositionen abweichen.', 'Comparison footer')
    replace('  resumeH94NFit();\n', '', 'Resize preserved fit view after navigation')
    replace('  updateH94NFitControls();\n', '', 'Invalidate only when current source records change')
    replace('Die Rohansicht ist für das geprüfte Paar gesperrt. Bitte „CA2 und H94N ausrichten“ für die berechnete gemeinsame Ansicht verwenden.', 'Für das geprüfte Referenzpaar ist noch kein Strukturfit berechnet. Bitte die getrennten Ansichten verwenden.', 'Raw overlay guard wording only')
    replace('  wireH94NFit();\n', '', 'Wire explicit fit controls')
    assert normalized == original, 'Unlisted candidate edit outside the bounded fit change.'

    regions = {
        'accepted_curated_pair_javascript': (r'/\* V0\.2b\.1: an audited, immutable experimental pair, independent of user sequences\. \*/.*?/\* V0\.2b\.1 curated comparison end\. \*/'),
        'accepted_structure_and_function_html': (r'    <!-- Station 5:.*?(?=\n  </div>\n\n<script>)'),
        'conservative_generic_sequence_assessment': (r'function assessStructure\(.*?\n}\n'),
    }
    region_checks = {}
    for name, pattern in regions.items():
        a = re.search(pattern, original, re.S)
        b = re.search(pattern, candidate, re.S)
        assert a and b and a.group() == b.group(), name
        region_checks[name] = {'unchanged': True, 'sha256': sha(a.group().encode())}

    archives = [p for p in protected if p['path'].startswith('versions/') and p['path'].endswith('/index.html')]
    assert len(archives) == 12
    result = {
        'date': '2026-12-05', 'status': 'PASS', 'baseline_commit': BASE,
        'candidate': CANDIDATE, 'candidate_sha256': sha(candidate.encode()),
        'protected_existing_file_count': len(protected), 'twelve_archives_unchanged': True,
        'public_index_unchanged': True, 'public_index_version': 'V0.2b.1',
        'all_original_data_unchanged': True, 'complete_bounded_delta_verified': True,
        'allowed_candidate_delta': operations, 'unchanged_regions': region_checks,
        'protected_files': protected,
    }
    if args.write:
        (ROOT / 'docs/v0.2b.2/scope-check.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({k: v for k, v in result.items() if k != 'protected_files'}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()

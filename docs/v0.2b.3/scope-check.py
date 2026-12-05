#!/usr/bin/env python3
"""Check the bounded B3 learning revision against the author-approved B2 release."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
BASE = '81dbfc8fd9c8f2fdedce46d8db78a5fc993cbb2b'
CANDIDATE = 'versions/v0.2b.3/index.html'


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

    original = (ROOT / 'versions/v0.2b.2/index.html').read_text()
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

    remove(r'    /\* V0\.2b\.3 learning styles start\. \*/.*?    /\* V0\.2b\.3 learning styles end\. \*/\n', 'Scoped learning-card CSS')
    remove(r'        <!-- V0\.2b\.3 learning card start -->.*?        <!-- V0\.2b\.3 learning card end -->\n', 'Optional four-step learning card, notes, report and source-backed explanation')
    remove(r'        <!-- V0\.2b\.3 learning return start -->.*?        <!-- V0\.2b\.3 learning return end -->\n', 'Focus-only return button outside the existing fit canvas')
    remove(r'    <!-- V0\.2b\.3 context notice start -->.*?    <!-- V0\.2b\.3 context notice end -->\n', 'Source-context notice outside the unchanged function card')
    remove(r'\n/\* V0\.2b\.3 learning logic start:.*?/\* V0\.2b\.3 learning logic end\. \*/\n', 'Independent learning state, persistence, guarded copy and focus navigation')
    replace('<title>PROTEINLABOR V0.2b.3 – H94N erforschen · Prüffassung</title>', '<title>PROTEINLABOR V0.2b.2 – CA2/H94N ausrichten · Prüffassung</title>', 'Version title')
    replace('V0.2b.3 · H94N: beobachten und begründen · Prüffassung – Autorenabnahme offen', 'V0.2b.2 · CA2/H94N: Ausrichtung und RMSD · Prüffassung – Autorenabnahme offen', 'Version badge')
    replace('chemki.proteinlab.v02b3.', 'chemki.proteinlab.v02b2.', 'Independent versioned storage prefix')
    replace('"pdbMut", "learning", "h94nLearning"]);', '"pdbMut", "learning"]);', 'Own allowlisted H94N learning storage key')
    replace('sichere wichtige Sequenzen und Lernnotizen vor dem Schließen durch Kopieren.', 'sichere wichtige Sequenzen vor dem Schließen durch Kopieren.', 'Storage-failure message explicitly includes notes')
    replace('  updateH94NGuideControls();\n', '', 'Refresh source binding without changing a view')
    replace("'PROTEINLABOR V0.2b.3 – CA2-Lernnotizen'", "'PROTEINLABOR V0.2b.1 – CA2-Lernnotizen'", 'Correct stale version label in the existing CA2 report only')
    replace('    resetH94NGuide();\n', '', 'Explicit whole-workspace reset also clears the four new notes')
    replace('  wireH94NGuide();\n', '', 'Wire new explicit learning controls')
    replace('  restoreH94NGuide();\n', '', 'Restore notes only, never structure data or computed observations')
    assert normalized == original, 'Unlisted edit outside the bounded learning revision.'

    patterns = {
        'accepted_curated_pair_javascript': r'/\* V0\.2b\.1: an audited, immutable experimental pair, independent of user sequences\. \*/.*?/\* V0\.2b\.1 curated comparison end\. \*/',
        'accepted_rigid_fit_math_and_viewer_lifecycle': r'/\* V0\.2b\.2: an explicit rigid fit of copied curated structures\. \*/.*?/\* V0\.2b\.2 rigid fit end\. \*/',
        'accepted_function_card_html': r'    <div class="card span12" id="station5">.*?(?=\n  </div>\n\n<script>)',
        'conservative_generic_sequence_assessment': r'function assessStructure\(.*?\n}\n',
    }
    regions = {}
    for name, pattern in patterns.items():
        a = re.search(pattern, original, re.S)
        b = re.search(pattern, candidate, re.S)
        assert a and b and a.group() == b.group(), name
        regions[name] = {'unchanged': True, 'sha256': sha(a.group().encode())}

    archives = [p for p in protected if p['path'].startswith('versions/') and p['path'].endswith('/index.html')]
    assert len(archives) == 13
    result = {
        'date': '2026-12-05', 'status': 'PASS', 'baseline_commit': BASE,
        'candidate': CANDIDATE, 'candidate_sha256': sha(candidate.encode()),
        'protected_existing_file_count': len(protected), 'thirteen_archives_unchanged': True,
        'public_index_unchanged': True, 'public_index_version': 'V0.2b.2',
        'all_original_data_unchanged': True, 'complete_bounded_delta_verified': True,
        'allowed_candidate_delta': operations, 'unchanged_regions': regions,
        'protected_files': protected,
    }
    if args.write:
        (ROOT / 'docs/v0.2b.3/scope-check.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({k: v for k, v in result.items() if k != 'protected_files'}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()

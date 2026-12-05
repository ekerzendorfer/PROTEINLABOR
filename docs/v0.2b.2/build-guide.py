"""Render the author-approved acceptance archive as a standalone browser document.

Run from any directory:
    python docs/v0.2b.2/build-guide.py
Requires pandoc. The Markdown remains the complete content source.
"""
from __future__ import annotations

import copy
import hashlib
import html
import json
import posixpath
import re
import subprocess
from pathlib import Path
from urllib.parse import urlsplit

REPO = Path(__file__).resolve().parents[2]
SOURCE = REPO / "docs/V0.2b.2_ABNAHME.md"
TARGET = REPO / "docs/downloads/V0.2b.2_ABNAHME.html"
DOC_ROOT = "https://github.com/ekerzendorfer/PROTEINLABOR/blob/main/"
PENDING_MARKERS = ("PLACEHOLDER_B2_CODE_COMMIT", "PLACEHOLDER_B2_GUIDE_COMMIT")


def pandoc(content: str, source: str, target: str) -> str:
    return subprocess.check_output(
        ["pandoc", "-f", source, "-t", target, "--wrap=none"],
        input=content, text=True,
    )


def plain(value) -> str:
    if isinstance(value, list):
        return "".join(plain(item) for item in value)
    if not isinstance(value, dict):
        return ""
    kind, content = value.get("t"), value.get("c")
    if kind == "Str":
        return content
    if kind in ("Space", "SoftBreak", "LineBreak"):
        return " "
    if kind in ("Code", "CodeBlock"):
        return content[-1]
    if kind == "Link":
        return plain(content[1])
    return plain(content)


markdown = SOURCE.read_text()
assert not any(marker in markdown for marker in ("{{", "CANDIDATE_COMMIT", "__APP_URL__", "__GUIDE_URL__")), "Use the explicit B2 commit placeholders or fixed URLs"
app_match = re.search(
    r"https://raw\.githack\.com/ekerzendorfer/PROTEINLABOR/[a-f0-9]{40}/versions/v0\.2b\.2/index\.html",
    markdown,
)
app_url = app_match.group() if app_match else None
assert app_url or PENDING_MARKERS[0] in markdown, "Provide a fixed code URL or its explicit draft placeholder"
original = json.loads(pandoc(markdown, "gfm", "json"))
document = copy.deepcopy(original)
groups = []


def transform(value):
    if isinstance(value, list):
        return [transform(item) for item in value]
    if not isinstance(value, dict):
        return value
    if value.get("t") == "Header" and value["c"][0] == 2:
        title = plain(value["c"][2])
        match = re.match(r"^([1-4])\.\s", title)
        if match:
            number = int(match.group(1))
            value["c"][1][0] = f"pruefung-{number}"
            groups.append((number, title))
    if value.get("t") == "Link":
        attrs, _, destination = value["c"]
        href = destination[0]
        if any(marker in href for marker in PENDING_MARKERS):
            # Preserve the source words while avoiding a broken draft link.
            return {"t": "Span", "c": [["", ["link-pending"], [["title", "Fester Link wird vor der Autorenprüfung ergänzt"]]], value["c"][1]]}
        if not urlsplit(href).scheme and not href.startswith("#"):
            destination[0] = DOC_ROOT + posixpath.normpath(posixpath.join("docs", href))
        attrs[2].extend([["target", "_blank"], ["rel", "noopener noreferrer"]])
    return {key: transform(item) for key, item in value.items()}


document = transform(document)
assert [number for number, _ in groups] == list(range(1, 5))
# Only link targets/header IDs change. Every instructional word remains intact.
assert plain(original["blocks"]) == plain(document["blocks"])
body = pandoc(json.dumps(document, ensure_ascii=False), "json", "html5")
body = body.replace("<table>", '<div class="table-scroll"><table>').replace("</table>", "</table></div>")
navigation = "".join(
    f'<a href="#pruefung-{number}" title="{html.escape(title, quote=True)}">{number}</a>'
    for number, title in groups
)
source_sha = hashlib.sha256(SOURCE.read_bytes()).hexdigest()
app_action = (
    '<a class="primary" href="https://ekerzendorfer.github.io/PROTEINLABOR/" target="_blank" rel="noopener noreferrer">PROTEINLABOR öffnen</a>'
    + f'<a href="{html.escape(app_url, quote=True)}" target="_blank" rel="noopener noreferrer">Feste abgenommene Codefassung öffnen</a>'
)
style = """
:root{font:17px/1.6 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#20333e;background:#edf2f5;color-scheme:light}
*{box-sizing:border-box}body{margin:0}.page{max-width:980px;margin:32px auto;padding:0 24px}
header,main{background:white;border:1px solid #d6e0e6;border-radius:12px;padding:26px 32px}
header{border-top:5px solid #17677f;margin-bottom:24px}.kicker{color:#17677f;font-size:.82rem;font-weight:750;letter-spacing:.05em;text-transform:uppercase}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin:18px 0}.actions a,.actions button{font:inherit;font-weight:650;display:inline-block;padding:10px 16px;border:1px solid #17677f;border-radius:7px;text-decoration:none;background:white;color:#175d75;cursor:pointer}.actions .primary{background:#17677f;color:white}
a{color:#125f7b;text-underline-offset:3px}a:focus-visible,button:focus-visible{outline:3px solid #c78000;outline-offset:3px}
.link-pending{color:#425b68;background:#eff4f7;border:1px solid #c2d4de;border-radius:5px;padding:4px 8px}.group-nav{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:.92rem}.group-nav a{min-width:32px;text-align:center;padding:3px 8px;border:1px solid #c2d4de;border-radius:5px;text-decoration:none}
h1{font-size:1.8rem;line-height:1.25;letter-spacing:-.02em}h2{font-size:1.35rem;line-height:1.35;margin-top:38px;padding-top:12px;border-top:1px solid #dce5eb;scroll-margin-top:20px}h3{font-size:1.1rem}
p,ul,ol{margin:14px 0}li{margin:7px 0}code{font: .92em ui-monospace,monospace;background:#eff4f7;border-radius:3px;padding:.1em .3em;overflow-wrap:anywhere}pre{padding:16px;background:#eff4f7;white-space:pre-wrap;overflow-wrap:anywhere}
.table-scroll{width:100%;overflow:auto;margin:20px 0}table{border-collapse:collapse;width:100%;font-size:.92rem}th,td{text-align:left;vertical-align:top;padding:11px 13px;border:1px solid #d5e0e7}th{background:#e8f1f5}
blockquote{margin:20px 0;padding:12px 18px;border-left:4px solid #17677f;background:#eef7fa}.small,footer{font-size:.87rem;color:#425b68}footer{margin:20px 6px;overflow-wrap:anywhere}
@media(max-width:600px){:root{font-size:16px}.page{margin:12px auto;padding:0 10px}header,main{padding:20px 17px;border-radius:8px}.actions{display:grid;grid-template-columns:1fr}.actions a{text-align:center}h1{font-size:1.5rem}th,td{padding:9px}}
@page{size:auto;margin:17mm}@media print{:root{background:white;color:black;font-size:10.5pt;line-height:1.4}.page{max-width:none;margin:0;padding:0}header,footer{display:none}main{border:0;padding:0}h1{font-size:20pt}h2{font-size:15pt;break-after:avoid;margin-top:22pt}table{font-size:9.5pt}th,td{padding:7pt}.table-scroll{overflow:visible}pre,blockquote,tr{break-inside:avoid}a{color:black}}
"""
result = f'''<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Abgeschlossene Autorenabnahme für PROTEINLABOR V0.2b.2: vier unverändert archivierte Prüfgruppen zur separaten CA2/H94N-Überlagerung, zum RMSD, zum bestätigten PNG-Export und zum Erhalt der Originalansichten. Vollständig im Browser lesbar.">
<meta name="source-sha256" content="{source_sha}"><title>PROTEINLABOR V0.2b.2 – CA2 und H94N überlagern · Autorenabnahme abgeschlossen</title>
<style>{style}</style></head><body><div class="page">
<header><p class="kicker">PROTEINLABOR · V0.2b.2 · Starre Überlagerung und RMSD · Vom Autor freigegeben</p>
<p><strong>Alle vier Autorenprüfgruppen am 05.12.2026 bestanden.</strong> „1–4 bestanden, V0.2b.2 freigegeben.“</p>
<p>Die reale Autorenprüfung bestätigt die sichtbare separate Überlagerung, Rollenfarben und Strukturauswahl, den PNG-Export mit Quellen-/RMSD-Beschriftung, die verständliche RMSD-Erklärung und den Erhalt der Originalansichten und Lernnotizen. Die vier ursprünglichen Anweisungsgruppen bleiben unverändert als Archiv erhalten.</p>
<div class="actions">{app_action}<button type="button" onclick="window.print()">Drucken / als PDF speichern</button></div>
<p class="small">Vollständig im Browser lesbar. Für einen erneuten Durchlauf App und Anleitung in zwei Tabs öffnen; etwa 8–10 Minuten. Der feste Codeversionslink erhält die geprüfte Datei mit ihrer damaligen Prüffassungskennung. Die leeren Kontrollkästchen bleiben als Teil der ursprünglichen Vorlage erhalten.</p>
<nav class="group-nav" aria-label="Zu einer Prüfgruppe springen"><span>Prüfgruppen:</span>{navigation}</nav></header>
<main>{body}</main><footer>Quelle: <a href="{DOC_ROOT}docs/V0.2b.2_ABNAHME.md" target="_blank" rel="noopener noreferrer">V0.2b.2_ABNAHME.md im Repository</a>. Alle vier Prüfgruppen sind wortgleich aus der Markdown-Anleitung übernommen.</footer>
</div></body></html>'''
TARGET.parent.mkdir(parents=True, exist_ok=True)
TARGET.write_text(result)
print(json.dumps({"file": str(TARGET.relative_to(REPO)), "groups": len(groups), "source_sha256": source_sha, "bytes": TARGET.stat().st_size}, ensure_ascii=False))

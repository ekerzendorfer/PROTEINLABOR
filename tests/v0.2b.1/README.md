# V0.2b.1 – gezielte Prüfung des CA2/H94N-Referenzpaars

Aus der Repository-Wurzel:

```bash
node tests/v0.2b.1/run.cjs
```

Der Lauf schreibt `results.tap` und `results.json` in dieses Verzeichnis.
Geprüft werden acht Hauptgruppen einschließlich fünf Unterfällen für
veraltete Ladeantworten: insgesamt 13 Tests. Der Bericht hält App-, Daten-,
Manifest-, Test- und Renderer-Hashes fest und prüft, dass diese Quellen während
des Laufs unverändert bleiben.

Voraussetzung ist die bestehende gepinnte 3Dmol-Testabhängigkeit unter
`../protein-audit/3Dmol-3.0.0-pinned.js` relativ zum Repository. Ein anderer
Speicherort kann mit `PROTEINLAB_3DMOL` angegeben werden; der erwartete
SHA-256 bleibt
`a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053`.
`PROTEINLAB_HTML` erlaubt einen anderen expliziten Kandidatenpfad.

`support.cjs` verwendet die vorhandenen Harness-Helfer unverändert. Neu sind
lediglich die Web-Crypto-Bereitstellung für den echten Hashvergleich,
kontrollierte Antworten der beiden fixierten PDB-Quellen sowie gezielte
Zustands- und Atomgruppenprüfungen. `pair-risk.test.cjs` prüft insbesondere
atomare Datenübernahme, konkurrierende Ladevorgänge, unabhängige Sequenzarbeit,
das Referenzmapping und den Ausschluss zusätzlicher Liganden und Metallionen.

Die echten 3Dmol-Parser-, Kamera- und CPU-Geometriefunktionen werden benutzt.
Unter anderem werden erzeugte Kugelmittelpunkte und RGB-Werte kontrolliert.
DOM, Transport und GPU-Ausgabe bleiben simuliert. Browserzugriff auf die
gepinnten Daten, tatsächliche WebGL-Ausgabe und Darstellung bei verschiedenen
Fenstergrößen gehören zur separaten Browser- und Autorenabnahme.

Die früheren Tests werden weder verändert noch durch diese Suite ersetzt.

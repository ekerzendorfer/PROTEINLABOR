# V0.2b.2 – Cα-Ausrichtung und eigenständige Überlagerungsansicht

Aus der Repository-Wurzel:

```bash
node tests/v0.2b.2/run.cjs
```

Der gezielte Gesamtlauf führt alle neuen `*.test.cjs` in diesem Verzeichnis
sowie die unveränderte B1-Datei `pair-risk.test.cjs` gegen die B2-App aus.
Er schreibt ausschließlich die beiden Prüfberichte `results.tap` und
`results.json` in dieses Verzeichnis. Die bestehenden B1-Berichte werden
nicht überschrieben; ihre unveränderten SHA-256-Werte werden mitgeprüft.

Der erwartete Umfang beträgt **30 Tests**: fünf mathematische Tests,
zwölf Tests zur Überlagerungsansicht einschließlich sieben Unterfällen
und dreizehn Prüfungen des bestehenden kuratierten Strukturpaars.
Der JSON-Bericht hält App-, Daten-, Oracle-, Renderer- und Testquellen-Hashes
fest, einschließlich der wiederverwendeten Harness-Module. Er prüft auch,
dass diese Quellen während des Laufs unverändert geblieben sind.

## Fachliche und technische Prüfpunkte

- `math.test.cjs` vergleicht den App-Fit mit der unabhängig berechneten
  NumPy-SVD-Referenz aus `docs/v0.2b.2/science/numeric-oracle.json`.
  Einbezogen sind alle 257 Cα-Paare der P00918-Positionen 4–260,
  einschließlich Position 94. Es gelten gleiche Gewichte, die geprüfte
  Auswahl der A-Alternativkonformation, eine echte räumliche Drehung und
  Verschiebung sowie keine Skalierung oder Entfernung einzelner Ausreißer.
  Der erwartete RMSD ist **0,2934184945251847 Å**. Rotation, Verschiebung,
  alle Restabweichungen und transformierte Koordinaten werden verglichen;
  die Koordinatentoleranz beträgt höchstens `1e-8 Å`.
- Mathematische Kontrollen prüfen Identität, bekannte Drehungen einschließlich
  180°, Umkehrung, ein nicht kollineares ebenes Dreieck, Spiegelung und
  Skalierung. Unzulässige, degenerierte und nicht eindeutig ausrichtbare
  Punktmengen müssen einen Fehler auslösen.
- `lifecycle.test.cjs` prüft die eigene, erst nach bewusstem Klick angelegte
  Überlagerungsansicht. Die beiden ursprünglichen Strukturdatensätze,
  Modelle, Geometrien, Kameras einschließlich Clipping, Kamerakopplung,
  Sequenzen und Lernwegnotizen bleiben bei ihren Bedienaktionen erhalten.
- Die Kopien verwenden den echten gepinnten 3Dmol-Parser und dessen
  `setCoordinates`-Methode. Alle bewegten Atome werden zusätzlich gegen die
  unabhängige SVD-Transformation geprüft. Atomidentitäten, Bindungen,
  Bindungsordnungen und Sekundärstrukturangaben bleiben erhalten.
  Tatsächlich erzeugte Kugelmittelpunkte und RGB-Werte prüfen die Auswahl
  von Rest 94, AZM und Zink sowie Blau, Kupferorange und Violett.
- Ansichtswechsel zwischen beiden Strukturen und den einzelnen Rollen
  erhalten Orientierung und Zoom. Navigation erhält die vorhandene Szene;
  Schließen fordert `destroy()` an, und erneutes Öffnen beginnt wieder mit
  Kopien der unveränderten Originalkoordinaten. Der PNG-Test prüft die
  richtige, beschriftete Viewerquelle und den Dateinamen.
- Neue Quellen oder ein Zurücksetzen schließen veraltete Überlagerungen.
  Fehlgeschlagene Downloads erhalten einen noch gültigen Vergleich.
  Fehler bei Vieweraufbau, Koordinatenübernahme oder Rendering erhalten
  das berechnete Zahlenresultat und die ursprüngliche Arbeit; eine erneute
  Darstellung bleibt möglich.
- Die wiederverwendeten B1-Tests prüfen die fixierten Quelldateien und
  Hashes, die gemeinsame Übernahme beider Datensätze, Lade-Rennen,
  Restnummerierung und den Ausschluss zusätzlicher AZM-Moleküle,
  Metallionen, Glycerol und Wasser. Diese historische Datei wird nicht
  geändert.

## Voraussetzungen und Grenzen

Die vorhandene gepinnte 3Dmol-Testabhängigkeit liegt unter
`../protein-audit/3Dmol-3.0.0-pinned.js`, relativ zum Repository.
`PROTEINLAB_3DMOL` erlaubt einen anderen Speicherort. Der Runner verlangt
unabhängig vom Pfad den SHA-256-Wert
`a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053`.
Mit `PROTEINLAB_HTML` lässt sich ein anderer expliziter Kandidatenpfad prüfen.

Das B2-Harness erweitert die bestehenden Hilfen nur für die getrennte Szene,
die unveränderten Originalzustände und das beobachtbare Schließen. DOM,
Fokus, Transport, lokale Speicherung und GPU-Ausgabe bleiben simuliert.
Parser, Kamerafunktionen, Koordinatenübernahme und CPU-Geometrie stammen
aus der echten gepinnten 3Dmol-Datei. Der Test beobachtet den Aufruf von
`destroy()` und die Freigabe der Modellobjekte; echte Browser-Ereignisse,
GPU-Ressourcen, CORS, Fensterlayout, Gesten und die PNG-Pixel gehören zur
gesonderten Browser- und Autorenabnahme.

Die numerische Übereinstimmung beschreibt diesen starren Strukturvergleich.
Sie liefert keine Messung von Enzymaktivität oder Bindungsaffinität und
keinen isolierten Nachweis für die Wirkung der Mutation.

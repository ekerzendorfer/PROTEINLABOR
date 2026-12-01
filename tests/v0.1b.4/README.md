# V0.1b.4 – gezielte Prüfung der Proteinfarbrücknahme

Der Prüfstand liest die neue versionierte App und verwendet den vorhandenen
C1-Geometrieharness, ohne ältere Apps, Tests oder Berichte zu verändern.
Die acht Gruppen betreffen ausschließlich die neue Farbrücknahme und ihre
Zustandsübergänge. Sie ersetzen keinen erneuten allgemeinen Forschungs- oder
Strukturimport-Audit.

## Ausführen und Ergebnis

Im Repository-Stamm:

```bash
node tests/v0.1b.4/run.cjs
```

Der Lauf schreibt [results.json](results.json) und die vollständige
[TAP-Ausgabe](results.tap) ausschließlich in diesen neuen Prüfstandsordner.
Die JSON-Datei nennt App, C1-Vergleichsquelle, festen 3Dmol-Build und unveränderte
3HS4-Fixture jeweils mit SHA-256. Sie prüft auch, dass diese Quellen während des
Laufs unverändert bleiben. Für andere Ablageorte können `PROTEINLAB_HTML` und
`PROTEINLAB_3DMOL` gesetzt werden. Standard ist der bereits gesicherte feste
3Dmol-3.0.0-Build aus `../protein-audit/3Dmol-3.0.0-pinned.js`, SHA-256:

```text
a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053
```

Der festgelegte Build ist unter [3Dmol 3.0.0 bei jsDelivr](https://cdn.jsdelivr.net/npm/3dmol@3.0.0/build/3Dmol-min.js) verfügbar. Nach lokalem Speichern kann ein anderer Ablageort ausdrücklich übergeben werden:

```bash
PROTEINLAB_3DMOL=/absoluter/pfad/3Dmol-3.0.0-pinned.js node tests/v0.1b.4/run.cjs
```

Der Prüfstand verlangt weiterhin den oben genannten Hash.

## Was tatsächlich geprüft wird

- **0 %:** Zwölf direkte Vergleiche mit der freigegebenen C1-Version: full/pocket,
  alle drei Protein-Darstellungen, Hervorhebungen jeweils aus/an. Geometrie- und
  Farbarrays, Atomstile, Shape-Geometrie und Materialparameter stimmen überein.
- **5, 40 und 80 %:** In allen sechs Modus-/Darstellungskombinationen werden die
  tatsächlichen RGB-Werte jedes erzeugten Proteinvertex gegen eine unabhängige
  lineare Mischung seiner ursprünglichen Farbe mit Weiß geprüft. Kontaktzone,
  orange Referenzmarkierung und Koordinations-Donoratome sind eingeschaltet.
- **Unveränderte Teile:** AZM A701 und Zn A301 behalten ihre exakten RGB-Werte;
  Linien/Shapes behalten Geometrie, Farben und Materialparameter. Modellidentität,
  Vertex-/Normalen-/Indexdaten, Radien, Kamera und globale Jmol-Palette bleiben
  erhalten. Kein Material wechselt zu Alpha-Transparenz.
- **Bedienzustände:** Range-Attribute 0–80/Schritt 5, Position nach der
  Protein-Darstellung, Prozentanzeige und ARIA-Wert, Eingabeereignisse, verspätet
  eingeschaltete Hervorhebungen, ungültige Werte, Rücksetzen, Verlassen und
  erneutes Laden der Referenz sowie Vergleichsimport.
- **Ausfall:** Ein Rendererfehler nimmt den Prozentzustand auf den letzten
  gültigen Wert zurück und sperrt Regler/Exporte. Ein erfolgreicher neuer
  Referenzimport beginnt bei 0 %. Ohne Renderer bleibt der Regler gesperrt.
- **Leere Pocket:** Bei 2 Å und ohne zusätzliche Hervorhebungen bleiben die
  allein sichtbaren geschützten Molekülteile auch bei 80 % vollständig gleich.

## RGB-Dekodierung und Grenze des Nachweises

Die Prüfung verwendet echte durch 3Dmol erzeugte CPU-Renderarrays und
Materialobjekte. Cartoonvertices gehören in dieser Referenzdarstellung zum
Protein. Kugel-Imposter werden über ihre tatsächlichen Atomzentren zugeordnet.
Stab-Imposter liegen an Atomzentren, halben Bindungen oder den nahen Offsets
von Mehrfachbindungen. Für jeden solchen Punkt verlangt der Prüfstand eine
eindeutige nächste sichtbare Atomfamilie mit Abstand zur anderen Familie;
die erreichten Abstandsgrenzen stehen im Ergebnisbericht.

Der feste Stick-Imposter-Shader verwendet Vorzeichen im Farbarray als
Billboard-Metadaten und dekodiert die RGB-Beträge. Der Prüfstand berücksichtigt
diese Kodierung und verlangt gesondert unveränderte Vorzeichen. Das verhindert,
dass negative Metadatenwerte irrtümlich als negative RGB-Kanäle behandelt werden.
Bei Proteinfarben ist höchstens ein 8-Bit-Kanalschritt Rundungs-/
Interpolationstoleranz zugelassen; geschützte Farbwerte müssen exakt gleich sein.

Die tatsächliche `GLViewer`-Rendertraversierung, `GLModel`-/`GLShape`-Geometrie
und Kameramethoden laufen mit dem festen 3Dmol-Build. DOM-Ereignisse,
Imposter-Unterstützung, Viewport/GPU-Ausgabe und Textsprites sind jedoch
simuliert. **GPU-Pixel, die native Maus-/Touch-/Tastaturbedienung des Reglers
und der Inhalt eines echten PNG-Downloads sind damit nicht geprüft.** Dafür
bleibt die ausdrückliche Browser-/Autoren-Sichtprüfung erforderlich.

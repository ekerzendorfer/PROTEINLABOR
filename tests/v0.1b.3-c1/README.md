# V0.1b.3 C1 – Regressionen mit tatsächlich aufgebauter Render-Geometrie

## Ergebnis

**62 von 62 Prüfgruppen bestanden.** Der ausführliche Nachweis steht in `results.json`; die drei TAP-Protokolle enthalten sämtliche Gruppen und Laufzeiten. Geprüft wurde `versions/v0.1b.3-c1/index.html` mit SHA-256:

```text
9a4b708eeae1d119e48769290e6419dbfe1a9c834b1eac9f830962b7ad574417
```

Die App blieb während des Gesamtlaufs unverändert. Kein älterer Appstand, Test oder historischer Ergebnisbericht wurde für diesen Prüfstand geändert.

| Bereich | Gruppen | Prüfschwerpunkt |
| --- | ---: | --- |
| Referenz und Zustandsfortführung | 10 | Wissenschaftliche Identität, 4-/6-Å-Mengen, sichere Übernahme, alle 260 Zuordnungen, Fehler-/Reset-/Importpfade, Exportrouting |
| Neue Geometrie- und DOM-Prüfungen | 7 | Tatsächlicher Stilaufbau, Render-Cache, Overlays, Mesh-Verbindungen, Farben, Viewer-Umhängen, Resize-Ausfall und Wiederaufnahme |
| Unverändert ausgeführte Altgruppen | 45 | 11 Sequenz-, 13 Import-, 12 Zustands- und 9 Kameragruppen |

## Warum die frühere Prüfung das Anzeigeproblem nicht erfasste

Die bisherige 59/59-Prüfung verwendete den echten 3Dmol-Parser, echte Atomselektionen, Atomstile und Kameramethoden. Der Aufruf `Viewer.render()` war jedoch simuliert; erzeugte Molekül-Geometrie wurde nicht geprüft. Außerdem wurde die Vollansicht als Modus erhalten, ohne zu verlangen, dass die damalige Pocket-Stilauswahl auch diese Vollansicht sichtbar verändert.

Der zusätzliche Geometrie-Prüfstand bestätigt zwei konkrete Ursachen im unveränderten ursprünglichen b.3-Stand: In der Vollansicht wurden alle drei ausgewählten Stile als dieselbe Protein-Geometrie aufgebaut. In der Pocketansicht glich die Kontaktmarkierung den Cartoon-Stil an den kombinierten Stil an. Die Cache-Invalidierung selbst arbeitete bereits: Neue Stilaufrufe ersetzten das tatsächliche Renderobjekt.

`geometry-diagnostic-b3.json` und `geometry-diagnostic-c1.json` enthalten die Hashes der tatsächlich erzeugten Vertex-, Normalen- und Indexarrays sowie die Farbarrays, Materialtypen und Vertexzahlen. `geometry-comparison.json` wendet dasselbe Kriterium auf beide Stände an:

| Ansicht / Kontaktzone | Unterscheidbare Geometrien in b.3 | In C1 |
| --- | ---: | ---: |
| Vollansicht, Kontaktzone aus | 1 von 3 | 3 von 3 |
| Vollansicht, Kontaktzone an | 1 von 3 | 3 von 3 |
| Pocket, Kontaktzone aus | 3 von 3 | 3 von 3 |
| Pocket, Kontaktzone an | 2 von 3 | 3 von 3 |

Jede Zeile wurde mit ausgeschalteter und eingeschalteter Zn-Koordination geprüft. Damit erkennt das Geometriekriterium sechs der acht untersuchten Ausgangsszenarien als problematisch; in C1 bestehen alle acht. Diese überlappende Negativkontrolle wird **nicht zusätzlich zu den 62 Gruppen gezählt**.

## Neue Prüftiefe

Der C1-Harness verwendet die echten Methoden `GLViewer.render`, `GLModel.globj` sowie `GLShape.addCylinder`, `finalize` und `globj` aus dem festgelegten 3Dmol-Build. Geprüft werden tatsächliche Renderobjekte und deren Geometrie-/Farbarrays, nicht allein `setStyle`-Aufrufprotokolle. Ein unveränderter Renderaufruf muss das gültige Cache-Objekt wiederverwenden; ein Stilwechsel muss ein neues Objekt erzeugen und das alte aus der Szene entfernen.

Die Stilprüfung umfasst Vollansicht und Pocket mit 4 beziehungsweise 6 Å, jeweils mit allen Kombinationen aus Kontaktmarkierung und Zn-Koordination. Die aktuelle Atom-/Restmenge, der Ansichtsmodus, die Kamera und die Ligandendarstellung müssen erhalten bleiben. Cartoon, kombiniert und Ball&Stick müssen verschieden aufgebaut werden. Für 2 und 2,5 Å ist die Proteinmenge hingegen leer: Dann bleibt bei allen drei Stilen korrekterweise dieselbe Ligand-/Zn-Geometrie. Zusätzliche Hervorhebungen sind für diese Grenzprüfung ausgeschaltet.

Die O/N-Nähe besteht aus **neun wissenschaftlich bestimmten Atompaaren**, dargestellt durch je fünf Zylindersegmente in einer gemeinsamen Shape. Die Zn-Koordination enthält **vier Atompaar-Verbindungen**, dargestellt durch vier durchgehende Zylinder in einer zweiten Shape. Der Test ordnet jedes Segment einem unabhängig gespeicherten Atompaar zu, prüft die Endpunkte an den Atomzentren, die Lücken zwischen Segmenten, die tatsächlichen Mesh-Vertices und die Farbarrays. Das frühere Kriterium „eine Shape pro Paar“ passt zur neuen Darstellung nicht mehr. Es wurde ausschließlich in den neuen C1-Tests ersetzt.

Die Darstellungsradien 0,045 Å für O/N-Linien und 0,065 Å für Zn-Linien sind visuelle Hilfsgrößen, keine physikalischen Atomradien. Die tatsächlichen Mesh-Farben werden für O/N (`#0f766e`) und Zn (`#7c3aed`) geprüft. Die violette Zn-Sphäre wird außerdem an ihren tatsächlichen vier Sphere-Impostor-Vertices kontrolliert; orange Referenzmarkierungen (`#c65a0a`) müssen im ausgewählten Protein-Grundstil bis in die Farbarrays gelangen.

Die DOM-Hierarchie wird aus dem Kandidaten-HTML rekonstruiert. `appendChild` verschiebt denselben Knoten mit korrekter `parentElement`-Beziehung; es kopiert ihn nicht. Geprüft werden der Wechsel des bestehenden Viewer-Knotens zwischen Station 4 und 5, unveränderte Vieweranzahl, Rückkehr bei Verlassen/Quellenwechsel und wiederholte Steuerungsaktualisierung ohne Duplikate. Ein gezielter Resize-Fehler muss Exporte sperren; erneutes Laden muss Resize auch beim unveränderten DOM-Elternknoten erneut versuchen und erfolgreich wieder freigeben können.

## Wissenschaftliche Grundlage und Anpassungen

Die unveränderte offizielle Datei `../v0.1b.3/fixtures/3HS4.pdb` und die dortigen unabhängig ermittelten Geometrie-/Zuordnungstabellen bleiben die Testgrundlage. Geprüft werden AZM A701, Zn A301, 11 beziehungsweise 19 Proteinreste bei 4/6 Å, neun O/N-Paare und vier Zn-Partner. P00918-Positionen 1–3 haben keine modellierten Koordinaten; der Nummerierungssprung ab Position 126 bleibt berücksichtigt.

```text
3Dmol 3.0.0 SHA-256:
a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053

3HS4-PDB SHA-256:
318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb
```

Zehn Referenzgruppen wurden in das neue Verzeichnis übernommen. Dabei vergleichen Shape-Snapshots die echte Geometrie statt zirkuläre GLShape-Objekte zu serialisieren. Der Referenzrest wird nun orange in der aktuellen Darstellung erwartet; eine zusätzliche Stäbchendarstellung ist im Cartoon-Modus nicht mehr zwingend. Vier alte Stil-/Liniengruppen wurden durch die sieben gezielten neuen Gruppen ersetzt. Die 45 historischen Gruppen werden aus ihren unveränderten Dateien ausgeführt; nur deren erwarteter Speicherschlüssel-Präfix wird im Prozess auf `chemki.proteinlab.v01b3c1.` gesetzt.

## Reproduzieren

Im Repository-Verzeichnis:

```bash
node tests/v0.1b.3-c1/run.cjs

PROTEINLAB_HTML=versions/v0.1b.3-c1/index.html \
PROTEINLAB_DIAGNOSTIC_OUTPUT=tests/v0.1b.3-c1/geometry-diagnostic-c1.json \
node tests/v0.1b.3-c1/geometry-diagnostic.cjs

node tests/v0.1b.3-c1/compare-diagnostics.cjs
```

Der Gesamtlauf kontrolliert die Hashes des festgelegten 3Dmol-Builds und der PDB-Datei sowie die Unverändertheit der App während der Prüfung. Die Builddatei wird wie im bisherigen Prüfstand unter `../protein-audit/3Dmol-3.0.0-pinned.js` erwartet; alternativ kann `PROTEINLAB_3DMOL` auf dieselben verifizierten Bytes zeigen.

Bezugsquelle des festgelegten Builds:
<https://cdn.jsdelivr.net/npm/3dmol@3.0.0/build/3Dmol-min.js>.

## Verbleibende Grenzen

Es findet keine GPU-Rasterisierung und kein Screenshot-/Pixelvergleich statt. CSS-Anordnung, responsive Sichtbarkeit, echte Canvas-Größen und die visuelle Wirkung im Browser bleiben Teil der Autorenabnahme. Labels, Netzwerktransport und PNG-Bytes sind simuliert; PNG-Prüfungen belegen die korrekte Exportroute und die Erhaltung der Szene, nicht die tatsächlichen PNG-Pixel. Ein erfolgreicher automatischer Lauf ersetzt die Freigabe des Autors vor Veröffentlichung auf `main` nicht.

# PROTEINLABOR – technischer Read-only-Audit

Stand: 30.11.2026. Repositorycommit `f537b61d36a2bd75c004eeb92294e23b27c2e694`, Branch `main`. Geprüft wurden die tatsächlichen Funktionen und Eventhandler aus `PROTEINLABOR/index.html` (1353 Zeilen). Keine Repository- oder Appdatei wurde verändert.

## Prüfverfahren und Grenzen

`technical-repro.cjs` liest das unveränderte eingebettete Appskript und führt es in einem kurzlebigen Node-VM-Kontext aus. DOM-Eingabefelder, lokale Speicherung, Clipboard, Downloads, Netzantworten und Timer sind isolierte In-Memory-Objekte. Für PDB-Parsing, Atomselektion und Stilzustände wird die echte `GLModel`-Klasse aus dem von der App verwendeten offiziellen 3Dmol-CDN eingesetzt. Es werden weder WebGL-Browserbilder noch echte Clipboard-/Storage-Operationen ausgelöst.

Der am Auditdatum direkt von `https://3dmol.csb.pitt.edu/build/3Dmol-min.js` geladene Build meldet `3dmol v3.0.0`, Git `3.0.0-dirty`, Commit `b351517bb2616ae627ef35a3d4319a3694ee1f3d`. SHA-256: `07f31adf8c1ce44c46c3dcfbc46ed0a0d6b20d6ce170099c708b3c481a7f68df`. Die App bindet diesen Endpunkt ohne Versionsbindung ein (Zeile 9). Alle Befunde zu Parser-/Farbschemaverhalten beziehen sich konkret auf diesen gesicherten Build.

Reproduktion und Voraussetzungen: siehe [README](README.md) und [portables Prüfprogramm](technical-repro.cjs). Ergebnisse: [technical-results.json](technical-results.json). Für den zusätzlichen Stil-/Zn-Test wurde die unveränderte Originaldatei 3HS4.pdb verwendet. Die wissenschaftlichen Herkunfts-, Liganden- und Nummerierungsbefunde stehen in [FACHPRUEFUNG.md](FACHPRUEFUNG.md).

Priorität P1 bedeutet: vor Freigabe des betreffenden Arbeitswegs beheben oder die irreführende Funktion sichtbar begrenzen. P2 bedeutet: reproduzierbarer Funktions-/Zustandsfehler mit geringerem unmittelbaren fachlichen Schaden.

## P1-01 – Reset löscht Daten anderer Anwendungen desselben Origins

**Beleg:** `index.html` 376–379 (`LS`), 619–623 (`btnResetAll`). Der Reset ruft `localStorage.clear()` auf. Die sechs verwendeten Schlüssel sind generisch: `dna`, `protein`, `fastaWT`, `fastaMut`, `pdbWT`, `pdbMut`.

**Reproduktion:** Im isolierten Storage zusätzlich `chemki.other.test=KEEP` gesetzt, dann den tatsächlichen Reset-Handler ausgeführt. Danach war auch dieser fremde Schlüssel entfernt. Es wurde kein Livebrowser-Storage berührt.

**Folge:** Auf dem gemeinsamen GitHub-Pages-Origin können Lernstände und Einstellungen anderer CHEMIE-mit-KI-Anwendungen gelöscht werden. Auch normale Appschreibvorgänge können gleichnamige generische Schlüssel überschreiben.

**Kleinste Korrektur:** Eindeutiger eigener Namespace, gezieltes Entfernen nur eigener Schlüssel, sichere und nicht destruktive Migration vorhandener Daten. Generische Altwerte nur nach Validierung übernehmen; fremde Schlüssel nicht als vermeintlich eigene löschen.

## P1-02 – Übersetzung verändert ungültige DNA still und erzeugt Protein nach Stop weiter

**Beleg:** `translateDNA`, 400–407; Übersetzungs-Handler 626–633.

| Eingabe | Tatsächlicher Rückgabewert | Problem |
|---|---|---|
| `ATG NAA GCT` | `MK` | N entfernt, nachfolgende Codons verschoben |
| `ATG TAA GCT` | `M*A` | Stop in Sequenz und weitere Übersetzung |
| `ATGG` | `M` | Restbase ohne Hinweis verworfen |
| `AUG GCU` | `R` | U entfernt; RNA wird in falsche DNA umgedeutet |

Der Handler meldet jeweils „DNA übersetzt“, ohne Validierungsdiagnose. Die Codontabelle selbst ist dagegen explizit und laut unabhängiger Gegenprüfung vollständig korrekt (64/64).

**Zusatz zur Demo:** `DEFAULTS.dnaExample` (364–365) hat 88 Basen und ergibt `MSHHHWWLWQTQWS*TLA*RLSHRQG*AS`, nicht den kommentierten CA2-Proteinanfang. Erste Abweichung an Position 5; Stops an Codon 15/19/27 und Restbase G. Die Oberfläche nennt das Beispiel bereits didaktisch und gibt den Coding-Strang an; diese Kennzeichnungen fehlen nicht.

**Kleinste Korrektur:** Strikte Eingabeprüfung mit Positionen, nur Leerraum normalisieren; Stop/Rest getrennt ausweisen; keine ungültige Proteinsequenz exportieren; geprüfte synthetische Demo mit Sollpeptid und klare Trennung von der vollständigen CA2-Referenz.

## P1-03 – FASTA vereinigt Datensätze und verändert Sequenzen ohne Fehlermeldung

**Beleg:** `makeFASTA` 413–419, `parseFASTA` 422–432; Export-/Mutationshandler 648–671 und 681–731.

**Reproduktionen:**

- `>first\nMHH\n>second\nMHP` wird `{header:'second',seq:'MHHMHP'}`. Die Recordgrenze geht verloren; Mutationen können auf einer künstlich zusammengesetzten Sequenz landen.
- `makeFASTA('CA2_WT','ACD-?BZX*U')` erzeugt `>CA2_WT\nACDX*`. Ungültige Reste werden still entfernt, X und Stop bleiben erlaubt.
- `parseFASTA('>foo\nACD-*X?123')` liefert genau `ACD-*X?123`; „Nur Sequenz (Colab)“ kopiert dies ohne weitere Prüfung.
- Beliebiges `ACDE` aus dem Proteintext erhält beim Erstellen weiterhin den Namen `CA2_WT`.

**Folge:** Falsche Sequenzlänge/Identität, falsche Positionszählung und ungültige Modellaufträge; fremde Proteine erscheinen als CA2.

**Kleinste Korrektur:** Gemeinsamer Validator für genau einen Record und 20 Standardreste im Modellmodus; Fehler statt Zeichenverlust; neutrale Bezeichnung für unbekannte Sequenzen; bewusste CA2-Identität nur bei passender Referenz.

## P1-04 – „Punktmutation“ kann eine falsche Position oder eine Deletion erzeugen

**Beleg:** `applyMutationToSeq` 435–445; Custom-Verarbeitung 689–707. HTML `type=number` (163) ersetzt keine Validitätsprüfung im Button-Handler. Der Code prüft keine Ganzzahligkeit und keine zulässige Zielaminosäure.

**Reproduktionen:**

- `applyMutationToSeq('AAAA',2.5,'','P')` liefert `APAA`. Die gemeldete Position 2,5 wird über `slice` faktisch auf einen anderen Index umgesetzt.
- Ziel `Z` an Position 2 von `MSHH` wird zunächst `MZHH`; `makeFASTA` entfernt anschließend Z und exportiert `MHH`. Die Oberfläche meldet eine erfolgreiche Mutante, obwohl die Länge schrumpft.
- Ziel `*` erzeugt `M*HH`; Ziel gleich Ausgangsrest S erzeugt unverändert `MSHH`, wird aber als Mutation ausgegeben.
- Mehrstellige Ziele sind von der Funktion ebenfalls zugelassen (`PP` → `MPPHH`). Normale Benutzereingaben werden hier zusätzlich durch `maxlength=1` begrenzt; dieser API-Fall ist deshalb nicht der Hauptbefund.

**Kleinste Korrektur:** `Number.isInteger`, Bereichsprüfung auf der normalisierten validierten Sequenz, genau ein Zeichen aus dem 20-AS-Alphabet, Ausgangsrest prüfen/ausweisen, gleiche Ziel-AS als Nulländerung melden. Eine erfolgreiche Punktmutation muss exakt eine Position ändern und dieselbe Länge behalten.

**Weiterer reproduzierbarer Modusfehler:** Verbliebene Custom-Felder haben immer Vorrang vor einem neu gewählten Preset (693). Bei Custom Position 1→A, anschließend Preset H94N wählen, entsteht weiterhin `CA2_MUT_Custom_M1A`. `loadDefaults` entfernt die Custom-Werte nicht.

## P1-05 – Sequenzen, Mutanten und Strukturen verlieren ihre Zuordnung

**Beleg:** Zustand besteht aus unabhängigen Textfeldern und `wtRaw`/`mutRaw` (455–460). Mutationsquelle 683 bevorzugt FASTA still vor dem Proteintext. Keine Eingabe-Listener zur Invalidierung an Protein-/FASTA-Feldern; keine Sequenz-/Strukturkennung.

**Reproduzierte Fälle:**

1. CA2-Mutante und beide Modelle laden; Protein in `ACDE` ändern und FASTA erstellen. WT wird `>CA2_WT\nACDE`, alte 260-AS-Mutante und beide alten Modelle bleiben bestehen.
2. Danach ungültige Mutation Position 999: Fehler wird angezeigt, aber alte Mutanten-FASTA bleibt kopierbar. Der Kopierhandler bestätigt anschließend erfolgreiches Kopieren.
3. `btnSwapWTMut` (734–741) tauscht ausschließlich FASTA-Text und zwei Speicherschlüssel. Proteintext, Strukturen, PDB-ID-Felder, Highlights und Mutationsangaben bleiben unverändert. WT-/Mutantenbeschriftung der Viewer stimmt dann nicht zum getauschten Text.
4. `loadDefaults` (560–585) setzt WT/DNA/IDs zurück, lässt Mutanten-FASTA, Custom-Felder, geladene Modelle und Rohdaten stehen.
5. Beliebige 3-Residuen-Dateien werden als WT/Mutante zur CA2-260-AS-Sequenz akzeptiert; keine Sequenzzuordnung wird geprüft.

**Folge:** Die Lernenden können Strukturunterschiede einem Protein oder einer Mutation zuordnen, zu denen die Bilder gar nicht gehören.

**Kleinste Korrektur:** Ein klarer validierter Sequenzzustand mit Revision/Identität und Abhängigkeiten; bei Änderungen abgeleitete Mutante/Modelle/Mapping entwerten und sichtbar als unzugeordnet anzeigen. Tauschen nur vollständig oder vorerst deaktivieren. Defaults muss konsistent zurücksetzen. Keine automatische Behauptung einer WT-/Mutanten-Zuordnung für beliebige Dateien.

## P1-06 – Dateiladen kennt weder gültigen Modellinhalt noch eine aktuelle Ladegeneration

**Beleg:** `loadModelFromFile` 520–526, `loadModelFromPDBId` 530–539; Handler 767–820 und 1009–1027.

**Reproduktion – ungültiger Inhalt:** Datei `not-a-structure.txt` mit `THIS IS NOT A STRUCTURE` wird vom echten GLModel-PDB-Parser ohne Ausnahme als Modell mit 0 Atomen angenommen. Die App hat dann 1 Modellobjekt, 0 Atome, Rohtext und Status „WT geladen“, ohne Alert. `ensureWTModel` (867–887) hält dies wegen Modellanzahl/Rawtext für verfügbar.

**Reproduktion – Race:** Zwei Datei-Lesevorgänge old.pdb und anschließend new.pdb gestartet, new zuerst aufgelöst. Als old verspätet fertig wird, ersetzt es die neue Struktur und `wtRaw`. Die sichtbare Eingabe bleibt new/BBBB, der gespeicherte PDB-Wert wird AAAA und der Status lautet „WT geladen“.

**Folge:** Leere/ungültige oder veraltete Strukturen können als erfolgreich geladen und aktuell verwendet werden. Auch der feste Komplex-Download kann mit einem allgemeinen WT-Import konkurrieren.

**Kleinste Korrektur:** Pro Slot ein Ladeticket/Abort, Resultat zunächst separat parsen und Atom-/Polymer-/Ketteninhalt prüfen, erst nach Erfolg und Aktualitätsprüfung atomar übernehmen. Datei und Remotequelle sichtbar unterscheiden. Fehler müssen einen eindeutigen alten/ungültigen Zustand zurücklassen; keine alte Struktur still unter neuer Identität weiterführen.

## P1-07 – Das Overlay ist keine Strukturausrichtung; Highlight hat keine Zuordnung

**Beleg Overlay:** 824–850: nur beide Originaltexte neu laden und feste Farben setzen; kein Fit, kein Sequenzmapping, keine RMSD.

**Reproduktion:** Drei identische Cα-Punkte einmal um 90° gedreht und um `(100,−50,7)` verschoben. Nach dem tatsächlichen Overlay-Handler bleiben beide Koordinatensätze exakt unverändert; RMSD 107,924 Å statt annähernd null. Status bestätigt „Overlay im WT-Viewer: WT(blau) + Mut(rot)“.

**Beleg Highlight:** `highlightBoth` 496–503 und Overlay-Auswahl 841–845 verwenden nur Residuenummer. Ein PDB-Test mit A64, B64 und A64A markiert alle drei gleich. Ein fehlender Rest erzeugt keine Warnung. Das parallele wissenschaftliche Audit bestätigt die Nummerierungsabweichung sogar im Standarddatensatz 3HS4 ab UniProt-Position 126.

**Kleinste Korrektur V0.1b:** Roh-Overlay ausdrücklich als nicht ausgerichtet kennzeichnen oder aus dem geführten Vergleich nehmen; ausgewählte Modell-/Ketten-/Residuenidentität nutzen und unzugeordnete Sequenzpositionen nicht als erfolgreich markiert ausgeben. Echtes sequenzbasiertes Cα-Mapping, Kabsch-Fit, RMSD und Paaranzahl sind ein eigenes V0.2-Paket.

## P1-08 – Die vorgesehenen CA2-Liganden-/Zn-Darstellungen werden technisch verfehlt

**Beleg:** `applyComplexView` 890–920, `applyPocketView` 923–1004.

**Echter 3HS4-/GLModel-Test:** Atom Zn A301 hat `elem:'Zn'`, `resn:'ZN'`. Der Code selektiert in 908 und 943 `elem:'ZN'`: 0 Treffer. `elem:'Zn'` trifft genau 1 Atom. Damit erreicht der Kugelstil das Metall nicht.

Danach überschreibt der allgemeine HETATM-Stil in 913–916 ohnehin die zuvor gesetzten AZM-/Zn-Spezialstile. Der endgültige Stil für beide lautet nur `stick:{radius:0.12,colorscheme:'Jmol'}`. Die vorgesehenen Kugeln sind entfernt. Das entspricht der dokumentierten Ersetzungssemantik von `setStyle`, nicht einer Vermutung über das Renderbild.

**Kleinste Korrektur:** Elementselektion dem tatsächlichen Parsermodell anpassen; allgemeine Heterostile zuerst und spezifische AZM-/Zn-Stile danach setzen oder explizit aus dem allgemeinen Selektor ausschließen. Zusätzlich die wissenschaftlich geprüfte aktive AZM-Instanz A701/Zn A301 gemeinsam über alle Pocket-/Kontakt-/Zoomfunktionen verwenden (siehe [FACHPRUEFUNG.md](FACHPRUEFUNG.md)).

## P2-01 – Zwei angebotene Farbschemata funktionieren im geladenen Build nicht

**Beleg:** `colorSpecFromUI` 467–474 erzeugt `colorscheme:'residue'` oder `'bfactor'`. Beide Namen fehlen in `builtinColorSchemes` des tatsächlich geladenen Builds.

**Reproduktion:** `getColorFromStyle` meldet für beide Namen „Could not interpret colorscheme …“. Ein C-Atom mit B=0,20,90 liefert jeweils RGB `(0.8,0.8,0.8)`; keine B-abhängige Färbung.

**Kleinste Korrektur:** Nicht funktionierende Option deaktivieren oder korrekt konfigurieren. B-Parameter über Property `b` und explizite Skala/Gradient; erst nach geklärter Quelle als experimenteller B-Faktor oder verifizierter pLDDT benennen. Versionsgebundene geprüfte 3Dmol-Quelle verwenden. Die App setzt B-Faktor derzeit nicht ausdrücklich mit pLDDT gleich; das ist keine bereits vorhandene Textbehauptung.

## P2-02 – Ansichts- und Schalterzustände stimmen nicht zuverlässig mit dem Viewer überein

**Belege und Reproduktionen:**

- Kontakte AN setzt zwei Stile; Kontakte AUS setzt keinen Stil zurück (1240–1258). Der Status sagt AUS, die gezeichnete Kontaktzone bleibt.
- H-Brücken AN erzeugt im Original-3HS4 16 Linien. „Linien löschen“ entfernt sie, setzt `hbondsOn` aber nicht zurück (1284–1288). Der nächste H-Brücken-Klick schaltet logisch AUS und zeichnet weiterhin nichts; erst ein weiterer Klick zeichnet wieder.
- Modellwechsel entfernt zwar mit `viewer.clear()` Formen, aber `contactsOn`/`hbondsOn` werden nicht zurückgesetzt.
- Overlay laden, danach Farbe/Darstellung ändern: `applyStyleBoth` (487–493) setzt denselben globalen Stil auf beide Overlaymodelle und entfernt die feste WT-/Mutantenfarbunterscheidung. Zwei Modelle bleiben geladen; ein expliziter Overlayzustand oder Ausstieg fehlt.
- Pocket-Stil-/Radiusänderung (1047–1066) aktiviert die Pocketdarstellung unabhängig vom vorherigen Ansichtsmodus; die Kommentare setzen einen gespeicherten Pocketzustand voraus, den es nicht gibt.

**Kleinste Korrektur:** Wenige explizite Ansichtsmodi und Schalterzustände, ein gemeinsamer Stilaufbau aus diesem Zustand, konsistente Rücksetzung bei Modellwechseln. Für V0.1b reicht eine begrenzte Reparatur der vorhandenen Modi; kein komplettes neues UI.

## P2-03 – Persistenzfehler brechen Initialisierung ab, Importe sind nicht wiederherstellbar

**Beleg:** Unabgesicherte Storageaufrufe 376–379, `restoreFromStorage` 587–600, Boot 1342–1349. Rohstrukturdateien werden ausschließlich im RAM gehalten (459–460); keine Persistierung der importierten Dateien oder Herkunft.

**Reproduktion:** Ein geworfener SecurityError beim Lesen beendet den Boot vor Defaults und Status. Ein QuotaExceededError beim Schreiben beendet ebenso die Defaultinitialisierung. Beim Reload werden nur Textfelder/IDs wiederhergestellt; die geladenen Dateien/Modelle fehlen. Manuelle Textänderungen werden mangels Eingabe-Persistierung erst bei bestimmten Buttons gespeichert.

**Kleinste Korrektur:** Speicherzugriffe abfangen, funktionsfähiger In-Memory-Modus mit Status; Wiederherstellungsumfang klar angeben. Kein unbegründetes Versprechen, hochgeladene Strukturen würden lokal dauerhaft gespeichert.

## Entkräftete bzw. bereits vorhandene Teilfunktionen

- Alle 64 Codonzuordnungen sind korrekt; Problem ist der Verarbeitungs-/Validierungspfad.
- Optional angegebene Ausgangs-AS wird tatsächlich geprüft (441–442); die Ziel-/Positionsprüfung ist unzureichend.
- `setupSync` löscht den bisherigen Timer vor dem Neuanlegen (506–517). Wiederholtes Setup: genau 1 aktiver Timer; nach Aus: 0. Kein beobachteter Timerstapel.
- Dateiimporte unterstützen bereits `.cif`/`.mmcif`; nur der direkte PDB-ID-Download nutzt noch `.pdb`.
- CA2-WT ist laut unabhängiger UniProt-Gegenprüfung richtig; DNA ist bereits als didaktisch bezeichnet, aber inhaltlich falsch.
- Externe Dienste werden durch Buttons geöffnet; im geprüften Appcode kein stiller Upload der Sequenz.

## Empfohlener kleiner erster V0.1b-Scope

Ein versioniertes, separat abnehmbares Paket für **Datenintegrität und bestehende CA2-Demo**, ohne Hub/Umbau/neue Repositories:

1. Storage-Reset und Namespace; abgefangene Speicherfehler.
2. Gemeinsamer strikter DNA-/Protein-/Single-FASTA-/Mutationsvalidator; überprüfte Demo, Herkunft/Name, sichere Exporte.
3. Eindeutige Sequenzrevision und Invalidierung alter Mutanten/Modelle; konsistente Defaults; Text-only-Tausch ersetzen oder zunächst entfernen; Ladetickets und Modellinhalt validieren.
4. Bestehende CA2-Ansicht gezielt reparieren: aktive AZM-Instanz, tatsächlicher Zn-Selektor, Stilreihenfolge, dokumentiertes Mapping für den kuratierten Standardfall. Unzugeordnete Importfälle entsprechend kennzeichnen.
5. Fachlich ehrliche Übergangsbezeichnungen: experimenteller Komplex, geometrische Kontakte, nicht ausgerichtetes Roh-Overlay. Keine neue live Alignment-Funktion in diesem Paket.

Das lässt sich in zwei oder drei kleine Commits/Reviewstufen teilen. Erst anschließend V0.2 mit allgemeinem Sequenz-/Kettenmapping, echtem Fit, Confidence und kuratiertem Mutantenvergleich.

### Kompakte Abnahmetests für dieses Paket

1. `ATG NAA GCT`, RNA im DNA-Modus, Restbase und Stop: keine stillen Änderungen/irreführenden Exporte.
2. Multi-FASTA, ungültige AS, Stop/X im Modellmodus: klarer Fehler, keine Zusammenziehung/Löschung.
3. Position 2,5, Ziel Z/*, falscher Ausgangsrest und Nulländerung: eindeutige Prüfung; gültige Punktmutation verändert exakt einen Rest bei gleicher Länge.
4. Neue WT-Sequenz, fehlgeschlagene Mutation, Defaults und Tauschen: keine alten Sequenz-/Strukturzuordnungen als aktuell angezeigt.
5. Alte langsame Datei nach neuer schneller Datei: nur die letzte Anfrage bleibt gültig; Nicht-Strukturtext mit 0 Atomen wird abgelehnt.
6. Fremder Storage-Schlüssel überlebt Reset; blockierter Speicher lässt eine funktionsfähige Sitzung zu.
7. 3HS4: Zn A301 wirklich ausgewählt; aktive AZM A701; Mapping vor/nach Nummerierungslücke; gleiche Instanz in Pocket/Zoom/Kontakten.
8. Roh-Overlay ist als unaligned gekennzeichnet. Späterer V0.2-Fit muss transformierte Identität mit RMSD <0,01 Å bestehen.
9. Kontakte AUS und Linien löschen bilden den sichtbaren Zustand korrekt ab; Overlayfarben/Ansicht nachvollziehbar.

## Primärbelege zur Bibliothek

- Tatsächlich verwendetes CDN: https://3dmol.csb.pitt.edu/build/3Dmol-min.js (lokale unveränderte Quellenkopie und SHA oben).
- GLViewer API, insbesondere `setStyle`/`addStyle`, `addModel`, `clear`: https://3dmol.csb.pitt.edu/doc/GLViewer.html
- GLModel API/Property-Färbung: https://3dmol.org/doc/GLModel.html
- Offizieller Quellcode: https://github.com/3dmol/3Dmol.js

Die Bibliotheksdokumentation bestätigt, dass `setStyle` die bisherigen Darstellungen der ausgewählten Atome ersetzt und `addStyle` sie ergänzt. Der Ersatz erklärt die beobachteten verlorenen AZM-/Zn-Kugeln.

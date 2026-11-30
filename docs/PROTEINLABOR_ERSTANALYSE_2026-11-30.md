# PROTEINLABOR: Erstanalyse und kleine nächste Entwicklungsschritte

**Stand: 30. November 2026. Status: Analyse zur Autorenbesprechung.**

Geprüft wurde die bestehende Anwendung im Commit
[`f537b61`](https://github.com/ekerzendorfer/PROTEINLABOR/tree/f537b61d36a2bd75c004eeb92294e23b27c2e694).
Diese Dokumentation ändert keine Appfunktion. V0.1b und V0.2 sind unten
vorgeschlagene Entwicklungsschritte, keine bereits fertiggestellten Versionen.

## 1. Ergebnis und Empfehlung

PROTEINLABOR enthält eine brauchbare Sammlung von Werkzeugen für Sequenz,
Mutation, Strukturvergleich und die Untersuchung eines Enzym-Inhibitor-Komplexes.
Diese Bausteine sollen erhalten und schrittweise verbessert werden.

Die größte Hürde im Unterricht ist die fehlende erkennbare Beziehung zwischen
den Daten: Welche Sequenz ist gerade gemeint? Welche Mutation gehört dazu?
Zeigt der Viewer diese Variante oder eine zuvor geladene Struktur? Ist die
Struktur experimentell bestimmt oder vorhergesagt? Diese Fragen bleiben in
der Oberfläche offen und werden auch im Programmzustand nicht zuverlässig
abgesichert. Eine neue Sequenz kann neben einer alten FASTA und alten Modellen
stehen, ohne dass die Anwendung den Widerspruch deutlich macht.

Empfehlung: zuerst Eingaben, Datenzuordnung und fachliche Beschriftungen
reparieren; dabei unmittelbar verständliche Rückmeldungen ergänzen. Danach
die vorhandenen Werkzeuge in drei Arbeitsbereiche ordnen. Einen geprüften
Forschungsweg mit vorbereiteten Daten entwickeln; eigene ColabFold-Läufe
als freiwillige Vertiefung anbieten. Der direkte ColabFold-Zugang bleibt erhalten.

## 2. Umfang und Grenzen der Prüfung

Die Analyse verbindet drei unabhängige Perspektiven: technische Prüfung des
unveränderten Codes, Abgleich mit wissenschaftlichen Originaldaten und
Untersuchung der Bedienung. Sie baut auf der verbindlichen Projektübergabe auf,
behandelt deren Fehlerliste aber als zu überprüfende Vermutungen.

- **Quellcode:** vollständige Prüfung von `index.html` und der vorhandenen README.
- **Gezielte Ausführung:** tatsächliches Appskript in einer isolierten
  JavaScript-Umgebung; DOM, Speicher, Zwischenablage, Netzantworten und Timer
  als kontrollierte Testobjekte. Für Strukturparser, Atomselektion und Stile
  wurde die echte `GLModel`-Klasse des von der App verwendeten 3Dmol-Builds benutzt.
- **Fachdaten:** aktuelle UniProt-Referenz P00918, Originalkoordinaten von 3HS4,
  Primärliteratur zu CA2 und den diskutierten Mutationen.
- **Liveoberfläche:** Einstieg, Moduswechsel, Übersetzung, Sichtbarkeit der
  Rückmeldungen und Ladeversuch im Desktopbrowser geprüft.

**Grenze der Sichtprüfung:** Der verwendete Cloudbrowser stellte keinen
nutzbaren WebGL-Kontext bereit. Deshalb konnte die dreidimensionale Darstellung
dort nicht visuell abgenommen werden. Dies ist kein Nachweis eines allgemeinen
WebGL-Ausfalls der Anwendung. Die unverständliche Fehlermeldung `undefined`
wurde in dieser Situation allerdings direkt beobachtet. Mobile Ansichten,
Beamerlesbarkeit und 3D-PNGs sind in diesem Audit nicht live abgenommen.

Die nachfolgenden Solltests sind Anforderungen an zukünftige Revisionen.
Die derzeitigen Fehler wurden mit Gegenbeispielen nachgewiesen; sie gelten
dadurch ausdrücklich nicht als behoben.

## 3. Was vorhanden ist und weiterverwendet werden kann

| Bereich | Vorhandene Funktionen | Grenze des aktuellen Standes |
|---|---|---|
| Sequenz | DNA-Übersetzung, bearbeitbare Proteinsequenz, CA2-Referenz | Texte und Referenzidentität laufen unabhängig voneinander |
| FASTA und Mutation | FASTA erstellen/kopieren, H64P/H94N, freie Punktmutation | Eingabeprüfung und Zuordnung unzureichend |
| Strukturvergleich | Zwei 3Dmol-Viewer, PDB-ID, PDB/mmCIF-Dateiimport, Stile, Markierung, Kamerakopplung | Kein Strukturfit und kein allgemeines Sequenz-/Kettenmapping |
| CA2-Komplex | 3HS4, Bindungsumgebung, Ligandenzoom, Kontaktlinien | Ligandeninstanz, Zn-Darstellung und Kontaktbezeichnungen brauchen Korrekturen |
| Export und Weiterarbeit | PNG, Sequenzkopie, Links zu ColabFold, RCSB und externen Werkzeugen | Kein eigener Faltungs- oder Dockingalgorithmus |

Bereits richtig sind die **260 Aminosäuren der CA2-Referenz** und **alle 64
Codonzuordnungen**. Die Referenz wurde mit [UniProt P00918](https://rest.uniprot.org/uniprotkb/P00918.fasta)
verglichen. Ein ausdrücklich angegebener Ausgangsrest wird bei der Mutation
bereits geprüft. Die Kamerakopplung räumt frühere Timer auf. mmCIF-Dateiimport
ist vorhanden. Der geprüfte Code lädt Sequenzen nicht automatisch zu einem
externen Vorhersagedienst hoch.

## 4. Warum die Oberfläche für Lernende schwierig ist

### Zu viele gleichrangige Entscheidungen

Der aktuelle Stand bietet **30 Schaltflächen, sieben Auswahllisten, vier
Textflächen und neun weitere Eingabefelder**. Der Modus „SEK1 – reduziert“
blendet keine dieser Funktionen aus: Der Wechsel zu SEK2 ändert lediglich
drei Erklärungstexte. Die behauptete Reduktion ist daher bisher keine
tatsächliche Vereinfachung der Arbeit.

Die lange Folge DNA → Protein → FASTA → ColabFold → Mutation → Vergleich →
Docking vermittelt, dass alle technischen Zwischenschritte nötig seien.
Für eine Unterrichtsfrage wie „Welche Bedeutung hat diese Aminosäure im
aktiven Zentrum?“ ist das unnötig aufwendig.

### Ergebnis und Rückmeldung stehen nicht bei der Aktion

Die großen Strukturfenster folgen erst nach den Sequenz-, FASTA- und
Mutationsblöcken. Im geprüften Desktopfenster beginnt der linke Viewer bei
etwa 1.600 Dokumentpixeln. Der gemeinsame Statusbereich liegt ebenfalls
weit unter den Eingaben. „DNA übersetzt“ war nach dem Klick nicht im
sichtbaren Bereich. Unmögliche Aktionen sind meist zunächst anklickbar
und werden erst danach mit einem Dialog abgefangen.

### Begriffe und Datenkontext sind unklar

WT, Mut, Preset, Custom, Pocket, Highlight und Sync sind nebeneinander
sichtbar. Die Hauptbedienung sollte stattdessen mit „Ausgangsprotein“,
„verändertes Protein“, „Aminosäureposition“, „Bindungsumgebung“ und
„Ansichten koppeln“ arbeiten. Die Fachbegriffe bleiben über kurze Hilfen
zugänglich. FASTA und PDB müssen beim ersten Gebrauch erklärt werden.

Jeder Viewer benötigt eine kleine Datenkarte: Variante, Quelle, Kette,
Strukturtyp und Zuordnung zur Sequenz. Beim Wechsel zum experimentellen
CA2-Komplex muss sich der Arbeitskontext sichtbar ändern; derzeit ersetzt
dieser Vorgang das linke Vergleichsmodell.

### Zugänglichkeit

24 Beschriftungen sind im HTML nicht mit ihren Eingabefeldern verknüpft.
Statusmeldungen besitzen keine Ankündigung für assistive Technik. Die
verschachtelten zwei- und dreispaltigen Reihen werden bei kleinen Fenstern
nicht durchgängig aufgelöst. Das begründet konkrete Prüfaufgaben; eine
vollständige mobile Sichtprüfung wird damit nicht vorweggenommen.

## 5. Fachliche und technische Korrekturen nach Priorität

### A. Eingaben und Datenidentität: erster Entwicklungsschritt

**DNA-Übersetzung:** Ungültige Zeichen werden still entfernt, hinter Stopcodons
wird weiterübersetzt, Restbasen werden ignoriert. So wird `ATG NAA GCT`
zu `MK`, `ATG TAA GCT` zu `M*A` und `ATGG` zu `M` ohne Resthinweis.
RNA im DNA-Feld wird ebenfalls still verfälscht. Die Codontabelle ist richtig;
fehlerhaft ist die Verarbeitung der Eingabe.

**DNA-Demo:** Der Codekommentar beschreibt sie als Proteinanfang, tatsächlich
ergibt die 88-Basen-Demo `MSHHHWWLWQTQWS*TLA*RLSHRQG*AS`: erste Abweichung
von CA2 an Position 5, drei Stopcodons und eine Restbase. Die Oberfläche
bezeichnet die DNA bereits als didaktisches Beispiel. Benötigt werden ein
überprüftes kurzes Beispiel mit sichtbarem Sollpeptid und eine getrennte,
bewusst gewählte vollständige CA2-Referenz.

**FASTA und Mutation:** Zwei FASTA-Einträge werden zu einer Sequenz verbunden.
Ungültige Aminosäurezeichen werden beim Export gelöscht. Eine Mutation
`MSHH`, Position 2, S→Z erzeugt dadurch `MHH`: Die angebliche Punktmutation
verkürzt das Protein. Nicht ganzzahlige Positionen werden ebenfalls angenommen.
Erforderlich sind ein einzelner FASTA-Datensatz, explizite Zeichenprüfung,
ganzzahlige Positionen, ein gültiger Zielrest und eine Längen-/Differenzprüfung.
Für den ersten Unterrichtsmodus genügen die 20 kanonischen Aminosäuren;
andere Zeichen müssen erklärt abgewiesen werden.

**Veraltete Ergebnisse:** Nach Änderung der Ausgangssequenz bleiben alte
Mutanten und beide Modelle verwendbar. Ein fehlgeschlagener neuer
Mutationsversuch lässt die alte Mutante weiter kopieren. „WT ↔ Mut tauschen“
vertauscht nur FASTA-Texte. Defaults setzen nicht den ganzen Arbeitsstand
zurück. Neue Ausgangsdaten müssen abhängige Ergebnisse und Zuordnungen
entwerten; importierte Strukturen dürfen erst nach Prüfung als passend gelten.

**Speicher:** Der Reset ruft `localStorage.clear()` auf. Damit werden auch
Schlüssel anderer Anwendungen derselben Webadresse gelöscht. Der isolierte
Test mit einem fremden Schlüssel bestätigt dies. Eigener Namensraum,
gezielter Reset und ein Ersatzbetrieb bei gesperrtem Speicher sind erforderlich.
Der Livebrowser-Speicher wurde für diesen Test nicht gelöscht.

**Import:** Ein Text ohne Strukturatome erhält derzeit eine Erfolgsmeldung.
Eine ältere, langsamere Ladeanfrage kann ein neueres Ergebnis überschreiben.
Vor der Übernahme müssen Inhalt und aktuelle Ladeanfrage geprüft werden.

### B. CA2-Komplex: separates begrenztes Korrekturpaket

[3HS4](https://www.rcsb.org/structure/3HS4) ist eine experimentelle
Röntgenstruktur von CA2 mit Acetazolamid (AZM), keine Dockingvorhersage.
Sie enthält einen AZM-Liganden im aktiven Zentrum und zwei weitere an der
Oberfläche. Die App wählt für mehrere Funktionen alle AZM-Instanzen zusammen.

Die eigene Auswertung der Originalkoordinaten ergibt für **AZM A701 N1 –
Zn A301 einen Abstand von 1,940 Å**. Die jeweils nächsten Atome der beiden
anderen AZM-Instanzen liegen mehr als 16 Å vom Zn entfernt. Pocket, Kontakte
und Zoom müssen dieselbe verifizierte aktive Instanz verwenden. Der bisherige
Zoom auf den ersten AZM trifft in dieser konkreten Datei bereits A701; seine
Richtigkeit sollte aber nicht von der Dateireihenfolge abhängen.

Im verwendeten Parsermodell lautet das Elementsymbol `Zn`; der Selektor
`elem:'ZN'` findet kein Atom. Zudem ersetzt ein späterer allgemeiner Stil
die zuvor gesetzten speziellen AZM-/Zn-Darstellungen. Beide Fehler wurden
am tatsächlichen `GLModel` nachgewiesen.

Die als „H-Brücken“ bezeichneten Linien beruhen ausschließlich auf O/N-Abständen
bis 3,5 Å. Das weist keine Wasserstoffbrücke nach. Eine kleine korrekte Revision
kann sie als **geometrische O/N-Kontakte** beschriften und die Zn-Koordination
gesondert erklären; dafür ist kein neuer umfassender Bindungsalgorithmus nötig.

### C. Sequenzposition, Mutation und Strukturvergleich

**Nummerierung:** Schon in 3HS4 stimmen Sequenzposition und PDB-Autorennummer
nicht überall überein. UniProt-Lys126 steht als PDB-Lys127, UniProt-Tyr127
als PDB-Tyr128 in Kette A. Die App verwendet nur `resi` und ignoriert Kette,
Insertionscode und Zuordnung. Für den kuratierten Datensatz ist ein überprüftes
Mapping nötig; ein pauschaler Offset ist keine allgemeine Lösung.

**Overlay:** Zwei rohe Koordinatensätze werden gemeinsam angezeigt, aber nicht
geometrisch ausgerichtet. Gekoppelte Kameras leisten ebenfalls keinen Fit.
Der Kontrollfall zweier identischer, nur verschobener und gedrehter Strukturen
bestätigt dies. Bis zum echten Fit muss die Beschriftung diesen Zustand
ausdrücklich erklären. Ein späterer Cα-Fit benötigt überprüfte Zuordnungen,
eine RMSD-Angabe und die Zahl der verglichenen Atome.

**Mutationsgeschichte:** Das H64P-Beispiel kündigt einen sichtbaren
Prolin-/Helixknick an. His64 liegt in der verwendeten 3HS4 nicht in einem
annotierten Helixsegment; diese konkrete Erwartung ist unbegründet.
Die experimentell untersuchte Rolle von His64 ist der Protonentransfer.
[H64A/1G0F](https://www.rcsb.org/structure/1G0F) ist deshalb ein möglicher
späterer Literatur- und Datenkandidat. [H94N/2H4N](https://www.rcsb.org/structure/2H4N)
bietet experimentelle Daten zur veränderten Zn-Koordination; ein vollständiger
Funktionsverlust darf daraus nicht pauschal abgeleitet werden.
Diese Einträge sind noch kein fertig geprüftes Vergleichspaar mit 3HS4:
Sequenz, Liganden, Bedingungen und Nummerierung müssen abgeglichen werden.

**Färbung und Herkunft:** Zwei angebotene Farbschemanamen funktionieren im
aktuell geladenen 3Dmol-Build nicht. Zusätzlich fehlen Quelle, Modelltyp und
eine verständliche Legende. Experimenteller B-Faktor und ein von einer
Vorhersage stammender pLDDT-Wert müssen getrennt behandelt werden. Der aktuelle
Code setzt sie nicht ausdrücklich gleich; eine automatische Interpretation
beliebiger Zahlen im B-Faktor-Feld wäre jedoch keine verlässliche Erweiterung.

### D. Weitere begrenzte Bedienkorrekturen

Kontaktanzeige AUS entfernt gesetzte Stile nicht vollständig. „Linien löschen“
setzt den zugehörigen Schalterzustand nicht zurück. Allgemeine Stiländerungen
können die farbliche Unterscheidung im Overlay aufheben. Änderungen an
Pocket-Reglern wirken auch auf andere linke Modelle. Diese Funktionen brauchen
einen gemeinsamen, eindeutig aktualisierten Ansichtszustand.

Die 3Dmol-Abhängigkeit wird ohne feste Versionsnummer geladen. Der geprüfte
Build ist in den Nachweisen mit Hash dokumentiert. Für eine abnehmbare
Revision sollte die verwendete Version festgehalten werden.

## 6. Vorschlag für die Oberfläche

| Arbeitsbereich | Leitfrage für Lernende | Primär sichtbar | Aufklappbare Vertiefung |
|---|---|---|---|
| **Sequenz & Mutation** | Was ändere ich am Protein? | Quelle, Ausgangssequenz, eine gezielte Änderung, Unterschied und Ergebnisstatus | DNA, FASTA-Details, eigene Sequenzen |
| **Strukturvergleich** | Wo liegt die Änderung, was lässt sich vergleichen? | Zwei Modelle mit Datenkarten, Gesamtansicht, Position, gekoppelte Ansichten | Import, Kette, Stile, später geprüfter Fit und dessen Kennzahlen |
| **Struktur & Funktion** | Welche Rolle spielt diese Stelle? | Geprüfter CA2-Komplex, aktive Bindungsstelle, Zn und Ligand | Weitere Kontakte, Quelldaten, externe Werkzeuge |

Nach einer Sequenzmutation muss beispielsweise stehen:
**„Mutantensequenz bereit. Eine zugehörige Struktur ist noch nicht geladen.“**
Der Text verhindert die verbreitete Fehlvorstellung, eine geänderte Sequenz
habe bereits eine neue Faltung erzeugt.

Die Arbeitsweise sollte tatsächlich umschaltbar sein:

- **Geführt:** bewusst gewähltes Beispiel, kurze Forschungsfrage, Hypothese,
  Beobachtung, begründete Deutung und Modellgrenze. Vorbereitete geprüfte
  Daten machen den Ablauf im Unterricht unabhängig von einem eigenen
  Vorhersagelauf.
- **Freie Arbeit / Vertiefung:** dieselben Daten und Viewer mit eigenen
  Imports, freien Mutationen und externen Werkzeugen. Herkunft und
  Prüfhinweise bleiben sichtbar.

Die bisherige Unterscheidung SEK1/SEK2 durch drei Zusatztexte sollte durch
eine wirksame Lernführung ergänzt oder ersetzt werden. Eine Entscheidung
darüber erfolgt bei der Autorenbesprechung. Für den späteren Einstieg über
[GEN-PROTEINWERKSTATT](https://github.com/ekerzendorfer/GEN-PROTEINWERKSTATT)
werden Quelle und Sequenzidentität benötigt; Hubarchitektur und Forschungswege
bleiben ein gesonderter abgestimmter Schritt.

## 7. Kleine Versionsschritte zur Besprechung

| Paket | Enger Umfang | Abnahmeschwerpunkt |
|---|---|---|
| **V0.1b.1** | Sichere DNA/FASTA/Mutation, korrekte Demo, sofortige Kennzeichnung veralteter Ergebnisse, eigener Speicherbereich; nahe Rückmeldungen und klare Bezeichnungen | Kein stilles Verändern, keine alten Ergebnisse als neue, verständlicher Sequenzstatus |
| **V0.1b.2** | Konsistente Datenzuordnung, Defaults und Tauschfunktion; geprüfte Strukturimporte und Schutz vor veralteten Ladeantworten | Sequenz, Variante und Struktur passen nachvollziehbar zusammen |
| **V0.1b.3** | Begrenzter CA2-Fix: aktive AZM-Instanz, Zn, Stile, dokumentiertes 3HS4-Mapping, Kontakte und Schalter | Richtige Atome/Positionen, fachlich korrekte Anzeige und Beschriftung |
| **V0.2a** | Vorhandene Bausteine in drei Arbeitsbereiche ordnen; ein geführter Weg zur Untersuchung des geprüften CA2-Komplexes | Schüler:innen können eine konkrete Strukturfrage mit wenigen Schritten bearbeiten |
| **V0.2b** | Kuratiertes Ausgangs-/Mutantenpaar, allgemeineres Mapping und echter Fit; Herkunft und verfügbare Qualitätsangaben | Belastbarer Strukturvergleich mit dokumentierten Grenzen |

Jedes Paket kann bei der Umsetzung nochmals in kleine Commits geteilt werden.
Vor der ersten Appänderung wird der bisherige Stand unverändert archiviert.
Jeder Kandidat erhält einen Versionslink, dokumentierte Prüfungen und
Autorenabnahme vor der Übernahme auf `main`. Die frühe Oberflächenrevision
V0.2a kann bereits mit der Komplexuntersuchung arbeiten; sie muss nicht auf
einen vollständigen Mutantenvergleich warten.

## 8. Kompakte Abnahmetests für die späteren Revisionen

**Vorgeschlagen, noch nicht als neue Version ausgeführt oder bestanden.**

1. **Identität:** CA2-Referenz, synthetisches Fragment und eigener Import
   tragen unterscheidbare Herkunft. Fremde Sequenzen heißen nicht automatisch
   CA2. Eine Mutantensequenz behauptet keine vorhandene Mutantenstruktur.
2. **Eingaben:** `ATG NAA GCT` meldet N; Stop und Restbasen werden ausgewiesen.
   Zwei FASTA-Records sowie ungültige Aminosäuren werden ausdrücklich abgewiesen.
3. **Mutation:** Eine gültige Änderung betrifft genau einen Rest bei gleicher
   Länge. Dezimalposition, falscher Ausgangsrest und unzulässiges Ziel werden
   abgewiesen. Ein Fehler kann keine alte Mutante als neues Ergebnis freigeben.
4. **Arbeitszustand und Import:** Sequenzwechsel entwertet abhängige Daten;
   Defaults sind konsistent. Reset erhält fremde Speicherschlüssel. Eine
   langsamere ältere Ladeanfrage überschreibt die neue nicht. Null Atome
   ergeben keine Erfolgsmeldung; gesperrter Speicher verhindert die Arbeit nicht.
5. **CA2-Komplex:** Pocket, Zoom und Kontakte verwenden AZM A701 und Zn A301.
   UniProt 126/127 markieren die richtigen Reste. Kontakt- und Linienzustände
   stimmen mit den Schaltern überein; ein anderer Datensatz wird nicht als CA2
   behandelt.
6. **Fit, erst V0.2b:** Eine identische, starr gedrehte/verschobene Struktur
   erreicht nach geprüftem Cα-Fit RMSD <0,01 Å bei ausreichender Dateipräzision.
   Zuordnung und Atomzahl sind sichtbar. Ungeeignete Zuordnungen werden abgewiesen.
7. **Aussagegrenzen:** Experiment und Vorhersage sind unterscheidbar. B-Faktor
   und verifiziertes pLDDT erhalten eigene Bezeichnung/Legende; fehlende
   Qualitätsdaten werden als fehlend gezeigt. Ein Modellbild beweist keine Funktion.
8. **Bedienung:** Ein vorbereitetes Beispiel ist bei 1024×768 und 390 px
   Fensterbreite bearbeitbar; Rückmeldungen stehen an der Aktion, Felder sind
   beschriftet und per Tastatur erreichbar. PNG entspricht dem gewählten
   Kontext. Ohne WebGL erscheint eine verständliche Meldung und die
   Sequenzarbeit bleibt erreichbar.

## 9. Detailnachweise und Quellen

- [Technische Befunde mit Fundstellen und Gegenbeispielen](audit-2026-11-30/TECHNIK.md)
- [Fachprüfung einschließlich Nummerierung und Abständen](audit-2026-11-30/FACHPRUEFUNG.md)
- [Bedienung und didaktische Analyse](audit-2026-11-30/BEDIENUNG.md)
- [Maschinenlesbare Ergebnisse der isolierten Prüfung](audit-2026-11-30/technical-results.json)
- [Hinweise zum Prüfprogramm und seinen Grenzen](audit-2026-11-30/README.md)
- [Unveränderter geprüfter Appcode](https://github.com/ekerzendorfer/PROTEINLABOR/blob/f537b61d36a2bd75c004eeb92294e23b27c2e694/index.html)

Primärquellen: [UniProt P00918](https://www.uniprot.org/uniprotkb/P00918/entry),
[RCSB 3HS4](https://www.rcsb.org/structure/3HS4),
[Originalkoordinaten 3HS4](https://files.rcsb.org/download/3HS4.pdb),
[Sippel et al. 2009](https://doi.org/10.1107/S1744309109036665),
[Duda et al. 2001](https://doi.org/10.1021/bi002295z),
[Lesburg et al. 1997](https://doi.org/10.1021/bi971296x),
[IUPAC: Wasserstoffbrücken](https://doi.org/10.1351/PAC-REC-10-01-02),
[IUCr: B-Parameter](https://www.iucr.org/__data/iucr/cifdic_html/1/cif_core.dic/Iatom_site_B_iso_or_equiv.html),
[EMBL-EBI: pLDDT](https://www.ebi.ac.uk/training/online/courses/alphafold/inputs-and-outputs/evaluating-alphafolds-predicted-structures-using-confidence-scores/plddt-understanding-local-confidence/),
[3Dmol-Dokumentation](https://3dmol.csb.pitt.edu/doc/).

Die erste Umsetzungsempfehlung ist **V0.1b.1**. Sie verbindet verlässliche
Daten mit ersten unmittelbar spürbaren Bedienverbesserungen. Der Umfang
bleibt eine Revision der vorhandenen Anwendung.

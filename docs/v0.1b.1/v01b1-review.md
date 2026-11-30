# PROTEINLABOR V0.1b.1 – unabhängiger technischer Kandidatenreview

Stand: 30.11.2026. Kandidat: `PROTEINLABOR/versions/v0.1b.1/index.html`.

App-SHA-256 des ursprünglichen Zustandslaufs: `d45a6e8bb393e17d6fb5998ff96820b067e62f3056795071b6c02d960d71bf7b`.

Keine App- oder Repositorydatei wurde durch diesen Review verändert. Die Implementierung bleibt ausschließlich bei Root. Allgemeines Importmapping, CA2-Selektoren/Stile und Fit sind ausdrücklich nicht Gegenstand einer neuen Reparaturforderung in diesem Review.

## Ergebnis nach gezielter Korrektur und Nachprüfung

**17/17 Gruppen bestanden. Keine offenen Befunde im vereinbarten technischen Prüfumfang.**

Nachgeprüfter App-SHA-256: `52e657d9c2bb453bbebb7c99c05f3ec3460ef718c4de7081c21255b9b7d2f3a2`.

Dies sind dieselben 13 Zustands-/Speicher-/Async-Gruppen aus dem Erstlauf und genau die vier damals gemeldeten Gegenbeispiele R1–R4. Alle vier sind im nachgeprüften Kandidaten korrigiert: rechter Modellwechsel entfernt das alte Overlay, erfolgreiche 3D-Wiederherstellung entfernt den veralteten Warnhinweis, Kopiertickets verhindern die Rückmeldung überholter Kopieraufträge und Modellinvalidierung entfernt den früheren allgemeinen Lade-Erfolgstext.

Ergebnisdatei der Nachprüfung: `v01b1-review-retest-results.json`. Die frühere Datei `v01b1-review-results.json` bleibt als Nachweis der ursprünglichen Befunde erhalten. Reproduktion und Pfadargumente sind in `v01b1-review-README.md` dokumentiert. Keine zusätzliche optionale Testausweitung vorgenommen.

Im Erstlauf wurden ergänzend zwei WebGL-Fehlerfälle geprüft (Fehler beim ersten beziehungsweise zweiten Vieweraufbau); Sequenz, Mutation und Kopieren blieben nutzbar. Die separate fachliche Parallelprüfung meldete 236/236 Assertions zu Codons, Übersetzung, Demo, FASTA, Mutation und Unicode. Diese Zahl stammt vom wissenschaftlichen Agenten und wird nicht nochmals als eigener technischer Lauf gezählt.

## Erstbefunde – nachfolgend dokumentiert, inzwischen behoben

Alle vier nachstehenden Befunde beziehen sich auf den oben angegebenen Erstlauf-Hash. Die Fundstellen und Reproduktionen dienen der Nachvollziehbarkeit; der aktuelle Nachprüflauf besteht die jeweiligen Erwartungen.

### R1 – Ein neuer rechter Modellimport lässt im linken Overlay die alte Mutante stehen

**Priorität:** P1, veralteter sichtbarer Vergleichszustand.

**Fundstelle:** rechter Ladehandler um Zeilen 1064–1096, insbesondere `mutRaw = loaded.text` und anschließendes `applyStyleBoth`; Overlayhandler 1099–1127. `overlayActive` wird beim erfolgreichen WT-/Komplexladen zurückgesetzt, beim erfolgreichen rechten Modellwechsel jedoch nicht.

**Reproduktion mit tatsächlichem Appskript und echten GLModel-Instanzen:**

1. WT und Mutantenstruktur A laden.
2. „Rohstrukturen gemeinsam anzeigen“ wählen. Links enthält WT + A; rechts A.
3. Rechts eine neue Struktur B laden.
4. Rechts steht B, links weiterhin WT + A. `overlayActive` bleibt true. Die linke Beschriftung behauptet unverändert: „rechts geladenes Modell rot“.

Im isolierten Kontrollfall hatte das erste CA-Atom des alten roten Modells x=100, dasjenige des neu rechts geladenen Modells x=0. Nach dem neuen Import blieben diese unterschiedlichen Werte in den beiden Ansichten erhalten.

**Nutzerfolge:** Ein altes Modell kann weiterhin als gemeinsamer Vergleich mit der aktuell rechten Struktur interpretiert werden. Dieser Fehler hängt nicht von einem Sequenzmapping oder einem Strukturfit ab.

**Kleinster Fix:** Nach einem erfolgreich akzeptierten rechten Modellwechsel ein vorhandenes Overlay verlassen, den linken Viewer aus `wtRaw`/`wtFmt` als einzelne Ausgangsstruktur aufbauen und Beschriftung/Flag aktualisieren; alternativ die gemeinsame Anzeige ausdrücklich neu aufbauen. Bei gescheitertem oder überholtem Import darf der aktuelle Zustand nicht durch dessen Rücklauf verändert werden.

### R2 – 3D-Fehlermeldung bleibt nach erfolgreicher Wiederherstellung stehen

**Priorität:** P2, widersprüchliche Verfügbarkeitsmeldung.

**Fundstelle:** `ensureViewers`, 556–569; erfolgreiche Ladepfade aktualisieren `modelStatusWT`/`modelStatusMut`, aber nicht `viewerNotice`.

**Reproduktion:** Zunächst `$3Dmol` nicht verfügbar und WT-Laden auslösen. Der Hinweis meldet „3D ist derzeit nicht verfügbar“. Danach Bibliothek bereitstellen und dieselbe Handlung erfolgreich ausführen. Ein Modell und Rawdaten sind vorhanden, der Warnhinweis bleibt unverändert.

**Kleinster Fix:** Nach erfolgreichem Vieweraufbau bzw. erfolgreichem Laden den temporären Verfügbarkeitshinweis durch den normalen Hinweis zur ungeprüften Struktur-/Sequenzzuordnung ersetzen. Eine Bibliotheksstörung darf nicht dauerhaft als aktueller Zustand erscheinen.

### R3 – Ältere Kopieraktion überschreibt die Rückmeldung einer neueren Aktion derselben Seite

**Priorität:** P2, falscher Formatfallback und veraltete Rückmeldung.

**Fundstelle:** `copyResult`, 867–895. Die vorhandene Prüfung von `baseRevision`/`mutantRevision` schützt Sequenzänderungen, unterscheidet aber nicht zwei Kopieraufträge bei unveränderter Sequenz.

**Reproduktion mit kontrollierten Clipboard-Promises:**

1. „Ausgangs-FASTA kopieren“ starten und noch nicht abschließen.
2. „Nur Sequenz kopieren“ starten; diesen jüngeren Auftrag erfolgreich abschließen.
3. Erst danach den älteren FASTA-Auftrag scheitern lassen.
4. Der bereits richtige Status „Nur die aktuelle Sequenz wurde kopiert“ wird durch den Fehlerstatus der älteren Aktion ersetzt. Ein FASTA-Fallback mit `>`-Header erscheint, obwohl die letzte Handlung nur die Sequenz betraf.

**Kleinster Fix:** Zusätzlich ein Kopierticket je Seite beziehungsweise einen eindeutigen laufenden Kopierauftrag verwalten. Nur der jüngste noch aktuelle Auftrag darf Status/Fallback aktualisieren. Die vorhandenen Sequenz-/Mutationsrevisionen bleiben erforderlich.

### R4 – Nach korrekter Modellinvalidierung bleibt ein alter allgemeiner Lade-Erfolgstext sichtbar

**Priorität:** P3, widersprüchlicher Statustext; Daten selbst werden korrekt gelöscht.

**Fundstelle:** `clearStructures`, 671–687, und `invalidateBase`. Modellstatusfelder werden zurückgesetzt, das allgemeine Element `status` bleibt unberührt.

**Reproduktion:** WT laden, danach Protein bearbeiten. `wtRaw` ist null, Viewer/Exporte sind korrekt entwertet und `modelStatusWT` sagt „noch nicht geladen“. Das direkt daneben stehende allgemeine Statusfeld sagt weiter „Ausgangsstruktur geladen“.

**Kleinster Fix:** Beim Entwerten geladener Strukturen den allgemeinen 3D-Status ebenfalls aktualisieren oder leeren. Kein zusätzliches Zustandsmodell erforderlich.

## Bestandene technische Gruppen

1. **Boot ohne 3Dmol:** Kein Viewer wird erzeugt; CA2-Sequenz, Mutation und Kopieren funktionieren. Generische Fremdschlüssel werden nicht übernommen.
2. **Sofortige Inputinvalidierung:** DNA, Protein und FASTA entwerten bei `input` Basis-/Mutantendatensatz, Rawdaten, Viewer, Overlay und Exporte; der bearbeitete Eingang bleibt erhalten.
3. **Mutationsinvalidierung:** Position, Ausgangsrest, Zielrest und Preset entwerten die Mutante unmittelbar. Ein unveränderter WT ohne Overlay bleibt getrennt erhalten.
4. **Overlay bei Mutationsänderung:** Beide darin betroffenen Ansichten werden geleert; kein altes Mutantenbild bleibt nach einer Sequenzmutation sichtbar.
5. **Verspätete Dateiimporte:** Antwort nach Eingabeänderung, Reset oder Defaults wird für WT und Mut verworfen; sechs Kombinationen geprüft.
6. **Neueste Ladeanfrage:** Beim umgekehrten Abschluss zweier Dateiimporte bleibt die jüngere Anfrage erhalten. Auch überholte PDB-Antworten und Fehler überschreiben keine neue Eingabe.
7. **Copy nach Revision:** Späte Clipboard-Erfolge/-Fehler nach Basis- oder Mutationsänderung restaurieren weder alte Rückmeldungen noch alte Fallbacktexte.
8. **Aktueller Clipboardfallback:** Bei echter Ablehnung steht nur die validierte aktuelle Ausgabe bereit; Eingabeänderung entfernt sie sofort.
9. **Speicherfehler:** Fehler beim Zugriff auf die `localStorage`-Eigenschaft, beim Lesen und beim Schreiben lassen einen arbeitsfähigen In-Memory-Zustand zurück; Mutation und Kopieren bleiben möglich.
10. **Gezielter Reset:** Sieben generische/fremde Sentinel-Schlüssel bleiben bitgleich erhalten. Nur der eigene Zustand wird neu begonnen.
11. **Gültige Wiederherstellung:** Referenz-, DNA-, Protein- und FASTA-Herkunft werden revalidiert; weder Mutantenmodelle noch eine alte Mutantensequenz werden aus Speicher reaktiviert.
12. **Beschädigter Speicher:** Falsches JSON/Schema, widersprüchliche Sequenz/FASTA und veränderte Basismetadaten führen nicht zu gültigen falschen Exporten.
13. **Eindeutige Eingabequelle:** Ungültiges FASTA fällt nicht auf alten Proteintext zurück. Verbliebene Custom-Werte überschreiben ein bewusst gewähltes CA2-Preset nicht.

Zusätzlich: Geworfene WebGL-/Viewerfehler beim ersten und zweiten Vieweraufbau werden kontrolliert abgefangen. Danach bleiben CA2, H64P-Erzeugung und Kopieren der 260-AS-Mutante funktionsfähig.

## Prüfartefakte und Methode

- `v01b1-review-harness.cjs`: liest den tatsächlichen Kandidaten; isolierte DOM-/Storage-/Clipboard-/Timer-/Netzobjekte, echte lokal gesicherte 3Dmol-GLModel-Klasse.
- `v01b1-review-check.cjs`: konkrete Zustands- und Gegenbeispielabläufe.
- `v01b1-review-results.json`: vollständiger Gruppenlauf plus beobachtete vier Restzustände und Apphash.
- Wissenschaftliche Referenz/Prüfung: `v01b1-science.md`, `v01b1-candidate-check.cjs`, `v01b1-candidate-check.json`.

Der Lauf prüft Appzustände, Molekülmodellinhalt und Rückmeldungen, nicht das tatsächliche WebGL-Bild, native Clipboardberechtigungen oder die Bildschirmposition einer Meldung. Die ergänzende Browserabnahme erfolgt separat bei Root/Testagent.

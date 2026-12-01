# PROTEINLABOR – Sequenz, Mutation und Struktur

Browseranwendung für den Chemie- und Biologieunterricht. Vorhandene Werkzeuge
werden in kleinen, fachlich geprüften und vom Autor abgenommenen Schritten
weiterentwickelt.

## Separate Prüffassung: V0.1b.4 – Proteinfarben

Der kleine Folgeschritt ergänzt in Station 5 den Regler **Proteinfarben
zurücknehmen**. Er hellt alle sichtbaren Proteinanteile einschließlich
Markierungen gleichmäßig auf; AZM A701, Zn A301 und Abstandslinien behalten
ihre Farben. **0 %** entspricht der abgenommenen Darstellung. Der Bereich
reicht bis 80 %; ein eigener Knopf stellt die Originalfarben wieder her.
Blickrichtung und Zoom bleiben beim Schieben erhalten.

Es handelt sich um Farbaufhellung bei weiter deckendem Protein. Räumlich
verdeckte Atome werden dadurch nicht freigelegt; dafür lässt sich die Ansicht
drehen. Ein kleiner Hinweis im exportierten Bild nennt eine aktive Aufhellung.

- **[V0.1b.4 am festen Prüfcommit öffnen](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/1ce76832064a797b50e46678122055e9067163ba/versions/v0.1b.4/index.html)**
- [Drei kurze Abnahmegruppen direkt im Browser](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/review/proteinlabor-v0.1b.4/docs/downloads/V0.1b.4_ABNAHME.html)
- [Abnahmeanleitung](docs/V0.1b.4_ABNAHME.md) und [technisches Prüfprotokoll](docs/V0.1b.4_PRUEFUNG.md)
- [Reproduzierbare gezielte Prüfungen](tests/v0.1b.4/README.md)

**Autorenabnahme für V0.1b.4 offen.** Der öffentliche Standardlink und `main`
bleiben beim freigegebenen Stand V0.1b.3. Für die spätere Übernahme ist eine
neue Autorenfreigabe erforderlich.

## Aktueller freigegebener Stand: V0.1b.3 einschließlich Korrektur 1

**Autorenfreigabe am 01.12.2026: „Korrektur 1: 1–5 bestanden, V0.1b.3 freigegeben.“**
Die fünf gezielten Nachprüfgruppen einschließlich realer Moleküldarstellung
und PNG-Export sind abgeschlossen. Die Startdatei übernimmt diesen abgenommenen
Code; gegenüber der eingefrorenen C1-Abnahmefassung ändern sich nur Seitentitel
und Versionskennzeichnung.

- **[PROTEINLABOR V0.1b.3 öffnen](https://ekerzendorfer.github.io/PROTEINLABOR/)**
- [Abgeschlossene Autorenabnahme direkt im Browser](https://ekerzendorfer.github.io/PROTEINLABOR/docs/downloads/V0.1b.3_KORREKTUR1_ABNAHME.html) – fünf kurze Gruppen,
  als Anleitung für einen erneuten Durchlauf erhalten.
- [Abnahmearchiv im Repository](docs/V0.1b.3_KORREKTUR1_ABNAHME.md)
- [Korrekturprotokoll und Prüfgrenzen](docs/V0.1b.3_KORREKTUR1_PRUEFUNG.md)
- [Übergabe für den Artikelchat – zur Weitergabe durch den Autor](docs/ARTIKELCHAT_UEBERGABE_V0.1b.3.md)
- [Fachnachweis: AZM A701, Zn A301 und P00918↔3HS4](docs/v0.1b.3/SCIENCE.md)
- [Unveränderte C1-Abnahmefassung am festen Codecommit](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/b6a600ebf3b8f2263dd2c27bd485adbe1c34656d/versions/v0.1b.3-c1/index.html)

Die eingefrorene C1-Datei behält ihre damalige Kennzeichnung
„Prüffassung – Autorenabnahme offen“. Sie dokumentiert unverändert den vom Autor
getesteten Code; die Freigabe ist hier und im Prüfprotokoll vermerkt.

## Was V0.1b.3 ergänzt

- **Eindeutiger experimenteller Referenzkontext:** In Station 5 gehören
  Proteinkette A, aktives Acetazolamid **AZM A701** und **Zn A301** aus 3HS4
  zusammen. Gesamtansicht, Bindungstasche, Kontakte und Zoom verwenden dieselbe
  Auswahl; AZM A702 und A703 werden nicht als zusätzliche Taschen einbezogen.
- **Wirksame Protein-Darstellung:** Cartoon, Cartoon + Stick und Ball&Stick
  wirken auf die gesamte Kette oder die gewählte Tasche. Kontaktmarkierungen
  erhalten den gewählten Grundstil; ein Stilwechsel erhält Blickrichtung und Zoom.
- **Unterscheidbare Farben und Linien:** Zink und seine vier dokumentierten
  Koordinationsverbindungen sind violett; neun geometrische O/N-Atompaare
  erscheinen petrolfarben und gestrichelt. Die O/N-Nähe ist kein Nachweis
  von Wasserstoffbrücken.
- **Nachvollziehbares Positionsmapping:** Die kuratierte Zuordnung nennt sowohl
  die Position in P00918 als auch die 3HS4-Restkennung. Die vollständige
  CA2-Referenz hat 260 Aminosäuren; 257 Reste sind in 3HS4 modelliert.
  Positionen 1–3 haben keine Koordinaten. Markierte Referenzreste sind orange.
- **Steuerung bei der Ansicht:** In Station 5 stehen Molekülansicht und
  Bedienelemente bei breiten Fenstern nebeneinander, bei schmalen untereinander.
  ProteinsPlus und RCSB bleiben optionale Links; Rowan ist entfernt.

Bei der ursprünglichen V0.1b.3-Prüfung bestanden die Gruppen 1, 3, 4, 5, 6, 7
und 8. Gruppe 2 zeigte damals einen wirkungslosen Protein-Stilwechsel.
Korrektur 1 behob dessen Zustands- und Überlagerungsursachen; die anschließende
Autorenprüfung bestätigte alle fünf Nachprüfgruppen. Die
[ursprüngliche Abnahmeanleitung](docs/V0.1b.3_ABNAHME.md) und ihre Nachweise
bleiben als historische Unterlagen erhalten.

## In wenigen Schritten beginnen

1. Beim ersten Start steht die vollständige **CA2-Referenz P00918 mit 260
   Aminosäuren** samt FASTA bereit. **CA2-Beispiel neu beginnen** stellt diesen
   Ausgangszustand jederzeit wieder her.
2. Für eine Übersetzungsübung **DNA-Beispiel einsetzen** und anschließend
   **DNA → Protein übersetzen** wählen. Das synthetische Fragment ergibt
   **MSHHWGYGKHNG**, zwölf Aminosäuren des CA2-Anfangs, und einen künstlichen
   Stop TAA. Es ist kein natürliches Gen und kein vollständiges CA2-Protein.
3. Eine eigene Proteinsequenz mit **Protein prüfen & FASTA erstellen**
   übernehmen oder einen FASTA-Eintrag einfügen und **Eingefügtes FASTA prüfen &
   übernehmen** wählen. Es gelten die 20 kanonischen Aminosäuren.
4. In Station 3 eine Punktmutation wählen und **Mutantensequenz erzeugen**
   klicken. Eigene Mutationen benötigen eine gültige Position und einen
   anderen Zielrest. Der Ausgangsrest wird geprüft, wenn er angegeben ist.
5. In Station 4 PDB-/mmCIF-Dateien oder PDB-IDs getrennt laden. Quellenkarten
   nennen die übernommenen Daten und ihre Sequenzzuordnung. Eine erzeugte
   Mutantensequenz liefert noch keine zugehörige Struktur.
6. **Ausgangsprotein ↔ Vergleichsvariante tauschen** wechselt beide vollständigen
   Datensätze einschließlich FASTA, Herkunft, Strukturquelle und Kettenwahl.
   Die Mutationsrichtung wird umgekehrt; die Kamerakopplung wird ausgeschaltet.
7. Zum gemeinsamen Betrachten **Links steuert rechts** oder **Rechts steuert
   links** wählen. Beide Modelle werden zunächst eingepasst. Danach folgen
   Drehung und relative Vergrößerung; jede Struktur behält ihre eigene Zentrierung.
8. In Station 5 **Komplex laden (3HS4: CA2 + Acetazolamid)** wählen, um die
   experimentelle Referenz zu untersuchen. Gesamtansicht und Bindungstasche,
   Protein-Darstellung, geometrische O/N-Abstände, dokumentierte Zn-Koordination
   und Referenzposition sind dort getrennt bedienbar.

Der direkte [ColabFold-Zugang](https://colab.research.google.com/github/sokrypton/ColabFold/blob/main/AlphaFold2.ipynb)
bleibt eine freiwillige externe Vertiefung. Es erfolgt kein automatischer Upload.

## Erhaltene Funktionen aus V0.1b.2

- **Vollständiger Rollentausch:** Sequenzen und zugehörige Daten bleiben zusammen;
  ein zweiter Tausch stellt die ursprünglichen Rollen wieder her.
- **Geprüfte Strukturimporte:** ungültige oder nicht unterstützte Daten werden
  vor der Übernahme abgewiesen. Eine zuletzt gültige Quelle bleibt erhalten.
- **Eindeutige Kettenwahl:** Ketten und Modelle werden nicht aneinandergehängt.
  Mehrere Modelle werden abgewiesen; bei mehrdeutiger Zuordnung ist eine
  ausdrückliche Kettenwahl erforderlich.
- **Nachvollziehbare Sequenzzuordnung:** Bestätigung nur bei vollständiger
  Gleichheit der modellierten Kettensequenz mit der jeweiligen Eingabesequenz.
  Fehlende Reste werden nicht ergänzt; Teilsequenzen werden nicht automatisch
  ausgerichtet. Herkunft und Modellqualität sind damit nicht bestätigt.
- **Korrigierte Kamerakopplung:** eigenes Modellzentrum, gemeinsame Drehung und
  relativer Zoom; beide Steuerrichtungen und PNG-Export vom Autor geprüft.
- **Konsistenter Arbeitsstand:** geprüfte Wiederherstellung, vollständiger
  CA2-Neustart und Schutz vor veralteten Datei-, Netzwerk- oder Kopierantworten.
- **Eigenständiger Referenzkomplex:** 3HS4 wird ausdrücklich getrennt von einer
  eigenen Eingabesequenz oder Vergleichsvariante geöffnet und beendet.

Die sichere DNA-Übersetzung mit explizitem Standardcode sowie die strikte
Protein-/FASTA- und Punktmutationsprüfung aus V0.1b.1 bleiben erhalten.
Beim Wiederöffnen werden der geprüfte Ausgangspunkt und die Mutationswahl
wiederhergestellt. Die Vergleichssequenz wird neu erzeugt; Strukturdateien
werden nicht dauerhaft gespeichert. Die Revision verwendet ihren eigenen
Speicherbereich und übernimmt keine fremden oder mehrdeutigen Alt-Schlüssel.

## Prüfstand und Autorenabnahme

Der eingefrorene C1-Kandidat hat SHA-256
`9a4b708eeae1d119e48769290e6419dbfe1a9c834b1eac9f830962b7ad574417`.
Die [automatisierte Appprüfung](tests/v0.1b.3-c1/results.json) besteht
**62/62 Gruppen**: 10 Referenz-, Zuordnungs- und Zustandsgruppen,
7 Geometrie-, Farb- und Viewer-Gruppen sowie 45 unveränderte historische
Sequenz-, Import-, Zustands- und Kameragruppen. Die gezielten Prüfungen
erzeugen Geometrie mit dem tatsächlichen gepinnten 3Dmol-3.0.0-Build.
GPU-Rasterung und PNG-Bildqualität sind damit nicht automatisch bestätigt.
Weitere überlappende Diagnosen werden nicht zur Gesamtzahl addiert.
Der [Freigabevergleich](docs/v0.1b.3/release-check.json) bestätigt die Übernahme
des geprüften Codes mit genau zwei Textänderungen (Seitentitel und Versionsbadge)
sowie den unveränderten Erhalt aller fünf Versionsarchive.

**Die reale Autorenprüfung ist ein eigener Nachweis:** Am 01.12.2026 bestätigte
der Autor alle fünf C1-Gruppen, einschließlich sichtbarer Protein-Stile,
Farben und Linien, Referenzmarkierung, geöffnetem PNG sowie erneutem Laden
und schmalem Fenster. Die automatische Prüfung und die ergänzenden
Browserprüfungen mit ihren Grenzen sind im
[Korrekturprotokoll](docs/V0.1b.3_KORREKTUR1_PRUEFUNG.md) dokumentiert.

## Modellgrenzen und nächste Schritte

Eine Sequenzmutation berechnet keine Proteinfaltung. Strukturen werden separat
geladen; bestätigte Sequenzgleichheit belegt keine physikalisch richtige Faltung
oder Vorhersagequalität. Die gemeinsame Rohansicht und Kamerakopplung führen
keinen Strukturfit aus. O/N-Abstandslinien belegen für sich keine Wasserstoffbrücken.
Das H64P-Beispiel verspricht keinen sichtbaren Helixknick oder bestimmten
Funktionseffekt.

Das Positionsmapping gilt für die bekannte Referenz P00918↔3HS4. Es ist kein
allgemeines Sequenzalignment und überträgt eigene Mutationen nicht automatisch
auf eine vorhergesagte Struktur. Der experimentelle Referenzkomplex bleibt
von der eingegebenen Sequenz und der Vergleichsvariante getrennt.

Die Farbaufhellung in der separaten Prüffassung V0.1b.4 gehört noch nicht
zum freigegebenen Hauptstand. Die schülerfreundlichere Oberflächenführung folgt
gesondert in **V0.2a**. Hubname, Architektur und
Forschungswege werden mit dem Autor abgestimmt. Die
[Erstanalyse](docs/PROTEINLABOR_ERSTANALYSE_2026-11-30.md) bleibt die Grundlage
für diese kleinen Entwicklungsschritte.

## Historischer freigegebener Stand: V0.1b.2

V0.1b.2 einschließlich Kamerakorrektur 1 wurde am 01.12.2026 freigegeben:
„Kamerakorrektur und Punkt 9 bestanden, V0.1b.2 freigegeben.“ Die damaligen neun
Abnahmegruppen und 45/45 App-Testgruppen sind dokumentiert; ihre Nachweise
bleiben unverändert erhalten.

- [V0.1b.2 am festen Archivlink öffnen](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/a5372e2bc24037adcc65be8979c6a4f53371bd9d/versions/v0.1b.2/index.html)
- [Abnahmeanleitung im Browser und vollständiges ZIP-Paket](https://ekerzendorfer.github.io/PROTEINLABOR/docs/downloads/V0.1b.2_ABNAHME.html)
- [Prüfprotokoll und Autorenfreigabe](docs/V0.1b.2_PRUEFUNG.md)
- [Damals erstellte Übergabe für den Artikelchat](docs/ARTIKELCHAT_UEBERGABE_V0.1b.2.md)

## Lokal verwenden und frühere Stände

`index.html` und `versions/v0.1b.3-c1/index.html` sind jeweils eigenständige
HTML-Dateien. Im Repository kann ein lokaler HTTP-Server gestartet werden:

```bash
python -m http.server 8000
```

Danach `http://localhost:8000/` öffnen. Die 3D-Darstellung benötigt die extern
geladene 3Dmol-Bibliothek und WebGL. Sequenz, Mutation und FASTA führen keine
externe Berechnung aus und bleiben ohne WebGL benutzbar. Reproduzierbare
Testaufrufe stehen unter [tests/v0.1b.3-c1/README.md](tests/v0.1b.3-c1/README.md).

Das [Original](versions/original-f537b61/index.html), die
[V0.1b.1-Abnahmefassung](versions/v0.1b.1/index.html), die
[V0.1b.2-Abnahmefassung](versions/v0.1b.2/index.html), die
[ursprüngliche V0.1b.3-Prüffassung](versions/v0.1b.3/index.html) und die
[abgenommene C1-Fassung](versions/v0.1b.3-c1/index.html) bleiben unverändert erhalten.
Weitere Änderungen werden erneut separat vorbereitet und vor Veröffentlichung
vom Autor abgenommen.

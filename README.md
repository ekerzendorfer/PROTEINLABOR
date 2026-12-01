# PROTEINLABOR – Sequenz, Mutation und Struktur

Browseranwendung für den Chemie- und Biologieunterricht. Vorhandene Werkzeuge
werden in kleinen, fachlich geprüften und vom Autor abgenommenen Schritten
weiterentwickelt.

## In Vorbereitung: V0.1b.3 · Korrektur 1 – Autorenabnahme offen

Die nächste kleine Revision betrifft ausschließlich die fachliche Auswahl und
Bedienung des experimentellen **3HS4-Referenzkomplexes in Station 5**.
Der Entwicklungsstand liegt getrennt auf `review/proteinlabor-v0.1b.3`;
die veröffentlichte Startdatei bleibt bei der freigegebenen V0.1b.2.

- **[V0.1b.3 · Korrektur 1 öffnen](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/b6a600ebf3b8f2263dd2c27bd485adbe1c34656d/versions/v0.1b.3-c1/index.html)**
- **[Geführte Nachprüfung direkt im Browser](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/review/proteinlabor-v0.1b.3/docs/downloads/V0.1b.3_KORREKTUR1_ABNAHME.html)** – fünf kurze Gruppen,
  keine Testdateien erforderlich.
- [Nachprüfung im Repository](docs/V0.1b.3_KORREKTUR1_ABNAHME.md)
- [Korrekturprotokoll und Prüfgrenzen](docs/V0.1b.3_KORREKTUR1_PRUEFUNG.md)
- [Ursprüngliche acht Prüfgruppen](docs/V0.1b.3_ABNAHME.md)
- [Fachnachweis: AZM A701, Zn A301 und P00918↔3HS4](docs/v0.1b.3/SCIENCE.md)

Der Kandidat verwendet eine eindeutige aktive AZM-Instanz für Gesamtansicht,
Bindungstasche, Kontakte und Zoom. Zink wird sichtbar dargestellt; O/N-Abstände
und dokumentierte Zn-Koordination bleiben getrennte Aussagen. Eine eigene
Positionsanzeige nennt sowohl die CA2-Sequenzposition als auch die passende
3HS4-Restkennung. Die größere Oberflächenüberarbeitung bleibt ein eigener Schritt.

Die Autorenprüfung bestätigte die ursprünglichen Gruppen 1, 3, 4, 5, 6, 7 und 8.
Gruppe 2 zeigte einen wirkungslosen Protein-Stilwechsel. Korrektur 1 behebt
die Zustands- und Überlagerungsursachen, färbt Zink violett, verbessert die
Abstandslinien und stellt Referenzansicht und Steuerung in Station 5 nebeneinander.
Die Referenzrest-Markierung ist zur Unterscheidung orange. Rowan wurde entfernt.
Die ursprüngliche Prüffassung und ihre Nachweise bleiben erhalten.

**Eine Übernahme von V0.1b.3 auf `main` erfolgt erst nach Autorenfreigabe.**

## Aktueller Stand: V0.1b.2

**V0.1b.2 einschließlich Kamerakorrektur 1 wurde am 1. Dezember 2026 vom Autor
freigegeben:** „Kamerakorrektur und Punkt 9 bestanden, V0.1b.2 freigegeben.“
Die neun Gruppen der geführten Autorenabnahme sind damit abgeschlossen.
Die Startdatei `index.html` auf `main` übernimmt diesen abgenommenen Stand.

- **[PROTEINLABOR V0.1b.2 öffnen](https://ekerzendorfer.github.io/PROTEINLABOR/)**
- [Abnahmeanleitung im Browser und vollständiges ZIP-Paket](https://ekerzendorfer.github.io/PROTEINLABOR/docs/downloads/V0.1b.2_ABNAHME.html)
- [Geführter Durchlauf: neun Prüfgruppen](docs/V0.1b.2_ABNAHME.md)
- [Prüfprotokoll, Autorenfreigabe und Grenzen](docs/V0.1b.2_PRUEFUNG.md)
- [Übergabe für den Artikelchat – zur Weitergabe durch den Autor](docs/ARTIKELCHAT_UEBERGABE_V0.1b.2.md)
- [Unveränderte abgenommene Fassung am festen Codecommit](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/a5372e2bc24037adcc65be8979c6a4f53371bd9d/versions/v0.1b.2/index.html)

Die eingefrorene Abnahmefassung behält ihre damalige Kennzeichnung als
„Prüffassung“. Die veröffentlichte Startdatei unterscheidet sich ausschließlich
durch den Seitentitel und die Versionskennzeichnung „Vom Autor freigegeben“.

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

Der direkte [ColabFold-Zugang](https://colab.research.google.com/github/sokrypton/ColabFold/blob/main/AlphaFold2.ipynb)
bleibt eine freiwillige externe Vertiefung. Es erfolgt kein automatischer Upload.

## Was V0.1b.2 ergänzt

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

Der eingefrorene Kandidat hat SHA-256
`a02d3475a342cf5624f13b60c438fc0c0bca446831e81537623a45bd1ef73a63`.
Die [Appregression](tests/v0.1b.2/camera-revision-results.json) besteht
**45/45 Gruppen**: 11 Sequenz-, 13 Import-, 12 Zustands- und 9 Kameragruppen.
Die Kameratests verwenden die tatsächlichen Methoden des gepinnten
3Dmol-3.0.0-Builds; DOM und WebGL-Zeichnung sind im Prüfstand simuliert.
Der [Freigabecheck](docs/v0.1b.2/release-check.json) prüft zusätzlich die
veröffentlichte Startdatei und den unveränderten Erhalt der Archive.

Die ergänzenden Fach- und Reviewprüfungen stehen im
[Prüfprotokoll](docs/V0.1b.2_PRUEFUNG.md). Ihre teilweise überlappenden Fallzahlen
werden nicht zu einer Gesamtzahl unabhängiger Funktionen addiert.
**Der Autor hat die sichtbare Bedienung, die Kamerakorrektur und Punkt 9
abschließend geprüft und V0.1b.2 freigegeben.**

## Modellgrenzen und nächste Schritte

Eine Sequenzmutation berechnet keine Proteinfaltung. Strukturen werden separat
geladen; bestätigte Sequenzgleichheit belegt keine physikalisch richtige Faltung
oder Vorhersagequalität. Die gemeinsame Rohansicht und Kamerakopplung führen
keinen Strukturfit aus. O/N-Abstandslinien belegen für sich keine Wasserstoffbrücken.
Das H64P-Beispiel verspricht keinen sichtbaren Helixknick oder bestimmten
Funktionseffekt.

Die eindeutige CA2-/AZM-/Zn-Auswahl, Kontakte und das kuratierte
3HS4-Positionsmapping sind für **V0.1b.3** vorgesehen. Die schülerfreundlichere
Oberflächenführung folgt gesondert in **V0.2a**. Hubname, Architektur und
Forschungswege werden mit dem Autor abgestimmt. Die
[Erstanalyse](docs/PROTEINLABOR_ERSTANALYSE_2026-11-30.md) bleibt die Grundlage
für diese kleinen Entwicklungsschritte.

## Lokal verwenden und frühere Stände

`index.html` und `versions/v0.1b.2/index.html` sind jeweils eigenständige
HTML-Dateien. Im Repository kann ein lokaler HTTP-Server gestartet werden:

```bash
python -m http.server 8000
```

Danach `http://localhost:8000/` öffnen. Die 3D-Darstellung benötigt die extern
geladene 3Dmol-Bibliothek und WebGL. Sequenz, Mutation und FASTA führen keine
externe Berechnung aus und bleiben ohne WebGL benutzbar. Reproduzierbare
Testaufrufe stehen unter [tests/v0.1b.2/README.md](tests/v0.1b.2/README.md).

Das [Original](versions/original-f537b61/index.html), die
[V0.1b.1-Abnahmefassung](versions/v0.1b.1/index.html) und die
[V0.1b.2-Abnahmefassung](versions/v0.1b.2/index.html) bleiben unverändert erhalten.
Weitere Änderungen werden erneut separat vorbereitet und vor Veröffentlichung
vom Autor abgenommen.

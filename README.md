# PROTEINLABOR – Sequenz, Mutation und Struktur

Browseranwendung für den Chemie- und Biologieunterricht. Die Entwicklung erfolgt
in kleinen, fachlich geprüften und vom Autor abgenommenen Schritten.

## Aktueller freigegebener Stand: V0.2a.1-D1 – Ansicht und Restmarkierung

**Autorenfreigabe am 02.12.2026: „1–3 bestanden, V0.2a.1-D1 freigegeben.“**
Die größere Referenzfläche und die hellgrüne Restmarkierung sind einschließlich
PNG, Bereichswechsel und schmalem Fenster abgenommen. Die linke Referenzkarte
nutzt im breiten Fenster die Höhe der rechten Steuerung; in schmalen Fenstern
bleiben die bisherigen begrenzten Höhen erhalten.
Die Startdatei übernimmt den geprüften Code mit ausschließlich angepasstem
Seitentitel und Versionskennzeichnung.

- **[PROTEINLABOR V0.2a.1-D1 öffnen](https://ekerzendorfer.github.io/PROTEINLABOR/)**
- [Abgeschlossene Autorenabnahme direkt im Browser](https://ekerzendorfer.github.io/PROTEINLABOR/docs/downloads/V0.2a.1-D1_ABNAHME.html)
- [Abnahmearchiv](docs/V0.2a.1-D1_ABNAHME.md) und [Prüfprotokoll mit Freigabe](docs/V0.2a.1-D1_PRUEFUNG.md)
- [Übergabe für den Artikelchat – zur Weitergabe durch den Autor](docs/ARTIKELCHAT_UEBERGABE_V0.2a.1-D1.md)
- [Unveränderte Abnahmefassung am festen Codecommit](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/aae8d6a610f48ba2513db94e2c286bb129954ffe/versions/v0.2a.1-d1/index.html)

Die eingefrorene Datei behält ihre damalige Kennzeichnung
„Prüffassung – Autorenabnahme offen“. Sie bewahrt exakt den getesteten Code;
die inzwischen erteilte Freigabe ist hier und im Prüfprotokoll dokumentiert.

## Separate Prüffassung: V0.2a.2 – geführter CA2-Lernweg

**Vorbereitet am 02.12.2026; Autorenabnahme offen.** Der neue optionale Weg
führt im Bereich **Struktur & Funktion** durch **Orientieren → Vermuten →
Untersuchen → Begründen**. Er verwendet den vorhandenen geprüften CA2-Komplex;
eine eigene Sequenz oder ein ColabFold-Lauf sind nicht erforderlich.

- **[V0.2a.2-Prüffassung am festen Codecommit öffnen](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/9c67135f77326c7c31a9e56227134cc8fd52aa3f/versions/v0.2a.2/index.html)**
- **[Vollständige Abnahme direkt im Browser lesen](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/7ea4b72ac93587f1d118a7a4b7f240736d0dbc7c/docs/downloads/V0.2a.2_ABNAHME.html)**
- [Fünf Abnahmegruppen mit Bedienschritten und Sollanzeigen](docs/V0.2a.2_ABNAHME.md)
- [Prüfprotokoll](docs/V0.2a.2_PRUEFUNG.md) und [fachlicher Rahmen mit Primärquellen](docs/v0.2a.2/LEARNING_SCIENCE.md)

Die Lernführung bietet drei eigene Notizfelder und eine kopierbare
Zusammenstellung. Die Texte werden nicht automatisch als richtig oder falsch
bewertet. Weiter/Zurück, Einklappen und Bereichswechsel erhalten die Ansicht.
Nur ausdrücklich benannte Schaltflächen stellen eine Übersicht oder die
Tasche mit His94 und Zn-Koordination ein. Die große D1-Molekülfläche bleibt
erhalten; die Lernkarte liegt oberhalb des Arbeitsbereichs.

Notizen und Lernschritt werden nach Möglichkeit in diesem Browser gespeichert.
Nach einem Neuladen muss die Struktur bewusst erneut geladen werden. Meldet
die App gesperrten dauerhaften Speicher, müssen Notizen vor dem Neuladen
kopiert werden. **Lernweg neu beginnen** setzt nur die Lernführung zurück.

**6/6 gezielte technische Prüfgruppen bestanden.** Reale Browserprüfungen
bestätigen Textdurchlauf, Speicherung, Notizenkopie und responsive Anordnung.
Der Testbrowser besitzt keinen WebGL-Kontext; tatsächliche Molekülpixel werden
damit nicht bestätigt. Die **fünf Autorenprüfgruppen sind noch offen**.
`index.html` und `main` bleiben bis zur Freigabe auf V0.2a.1-D1.

## Drei Arbeitsbereiche

Beim Einstieg wird ein Bereich bewusst ausgewählt. Die anderen Bereiche bleiben
ausgeblendet; **Arbeitsstand und zusätzliche Erklärungen** ist übergreifend erreichbar.

| Bereich | Werkzeuge und Einstieg |
|---|---|
| **Sequenz & Mutation** | DNA-Übersetzung, Proteinsequenz, FASTA und Punktmutation; vollständige CA2-Referenz P00918 mit 260 Aminosäuren |
| **Strukturvergleich** | PDB-/mmCIF-Importe und PDB-IDs, Quellen- und Kettenkarten, Darstellung, Markierung, Kamerakopplung und Rohansicht |
| **Struktur & Funktion** | Experimenteller CA2-/Acetazolamid-/Zn-Komplex, Bindungstasche, Proteinaufhellung, Referenzposition und Abstandslinien |

Ein **Bereichswechsel** erhält Eingaben, Sequenzen, Quellen, geladene Modelle,
Kamera, Markierungen und Aufhellung. Eine verborgen fertig geladene Quelle wird
beim Öffnen ihres Bereichs dargestellt. PNG-Schaltflächen stehen bei der
jeweiligen Ansicht; der Hinweis im Vergleich führt direkt zur aktiven Referenz.

**Das ausdrückliche Laden der Referenz ersetzt die linke Vergleichsstruktur.**
Die rechte Struktur und beide Sequenzen bleiben erhalten. Navigation allein
ersetzt oder löscht keine Daten. **Diesen Arbeitsstand zurücksetzen** ist
weiterhin eine eigene, ausdrücklich zu bestätigende Aktion.

## Beginnen und weiterarbeiten

1. Für eine erste Molekülbetrachtung **Struktur & Funktion** wählen und
   **Komplex laden (3HS4: CA2 + Acetazolamid)** klicken. Dafür ist kein
   vorheriger Sequenz- oder ColabFold-Schritt nötig.
2. Unter **Sequenz & Mutation** steht die vollständige CA2-Referenz bereit.
   Eine Punktmutation wählen und **Mutantensequenz erzeugen** klicken:
   Das Ergebnis ist eine neue Sequenz, noch keine zugehörige Struktur.
3. Eigene Proteinsequenzen mit **Protein prüfen & FASTA erstellen** oder
   einen einzelnen FASTA-Eintrag mit **Eingefügtes FASTA prüfen & übernehmen**
   prüfen. Die DNA-Übersetzung verwendet den expliziten Standardcode und meldet
   fehlerhafte Zeichen, Stop- und Restabschnitte. Das DNA-Beispiel ist ein
   synthetisches Fragment, kein vollständiges CA2-Gen.
4. Im **Strukturvergleich** Ausgangs- und Vergleichsstruktur getrennt laden.
   Quellenkarten nennen Herkunft, Kette und Sequenzzuordnung.
   **Links steuert rechts** oder **Rechts steuert links** koppelt Drehung und
   relativen Zoom; jede Struktur behält ihre eigene Zentrierung.

Der vollständige Rollentausch von Ausgangsprotein und Vergleichsvariante,
die konservative Importprüfung und die sichere Sequenz-/Mutationsprüfung
bleiben erhalten. Eine Sequenzzuordnung wird nur bei vollständiger Gleichheit
der modellierten Kettensequenz mit der jeweiligen Eingabesequenz bestätigt.
Fehlende Reste werden nicht ergänzt; Teilsequenzen werden nicht automatisch ausgerichtet.

Der direkte [ColabFold-Zugang](https://colab.research.google.com/github/sokrypton/ColabFold/blob/main/AlphaFold2.ipynb)
bleibt im Sequenzbereich eine freiwillige externe Vertiefung. Es erfolgt kein
automatischer Upload. Beim Neuladen der App werden der geprüfte Ausgangspunkt
und die Mutationswahl wiederhergestellt; die Mutantensequenz wird bei Bedarf
neu erzeugt. Strukturdateien werden nicht dauerhaft gespeichert.

## Experimentelle Referenz und fachliche Grenzen

Der Funktionsbereich verwendet aus **3HS4** eindeutig Proteinkette A,
**AZM A701** und **Zn A301**. Gesamtansicht, Bindungstasche, Kontakte und Zoom
verwenden dieselbe Auswahl; AZM A702 und A703 werden nicht als zusätzliche
Taschen einbezogen. Cartoon, Cartoon + Stick und Ball&Stick verändern das
sichtbare Protein. Referenzreste sind **hellgrün** markiert und werden mit dem Protein aufgehellt.

**Proteinfarben zurücknehmen** hellt das sichtbare Protein einschließlich
Markierungen in Schritten von 5 % bis 80 % auf. AZM, violettes Zn und
Abstandslinien behalten ihre kräftigen Farben. Die Darstellung bleibt deckend;
verdeckte Atome werden durch Drehen betrachtet. Der Farbreset stellt 0 %
wieder her, ohne die Kamera zu verändern; ein neu geladener Komplex beginnt bei 0 %.

Neun petrolfarbene, gestrichelte O/N-Atompaare zeigen geometrische Nähe,
keine nachgewiesenen Wasserstoffbrücken. Vier violette, durchgehende
Zn-Verbindungen zeigen dokumentierte Koordination. Das kuratierte Mapping
P00918↔3HS4 unterscheidet Sequenzposition und PDB-Restnummer: Der vollständigen
Referenz mit 260 Aminosäuren stehen 257 modellierte Reste gegenüber; für die
Positionen 1–3 fehlen Koordinaten.
[Fachnachweis mit Primärquellen](docs/v0.1b.3/SCIENCE.md).

Eine Mutation berechnet keine Proteinfaltung oder Mutantenstruktur.
Bestätigte Sequenzgleichheit belegt keine physikalisch richtige Faltung oder
Vorhersagequalität. Rohansicht und Kamerakopplung führen keinen Strukturfit aus.
Der experimentelle Referenzkomplex bleibt von einer eigenen Eingabesequenz
oder Vergleichsvariante getrennt.

## Prüfstand und Autorenabnahme

Die eingefrorene D1-Abnahmefassung hat SHA-256
`de86643f7f94157c5eeb70f23ca482250028605a1ed55fb40ebb8e1fed3050ba`.
Die [gezielte D1-Prüfung](tests/v0.2a.1-d1/results.json) besteht
**6/6 CPU-Prüfgruppen** für Referenzfarbe, Aufhellung, Mapping, Navigation und
Zustandserhalt. Echte Browsermessungen belegen die Layoutregeln. Diese
technischen Prüfungen bestätigen keine tatsächlich gerenderten GPU-Pixel
oder PNG-Bildinhalte.

**Die reale Autorenprüfung ist ein eigener Nachweis:** Am 02.12.2026 wurden
alle **drei D1-Gruppen** einschließlich größerer Molekülfläche, grüner Markierung,
PNG, Bereichswechsel und schmalem Fenster bestanden.
Das [D1-Prüfprotokoll](docs/V0.2a.1-D1_PRUEFUNG.md) trennt diese Bestätigung
von den technischen Prüfungen und ihren Grenzen. Der
[Freigabevergleich](docs/v0.2a.1-d1/release-check.json) dokumentiert die
Übernahme mit ausschließlich angepasster Kennzeichnung und erhaltenen Archiven.

Die Basis V0.2a.1 wurde zuvor mit **81/81 technischen CPU-Prüfgruppen** und
**fünf realen Autorenprüfgruppen** abgenommen. Diese Nachweise bleiben im
[V0.2a.1-Prüfprotokoll](docs/V0.2a.1_PRUEFUNG.md) erhalten; die allgemeine
81-Gruppen-Suite wurde für die kleine D1-Darstellungsrevision nicht neu ausgeführt.

## Nächste Schritte

Der geführte CA2-Lernweg ist als **V0.2a.2** zur getrennten Autorenabnahme
vorbereitet. Erst danach wird er als Startdatei übernommen. Weiterführende
Vergleichsbeispiele aus der Erstanalyse bleiben ein eigener Versionsschritt.
Hubname, Architektur und Forschungswege bleiben mit dem Autor abzustimmen.
COX-LAB wird separat bearbeitet.

## Historische freigegebene Stände

| Stand | Archiv und Nachweis |
|---|---|
| **V0.2a.1**, 02.12.2026 – drei Arbeitsbereiche; „1–5 bestanden, V0.2a.1 freigegeben.“ | [Feste Abnahmefassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/86661eaa908c1cbd0e834eab647b1225580d2cd8/versions/v0.2a.1/index.html), [Prüfprotokoll](docs/V0.2a.1_PRUEFUNG.md) |
| **V0.1b.4**, 01.12.2026 – Proteinaufhellung | [Feste Abnahmefassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/1ce76832064a797b50e46678122055e9067163ba/versions/v0.1b.4/index.html), [Prüfprotokoll](docs/V0.1b.4_PRUEFUNG.md) |
| **V0.1b.3 einschließlich Korrektur 1**, 01.12.2026 – Referenzkomplex und Darstellung | [Feste Abnahmefassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/b6a600ebf3b8f2263dd2c27bd485adbe1c34656d/versions/v0.1b.3-c1/index.html), [Prüfprotokoll](docs/V0.1b.3_KORREKTUR1_PRUEFUNG.md) |
| **V0.1b.2**, 01.12.2026 – Importe, Rollentausch und Kamerakorrektur | [Feste Abnahmefassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/a5372e2bc24037adcc65be8979c6a4f53371bd9d/versions/v0.1b.2/index.html), [Prüfprotokoll](docs/V0.1b.2_PRUEFUNG.md) |

Auch das [Original](versions/original-f537b61/index.html),
[V0.1b.1](versions/v0.1b.1/index.html) und die
[ursprüngliche V0.1b.3-Prüffassung](versions/v0.1b.3/index.html) bleiben erhalten.
Die [Erstanalyse](docs/PROTEINLABOR_ERSTANALYSE_2026-11-30.md) dokumentiert
die Grundlage der schrittweisen Entwicklung.

## Lokal verwenden

`index.html` und die archivierten Versionsdateien sind eigenständige HTML-Dateien.
Im Repository einen lokalen HTTP-Server starten:

```bash
python -m http.server 8000
```

Danach `http://localhost:8000/` öffnen. Die 3D-Darstellung benötigt die externe
3Dmol-Bibliothek und WebGL. Sequenz, Mutation und FASTA bleiben ohne WebGL
benutzbar. Reproduzierbare Testaufrufe stehen unter
[tests/v0.2a.1-d1/README.md](tests/v0.2a.1-d1/README.md) und im
[Basisprüfstand](tests/v0.2a.1/README.md).

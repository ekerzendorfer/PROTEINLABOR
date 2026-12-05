# PROTEINLABOR – Sequenz, Mutation und Struktur

Browseranwendung für den Chemie- und Biologieunterricht. Die Entwicklung erfolgt
in kleinen, fachlich geprüften und vom Autor abgenommenen Schritten.

## Aktueller freigegebener Stand: V0.2b.2 – CA2/H94N ausrichten und vergleichen

**Autorenfreigabe am 05.12.2026: „1–4 bestanden, V0.2b.2 freigegeben.“**
Alle vier realen Prüfgruppen sind abgeschlossen: separate Überlagerung,
Vergleich von Gerüst und Position 94, Ein-/Ausblenden der Quellen,
PNG mit Quellen-/RMSD-Beschriftung, verständliche Methodenerklärung und
Rückkehr zu unveränderten Originalansichten, Kameras, Kopplung und Notizen.
Die öffentliche Startdatei übernimmt exakt den abgenommenen Code mit
angepasstem Titel und Versionshinweis.

- **[PROTEINLABOR V0.2b.2 öffnen](https://ekerzendorfer.github.io/PROTEINLABOR/)**
- [Abgeschlossene Autorenabnahme direkt im Browser](https://ekerzendorfer.github.io/PROTEINLABOR/docs/downloads/V0.2b.2_ABNAHME.html)
- [Abnahmearchiv](docs/V0.2b.2_ABNAHME.md), [Prüfprotokoll mit Freigabe](docs/V0.2b.2_PRUEFUNG.md) und [Fach- und Rechennachweis](docs/v0.2b.2/science/README.md)
- [Übergabe für den Artikelchat – zur Weitergabe durch den Autor](docs/ARTIKELCHAT_UEBERGABE_V0.2b.2.md)
- [Unveränderte abgenommene Codefassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/ce22ac707fb4a3300c346ab1219e79901047e3ce/versions/v0.2b.2/index.html)

Im Bereich **Strukturvergleich** lädt **Geprüftes CA2/H94N-Paar laden** die
kuratierten experimentellen Quellen 3HS4 ohne H94N und 2H4N mit H94N.
**CA2 und H94N ausrichten** öffnet eine eigene gemeinsame Ansicht. Eine
frische 2H4N-Kopie wird an allen 257 zugeordneten Cα-Paaren (P00918 4–260,
einschließlich 94) starr zu 3HS4 ausgerichtet. Die Anzeige erklärt den
**Cα-RMSD von 0,293 Å** und seine Grenzen. Alle Paare zählen gleich; es gibt
keine Spiegelung, Skalierung oder Ausreißerentfernung. AZM und Zink werden
mit der Variante bewegt, sind aber keine zusätzlichen Fit-Paare.

Blau steht für 3HS4, kupferorange für 2H4N. Gesamt-/Position-94-Ansicht,
Einblenden einzelner Quellen und eigener PNG-Export unterstützen die
Beobachtung. Die ursprünglichen Einzelansichten, Kameras, Kopplung,
Sequenzen und Notizen bleiben von der Überlagerung unberührt. Schließen
und erneutes Öffnen verwenden immer wieder die Originalkoordinaten.
Der RMSD misst weder Enzymaktivität noch Bindungsaffinität.

**30/30 gezielte technische Tests** und die unabhängige NumPy-SVD-Kontrolle
bestehen. Die [Browserbelege](docs/v0.2b.2/browser-check.json) behalten die
damalige WebGL-Grenze des entfernten Prüfbrowsers ausdrücklich bei. Die nun
bestandene Autorenprüfung bestätigt davon getrennt den realen 3D-Durchlauf
und diesmal auch den ausdrücklich verlangten PNG-Export.

Die eingefrorene Abnahmefassung behält ihre damalige Kennzeichnung
„Prüffassung – Autorenabnahme offen“. Sie bewahrt exakt den getesteten Code;
die inzwischen erteilte Freigabe ist hier und im Prüfprotokoll dokumentiert.

## Neue Prüffassung: V0.2b.3 – H94N erforschen und begründen

**Autorenabnahme offen.** Der öffentliche Einstieg bleibt V0.2b.2.

- **[V0.2b.3 mit festem Versionslink öffnen](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/4591c15b13e7ea751a0e41d44ae6a99c2fea98c1/versions/v0.2b.3/index.html)**
- **[Vollständige Abnahmeanleitung direkt im Browser](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/962b0be0c128c5932636a45f7c0f1b64512fff11/docs/downloads/V0.2b.3_ABNAHME.html)** – vier Gruppen mit genauer Bedienfolge und Soll-Ergebnis, etwa 10–12 Minuten.
- [Prüfbericht](docs/V0.2b.3_PRUEFUNG.md), [Fachnachweis](docs/v0.2b.3/LEARNING_SCIENCE.md) und [technische Tests](tests/v0.2b.3/README.md).

Im **Strukturvergleich → H94N-Lernweg starten** führt die neue Lernkarte durch
**Vermuten → Lokal beobachten → Rückgrat vergleichen → Begründen**.
Leitfrage: **Reicht ein ähnliches Proteinrückgrat für gleiche Funktion?**
Vier eigene Notizfelder und ein kopierbares Forschungsprotokoll begleiten
die vorhandenen Vergleichswerkzeuge. Weiter, Zurück und Einklappen ändern
keine Molekülansicht. Ein Fokusweg führt zu den bestehenden Schaltflächen;
aus der Überlagerung geht es direkt zurück zur Vergleichsnotiz, ohne sie
zu schließen oder neu auszurichten.

Der Lernweg bleibt ausdrücklich auf das geprüfte Paar **3HS4/2H4N** bezogen,
auch wenn inzwischen andere Quellen geladen sind. Eigene Sequenzen und die
bisherigen CA2-Notizen bleiben unabhängig. Die vier H94N-Notizen lassen sich
getrennt zurücksetzen; das Protokoll ergänzt weder Musterantworten noch
automatisch Rechenwerte. Nach Neuladen werden Notizen und Lernschritt
wiederhergestellt; Moleküle werden bewusst erneut geladen. Diese Version
verwendet einen eigenen Speicherbereich und importiert keine alten
Versionsnotizen automatisch.

Das kompakte Fachwissen in Schritt 4 erklärt die veränderten Seitenketten
und dokumentierten Koordinationspartner am Zink. Es trennt globale
Cα-Ähnlichkeit von gemessener Funktion. Atomnamen und Aussagegrenzen sind
für die Vertiefung aufklappbar.

**40/40 gezielte Tests bestanden:** zehn neue Lernweg-Prüfgruppen und alle
30 bisherigen B1-/B2-Prüfungen gegen B3. Browserprüfungen bestätigen den
Notiz- und Kopierablauf, Quellenbindung, Rückwege und Darstellung ohne
horizontalen Überlauf bei 390, 700, 701 und 1348 px Rahmenbreite.
Die bekannte Cloud-WebGL-Grenze bleibt ausgewiesen; die vier Autorenprüfgruppen
schließen die Anwendung mit sichtbaren Molekülen ein.

Die [Umfangsprüfung](docs/v0.2b.3/scope-check.json) schützt **255 vorhandene
Dateien einschließlich 13 Versionsarchiven**. Quellenkurierung, Fit-Rechnung,
Viewer-Lebenszyklus und die bisherige Funktionskarte bleiben bytegleich.
V0.2b.3 wird erst nach der ausdrücklichen Autorenfreigabe veröffentlicht.

## Vorheriger freigegebener Schritt: V0.2b.1 – geprüftes Strukturpaar

Die Autorenfreigabe **„1–4 bestanden, V0.2b.1 freigegeben.“** bestätigt das
bewusste gemeinsame Laden des kuratierten Paars, seine Quellenkarten,
HIS94/ASN94-Markierung, Darstellungs- und Kamerabedienung sowie Kontextwechsel
bei erhaltenen eigenen Sequenzen und Lernnotizen. Ein PNG-Test war kein
eigener Punkt dieser früheren Abnahme; er wurde erstmals in V0.2b.2 verlangt.

- [V0.2b.1 unverändert öffnen](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/bd1e798ad76e4300070f465a976c5f9196ccc0ac/versions/v0.2b.1/index.html)
- [Abnahmearchiv](docs/V0.2b.1_ABNAHME.md) und [Prüfprotokoll](docs/V0.2b.1_PRUEFUNG.md)

## Vorheriger freigegebener Schritt: V0.2a.4 – AZM kennenlernen

Der medizinische Einstieg mit dem Beispiel Bergkrankheit, das genaue
AZM-Molekülporträt sowie SMILES-Kopieren und die Übergabe an MOLLAB-PRO
bleiben im bisherigen CA2-Lernweg enthalten. Die vollständige Übernahme
und dort gesondert ausgelöste 3D-Erzeugung wurden vom Autor bestätigt.

- [V0.2a.4 unverändert öffnen](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/4ba1d2cdb7495aa4df4346588f61eefa3231e2e2/versions/v0.2a.4/index.html)
- [Abnahmearchiv V0.2a.4](docs/V0.2a.4_ABNAHME.md) und [Prüfprotokoll](docs/V0.2a.4_PRUEFUNG.md)

## Fachwissen direkt im Lernweg

Die Fachbegleitung erklärt das Hintergrundwissen direkt in
**4. Begründen → Fachwissen zum Gegenprüfen**: kurzer Kerntext für AHS,
zwei beschriftete Schemata und ein freiwilliger Forscherblick zur Studie.
Begriffe werden im Text erklärt; Originalquellen bleiben zur Vertiefung
verlinkt. Der Rücksprung **Meine Begründung ergänzen** führt zum eigenen Feld.

Der [Fachnachweis](docs/v0.2a.3/SCIENCE_EDITORIAL.md) dokumentiert Inhalte,
Bildregeln und Primärquellen. Die beiden Schemata unterscheiden zusätzliches
Mechanismuswissen vom gebundenen Zustand der 3HS4-Referenz. Im schmalen
Fenster stehen sie untereinander.

Die [Umfangsprüfung des V0.2a.3-Schritts](docs/v0.2a.3/scope-check.json) weist nach: abgesehen von
Versionsangaben und Speicherpräfix bleibt die gesamte Skriptlogik bytegleich
mit V0.2a.2. Neue Inhalte und CSS sind auf die Fachbegleitung begrenzt.
Browserprüfungen bestätigen Textnavigation, Notizerhalt und lesbare Skizzen
ohne horizontalen Überlauf bei 390, 760, 761 und 1348 Pixel Rahmenbreite.
Die große Referenzfläche behält bei gleicher Ausgangslage ihre Abmessungen.
Die technischen WebGL-Grenzen des Prüfbrowsers bleiben im Protokoll ausgewiesen.
Davon getrennt hat der Autor alle drei realen Abnahmegruppen einschließlich
sichtbarem Zustandserhalt mit geladener Molekülansicht bestanden.

## Geführter CA2-Lernweg

Der optionale Weg führt im Bereich **Struktur & Funktion** durch
**Orientieren → Vermuten → Untersuchen → Begründen**. Er verwendet den
vorhandenen geprüften CA2-Komplex; eine eigene Sequenz oder ein ColabFold-Lauf
sind nicht erforderlich. Der [fachliche Rahmen mit Primärquellen](docs/v0.2a.2/LEARNING_SCIENCE.md)
trennt eigene Beobachtungen von ergänzendem Literaturwissen.

Drei Notizfelder unterscheiden Vermutung, Beobachtung und Begründung.
Die kopierbare Zusammenstellung enthält die eigenen Einträge, Referenz und
Quellen; sie wird nicht automatisch als richtig oder falsch bewertet.
Weiter/Zurück, Einklappen und Bereichswechsel erhalten die Ansicht.
Nur ausdrücklich benannte Schaltflächen stellen eine Übersicht oder die
6-Å-Tasche mit His94 und Zn-Koordination ein.

Notizen und Lernschritt werden nach Möglichkeit in diesem Browser gespeichert.
Nach einem Neuladen muss die Struktur bewusst erneut geladen werden. Meldet
die App gesperrten dauerhaften Speicher, müssen Notizen vor dem Neuladen
kopiert werden. **Lernweg neu beginnen** setzt nur die Lernführung zurück.

Die große D1-Molekülfläche bleibt erhalten: Im breiten Fenster nutzt die linke
Referenzkarte die Höhe der rechten Steuerung; in schmalen Fenstern gelten
weiterhin begrenzte Höhen. Die Lernkarte liegt oberhalb des Arbeitsbereichs.
Die hellgrüne Restmarkierung wird zusammen mit dem Protein aufgehellt.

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

## Historischer Prüfstand und Autorenabnahme V0.2a.4

Die eingefrorene V0.2a.4-Abnahmefassung hat SHA-256
`6f4f5ea6b95f0c91f1d965d98036fea76093a49acb893dfa17b885d50c576277`.
Am **05.12.2026** hat der Autor alle **vier realen Prüfgruppen** bestanden:
medizinischer Einstieg, Molekülporträt und Hypothese, SMILES/Übernahme in
MOLLAB-PRO sowie schmales Fenster und Zustandserhalt.

25 gezielte technische Tests sowie die chemische Identitätsprüfung bestehen.
Die Browserprüfung zeigt lesbare neue Inhalte ohne horizontalen Überlauf bei
390, 760, 761 und 1348 Pixeln. Der neue Kopiertext und der Ziel-Tab sind
technisch geprüft; der vollständige externe Moleküldurchlauf ist zusätzlich
vom Autor bestätigt. [Prüfbericht](docs/V0.2a.4_PRUEFUNG.md).
Die [Freigabeprüfung](docs/v0.2a.4/release-check.json) bestätigt die Übernahme
mit ausschließlich geänderter Kennzeichnung und elf erhaltenen Versionsarchiven.

### Bereits abgenommene Grundlage V0.2a.3

Die eingefrorene V0.2a.3-Abnahmefassung hat SHA-256
`fb55abc8ece862ab1889d3d1e347bce1c3e9f1ba7b75d5959c8c15f1b0c18cfe`.
Ihre drei realen Autorenprüfgruppen sind am **05.12.2026** bestanden:
Kerntext/Forscherblick mit Rückweg zur eigenen Begründung, Skizzen im schmalen
Fenster und Erhalt von Notizen und Molekülansicht beim Lesen/Navigieren.
Die [Freigabeprüfung](docs/v0.2a.3/release-check.json) weist nach, dass die
Startdatei nur in Titel und Versionsbadge vom unveränderten Archiv abweicht.
Alle zehn bisherigen Versionsarchive bleiben erhalten.

Fach- und Browserprüfung sowie die Quellenbegrenzung des Eingriffs sind im
[V0.2a.3-Prüfprotokoll](docs/V0.2a.3_PRUEFUNG.md) dokumentiert. Für diese
Inhaltsrevision wurde keine neue CPU-Suite ausgeführt; die bisherigen
Prüfungen bleiben als datierte Nachweise erhalten.

### Bereits abgenommene Grundlage V0.2a.2

Die eingefrorene V0.2a.2-Abnahmefassung hat SHA-256
`07cf946ba7be1e677fc2ce429f7e0f59676727458ee9845446cb4eef92919269`.
Die [gezielte technische Prüfung](tests/v0.2a.2/results.json) bestand am
**02.12.2026 alle 6/6 CPU-Prüfgruppen**. Sie prüft Lernnavigation, Zustandserhalt,
bewusste Ansichten, fehlende/verspätete 3D-Anzeige, Rücksetzgrenzen sowie
Speichern und Kopieren. Echte Browserprüfungen bestätigen den Textdurchlauf,
Notizen und die responsive Anordnung. Diese technischen Nachweise bestätigen
keine tatsächlich gerenderten GPU-Pixel oder PNG-Bildinhalte.

**Die reale Autorenprüfung ist ein eigener Nachweis:** Am **05.12.2026** hat
der Autor alle **fünf V0.2a.2-Gruppen** bestanden: optionaler Einstieg,
Vermutung und konkrete Stelle, Begründung/Fachwissen, Bereichswechsel und
Wiederaufnahme sowie Kopieren, bewusster Lernweg-Neustart und schmales Fenster.
Die reale Molekülansicht wurde dabei im vollständigen Durchlauf beurteilt.
Das [Prüfprotokoll](docs/V0.2a.2_PRUEFUNG.md) trennt diese Bestätigung von den
technischen Prüfungen und ihren Grenzen. Der
[Freigabevergleich](docs/v0.2a.2/release-check.json) dokumentiert die Übernahme
mit ausschließlich angepasster Kennzeichnung und erhaltenen Archiven.

Die Nachweise der früheren Stände bleiben erhalten: V0.2a.1-D1 mit sechs
gezielten technischen und drei realen Autorenprüfgruppen sowie V0.2a.1 mit
81 technischen und fünf realen Autorenprüfgruppen. Die allgemeine
81-Gruppen-Suite wurde für den begrenzten V0.2a.2-Schritt nicht neu ausgeführt.

## Nächste Schritte

Das kuratierte H94N-Paar (V0.2b.1) und seine starre Cα-Ausrichtung mit RMSD
(V0.2b.2) sind vom Autor abgenommen. **V0.2b.3 mit der geführten
Mutationsuntersuchung** liegt als eigene Prüffassung mit der oben verlinkten
Browseranleitung vor. Ihre Autorenabnahme ist offen; die Veröffentlichung
folgt erst nach dieser Freigabe.
Die [Erstanalyse](docs/PROTEINLABOR_ERSTANALYSE_2026-11-30.md) bleibt als
Ausgangspunkt erhalten. Eigene ColabFold-Läufe bleiben freiwillig.

Die spätere Verbindung mit GENLAB erfolgt im vorhandenen Repository
[GEN-PROTEINWERKSTATT](https://github.com/ekerzendorfer/GEN-PROTEINWERKSTATT).
Hubname, Architektur und Forschungswege des Hubs bleiben mit dem Autor
abzustimmen. COX-LAB wird separat bearbeitet.

## Historische freigegebene Stände

| Stand | Archiv und Nachweis |
|---|---|
| **V0.2a.3**, 05.12.2026 – illustrierte Fachbegleitung; drei Autorenprüfgruppen bestanden | [Feste Abnahmefassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/663962a827e0a287e51bbfbcd320c956f8dcf25c/versions/v0.2a.3/index.html), [Prüfprotokoll](docs/V0.2a.3_PRUEFUNG.md) |
| **V0.2a.2**, 05.12.2026 – geführter CA2-Lernweg; fünf Autorenprüfgruppen bestanden | [Feste Abnahmefassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/9c67135f77326c7c31a9e56227134cc8fd52aa3f/versions/v0.2a.2/index.html), [Prüfprotokoll](docs/V0.2a.2_PRUEFUNG.md) |
| **V0.2a.1-D1**, 02.12.2026 – größere Referenzansicht und hellgrüne Restmarkierung; drei Autorenprüfgruppen bestanden | [Feste Abnahmefassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/aae8d6a610f48ba2513db94e2c286bb129954ffe/versions/v0.2a.1-d1/index.html), [Prüfprotokoll](docs/V0.2a.1-D1_PRUEFUNG.md) |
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
[tests/v0.2a.2/README.md](tests/v0.2a.2/README.md) und in den jeweiligen
früheren Versionsprüfständen.

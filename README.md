# PROTEINLABOR – Sequenz, Mutation und Struktur

Browseranwendung für den Chemie- und Biologieunterricht. Vorhandene Werkzeuge
werden in kleinen, fachlich geprüften Schritten überarbeitet.

## Aktueller Entwicklungsstand

**V0.1b.1 wurde am 30. November 2026 vom Autor freigegeben:**
„1–8 bestanden, V0.1b.1 freigegeben“. Die freigegebene Anwendung ist die
Startdatei `index.html` auf `main`.

- **[PROTEINLABOR V0.1b.1 öffnen](https://ekerzendorfer.github.io/PROTEINLABOR/)**
- [Geführter Abnahmedurchlauf mit Eingaben und Sollanzeigen (8 Prüfgruppen)](docs/V0.1b.1_ABNAHME.md)
- [Prüfprotokoll und Grenzen](docs/V0.1b.1_PRUEFUNG.md)
- [Erstanalyse und weitere Entwicklungsschritte](docs/PROTEINLABOR_ERSTANALYSE_2026-11-30.md)
- [Übergabe für den Artikelchat](docs/ARTIKELCHAT_UEBERGABE_V0.1b.1.md)
- [Unveränderte Abnahmefassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/ec45d5f0b01950f95700e80d8c8fa3c654a72bbb/versions/v0.1b.1/index.html)
- [Unverändertes Original](versions/original-f537b61/index.html)

Die unveränderte Abnahmefassung ist zusätzlich auf einen festen Commit gebunden;
bei einem Hinweis des Vorschau-Dienstes führt **Open the page** dorthin. Die
Startdatei unterscheidet sich von ihr ausschließlich durch den Seitentitel und
die Versionskennzeichnung ohne den Zusatz „Prüffassung“.

### Nächster kleiner Schritt: V0.1b.2 zur Autorenabnahme

Die nächste Revision liegt auf dem separaten Review-Zweig vor. **V0.1b.2 ist
noch nicht freigegeben; die veröffentlichte Startdatei bleibt V0.1b.1.**

- **[Prüffassung V0.1b.2 öffnen](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/a5372e2bc24037adcc65be8979c6a4f53371bd9d/versions/v0.1b.2/index.html)**
- **[Abnahmeanleitung im Browser lesen und alle Testdateien herunterladen](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/27fd30ca1a60540a575d6ea0eeda74f6880af2af/docs/downloads/V0.1b.2_ABNAHME.html)** – vollständige Anleitung und gemeinsames ZIP-Paket mit allen sechs Testdateien; unabhängig vom Chat-Dateidownload.
- [Geführte Abnahme: neun Prüfgruppen mit kleinen Importdateien](docs/V0.1b.2_ABNAHME.md)
- [Prüfprotokoll, Nachweise und Grenzen](docs/V0.1b.2_PRUEFUNG.md)

**Kamerakorrektur 1 (1. Dezember 2026):** Die gekoppelte Ansicht behält ihre eigene Zentrierung; Drehung und relative Vergrößerung werden gemeinsam gesteuert. Einschalten und Richtungswechsel passen beide Strukturen neu ein. Die gezielte Nachprüfung betrifft die Kamera sowie den jetzt in drei konkrete Abläufe gegliederten Punkt 9. [Technischer Nachweis](tests/v0.1b.2/camera-revision-results.json): 9 Kameragruppen und die 36 vorhandenen Appgruppen bestanden; die sichtbare Autorenabnahme bleibt offen.

V0.1b.2 hält Sequenz, Herkunft und geladene Strukturquelle beim Rollentausch
zusammen. PDB-/mmCIF-Importe werden vor der Übernahme geprüft. Jede Quellenkarte
nennt die gewählte Kette und deren modellierte Restfolge; nur vollständige
Sequenzgleichheit wird bestätigt. Der 3HS4-Komplex hat einen ausdrücklich
getrennten Referenzkontext. Die CA2-/AZM-/Zn-Korrekturen bleiben V0.1b.3, die
Neuordnung der Oberfläche bleibt V0.2a.

Die folgenden Abschnitte beschreiben weiterhin die veröffentlichte V0.1b.1.

## In wenigen Schritten beginnen

1. Beim Start steht die vollständige **CA2-Referenz P00918 mit 260 Aminosäuren**
   samt passender FASTA bereit. Das DNA-Feld bleibt leer.
2. Für eine Übersetzungsübung **DNA-Beispiel einsetzen** und anschließend
   **DNA → Protein übersetzen** wählen. Das synthetische Beispiel ergibt
   **MSHHWGYGKHNG**, zwölf Aminosäuren des CA2-Anfangs, und einen künstlichen
   Stop TAA. Es ist kein natürliches Gen und kein vollständiges CA2-Protein.
3. Für eine eigene Sequenz das Protein-Feld verwenden und **Protein prüfen &
   FASTA erstellen** wählen. Ein eingefügter FASTA-Eintrag wird über **Eingefügtes
   FASTA prüfen & übernehmen** ausdrücklich angenommen.
4. Unter **Eigene Punktmutation** eine Position ab 1 und einen anderen Zielrest
   angeben. Der Ausgangsrest ist optional; falls angegeben, wird er geprüft.
   Die CA2-Presets benötigen die bewusst geladene vollständige Referenz.
5. FASTA mit Header oder reine Sequenz kopieren. Der direkte
   [ColabFold-Zugang](https://colab.research.google.com/github/sokrypton/ColabFold/blob/main/AlphaFold2.ipynb)
   bleibt eine freiwillige externe Vertiefung; es erfolgt kein automatischer Upload.

## Was V0.1b.1 verbessert

- **Sichere DNA-Übersetzung:** expliziter Standardcode, Fragmentmodus ab Base 1,
  Fehlermeldung statt Zeichenlöschung, Ende am ersten Stop, sichtbarer
  Folgeabschnitt und sichtbare Restbasen.
- **Strikte Protein-/FASTA-Prüfung:** 20 kanonische Aminosäuren, genau ein
  FASTA-Eintrag. Fremde Sequenzen erhalten keine automatische CA2-Zuordnung.
- **Geprüfte Punktmutation:** ganze gültige Position, zulässiger anderer Zielrest,
  gleiche Kettenlänge. Eigene Angaben überstimmen kein gewähltes Preset.
- **Aktueller Arbeitsstand:** Änderungen entwerten abhängige Ergebnisse,
  Strukturen und Kopierhilfen sofort. Veraltete Ladeantworten werden verworfen.
  Die Oberfläche unterscheidet eine erzeugte Sequenz von einer geladenen Struktur.
- **Verständliche Rückmeldungen:** Meldungen bei den Eingaben, sinnvolle
  Export-Sperren und markierter Ersatztext bei gesperrter Zwischenablage.
- **Begrenzter Reset:** ausschließlich bekannte eigene Speicherschlüssel;
  bei Speicherfehlern bleibt die laufende Sitzung benutzbar.
- **Unabhängige Sequenzarbeit:** Eine nicht verfügbare 3D-Bibliothek oder
  fehlendes WebGL blockieren Übersetzung, Mutation und FASTA nicht.

Gespeicherte Ausgangseingaben werden beim Wiederöffnen erneut geprüft.
Die Mutationswahl wird wiederhergestellt; die Mutantensequenz ist neu zu
erzeugen. Strukturdateien werden nicht dauerhaft gespeichert. V0.1b.1
übernimmt mehrdeutige generische Speicherschlüssel des Originals nicht automatisch.

## Prüfstand

Für die versionierte App mit SHA-256
`52e657d9c2bb453bbebb7c99c05f3ec3460ef718c4de7081c21255b9b7d2f3a2`
wurden **11 Kerntestgruppen**, **236 fachliche Einzelprüfungen**,
**17 Zustands-/Speicher-/Async-Gruppen** und **8 isolierte Browsergruppen**
erfolgreich ausgeführt. Die Gruppen überschneiden sich teilweise; ihre Zahlen
werden nicht zu einer Gesamtzahl unabhängiger Funktionen addiert.
Zusätzlich wurde der Eingabeumbruch in Browser-Testframes mit 1024 und
390 Pixeln Breite visuell kontrolliert.

Das [Prüfprotokoll](docs/V0.1b.1_PRUEFUNG.md) nennt Quellen, konkrete Ergebnisse,
Reproduktion und die Grenzen der Prüfung. Der Autor hat alle acht Prüfgruppen
des geführten Abnahmedurchlaufs bestanden und V0.1b.1 am 30.11.2026 freigegeben.

## Modellgrenzen und folgende Schritte

Eine Sequenzmutation berechnet keine Proteinfaltung. Die 3D-Modelle werden
separat geladen; ihre Zuordnung zur Sequenz ist noch nicht automatisch geprüft.
Die gemeinsame Rohansicht enthält keinen Strukturfit. O/N-Abstandslinien
weisen für sich keine Wasserstoffbrücken nach. Das H64P-Beispiel verspricht
keinen sichtbaren Helixknick oder bestimmten Funktionseffekt.

Die bestehende CA2-/AZM-/Zn-Darstellung, allgemeine Strukturzuordnung, echter
Fit und die Führung durch drei Arbeitsbereiche folgen in den gesondert
vereinbarten Schritten. Der bisherige reine FASTA-Tausch ist bis zu einem
konsistenten vollständigen Datentausch deaktiviert. Mutanten-FASTA ist die
schreibgeschützte Ausgabe der geprüften Punktmutation.

## Lokal verwenden

`versions/v0.1b.1/index.html` ist eine eigenständige HTML-Datei. Für einen
lokalen HTTP-Start im Repository genügt beispielsweise:

```bash
python -m http.server 8000
```

Danach `http://localhost:8000/versions/v0.1b.1/` öffnen. Die 3D-Darstellung
benötigt die extern geladene 3Dmol-Bibliothek und WebGL; die Sequenzfunktionen
führen keine externe Berechnung aus. Details zu den Tests stehen unter
[tests/README.md](tests/README.md).

Das Original des Commits `f537b61d36a2bd75c004eeb92294e23b27c2e694` ist unter
`versions/original-f537b61/index.html` bytegleich erhalten. Auch die geprüfte
Datei `versions/v0.1b.1/index.html` bleibt unverändert. Die Freigabe vom
30.11.2026 ist im Abnahme- und Prüfprotokoll dokumentiert. Weitere Revisionen
werden wieder gesondert vorbereitet und vor Veröffentlichung vom Autor geprüft.

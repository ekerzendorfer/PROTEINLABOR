# Übergabe an den Artikelchat – PROTEINLABOR V0.1b.3

**Stand: 1. Dezember 2026. Zur Weitergabe durch den Autor.**

## Freigegebener Stand

Der Autor hat die gezielte Nachprüfung abgeschlossen und ausdrücklich bestätigt:
**„Korrektur 1: 1–5 bestanden, V0.1b.3 freigegeben.“**
Freigegeben ist V0.1b.3 einschließlich Korrektur 1 zur Übernahme auf `main`.
Die zuvor abgenommenen Sequenz-, Import-, Tausch- und Kamerafunktionen bleiben
erhalten; dieser Schritt präzisiert den experimentellen Referenzkomplex in Station 5.

- [Öffentlicher Standardlink](https://ekerzendorfer.github.io/PROTEINLABOR/)
- [Unveränderte abgenommene Korrekturfassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/b6a600ebf3b8f2263dd2c27bd485adbe1c34656d/versions/v0.1b.3-c1/index.html)
- [Autoren-Nachprüfung](V0.1b.3_KORREKTUR1_ABNAHME.md), [Prüfprotokoll](V0.1b.3_KORREKTUR1_PRUEFUNG.md) und [Fachnachweis mit Primärquellen](v0.1b.3/SCIENCE.md)

## Fachlicher Kern für den Artikel

Untersucht wird die **experimentelle Röntgenstruktur 3HS4** der humanen
Carbonanhydrase II mit Acetazolamid. Die App wählt eindeutig **Proteinkette A,
AZM A701 und Zn A301** anhand der PDB-Autorenkennungen. Bindungstasche,
Kontaktzone, Abstandslinien und Ligandenzoom verwenden dieselbe aktive
AZM-Instanz. Die zusätzlichen AZM-Moleküle A702/A703 werden ausgeblendet.

Die Anwendung trennt drei Aussagearten: vorhandene experimentelle Koordinaten,
regelbasiert berechnete Abstände und in der Strukturdatei dokumentierte
Metallkoordination. Sie berechnet aus einer eingegebenen oder mutierten Sequenz
keine neue Faltung. ColabFold bleibt als freiwillige externe KI-Vertiefung
direkt erreichbar; eine automatische Sequenzübertragung findet nicht statt.

| Sichtbare Aussage | Bedeutung und Grenze |
|---|---|
| Kontaktzone bis 4 Å; Tasche bei 6 Å | Geometrische Auswahl von 11 beziehungsweise 19 Proteinresten um AZM A701 |
| Neun petrolfarbene, gestrichelte O/N-Verbindungen bis 3,5 Å | Berechnete Atomnähe; kein Nachweis von neun Wasserstoffbrücken |
| Vier violette, durchgehende Zn-Verbindungen | Dokumentierte Koordination zu His A94, His A96, His A119 und AZM A701 |

Die Referenzzuordnung unterscheidet **UniProt-Sequenzposition und PDB-Restnummer**.
Beispielsweise führt P00918 Lys126 zu 3HS4 Lys A127. Für die ersten drei
Sequenzpositionen fehlen modellierte Koordinaten; der 260-AS-Referenz stehen
257 modellierte Proteinreste gegenüber. Dieses kuratierte Mapping gilt für
3HS4/P00918 und ist kein allgemeines Alignment beliebiger Importdateien.
Quellen, vollständige Zuordnung und Abstände stehen im verlinkten Fachnachweis.

## Sichtbar abgenommene Bedienung

Cartoon, Cartoon plus Sticks und Ball&Stick verändern das sichtbare Protein
unterscheidbar, auch mit eingeschalteter Kontaktzone. Stilwechsel erhalten
Gesamt-/Taschenmodus und Kamera. AZM bleibt im Kugel-Stab-Stil, Zink erscheint
violett und ein ausgewählter Referenzrest orange.

Auf breiten Fenstern stehen Ansicht und Steuerung nebeneinander; im schmalen
Fenster folgen sie untereinander. Die Referenzrest-Steuerung befindet sich bei
der Molekülansicht. Rowan ist entfernt; ProteinsPlus und RCSB bleiben optional.
Der Autor bestätigte die reale Sichtprüfung einschließlich Farben, Linien,
Stilwechseln, Neustart, schmalem Fenster und **geöffnetem PNG-Export**.
Die 62 bestandenen technischen Prüfgruppen ergänzen diese Autorenprüfung;
sie ersetzen keine Prüfung der tatsächlich gerenderten Bildpixel.

## Grenzen und nächste Schritte

Geometrische Nähe bestimmt weder Bindungsstärke noch Wirkstoffwirkung.
Protonierungszustände, wasservermittelte Kontakte und Kristallsymmetrie gehören
nicht zur Auswertung. Es erfolgen weder Docking noch Mutantenfaltung oder Strukturfit.
Die gewünschte Proteindimmung wird als eigener Folgeschritt behandelt.
Hubname, Architektur und Forschungswege bleiben mit dem Autor abzustimmen.
COX-LAB bleibt im getrennten Entwicklungsstrang; die redaktionelle
Zusammenführung dieser Übergabe erfolgt durch den Autor.

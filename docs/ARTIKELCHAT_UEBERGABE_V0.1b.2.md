# Übergabe an den Artikelchat – PROTEINLABOR V0.1b.2

**Stand: 1. Dezember 2026. Zur Weitergabe durch den Autor.**

## Freigegebener Entwicklungsstand

Nach dem geführten Durchlauf und der gezielten Nachprüfung bestätigt der Autor:
**„Kamerakorrektur und Punkt 9 bestanden, V0.1b.2 freigegeben.“**
Damit ist V0.1b.2 einschließlich Kamerakorrektur 1 zur Übernahme auf `main`
freigegeben. Original und frühere Versionsstände bleiben erhalten.

- [Öffentlicher Zugang](https://ekerzendorfer.github.io/PROTEINLABOR/)
- [Unveränderte abgenommene Fassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/a5372e2bc24037adcc65be8979c6a4f53371bd9d/versions/v0.1b.2/index.html)
- [Autorenabnahme](V0.1b.2_ABNAHME.md) und [Prüfprotokoll mit Grenzen](V0.1b.2_PRUEFUNG.md)

## Was für den Artikel jetzt gesichert ist

Die geprüfte Sequenzarbeit aus V0.1b.1 wird um nachvollziehbare Strukturimporte
und einen vollständigen Rollentausch ergänzt. Beim Tauschen bleiben Sequenz,
FASTA, Herkunft, Strukturquelle und Kettenwahl zusammen; die Mutationsrichtung
wird umgekehrt. Ungültige neue Importe erhalten die zuvor gültige Quelle.

PDB- und unterstützte mmCIF-Dateien werden vor der Übernahme auf verwertbare
Proteindaten, Koordinaten und Modellgrenzen geprüft. Die Quellenkarten nennen
Format, Quelle, Ketten und modellierte Restfolge. Mehrere Modelle werden
kontrolliert abgewiesen; Ketten werden einzeln behandelt. Bei mehrdeutiger
Kettenzuordnung ist eine bewusste Auswahl erforderlich.

**Eine bestätigte Zuordnung bedeutet vollständige Gleichheit der modellierten
Kettensequenz mit der jeweiligen Eingabesequenz.** Sie bestätigt weder Herkunft
noch Qualität oder physikalische Richtigkeit des Modells. Fehlende Reste werden
nicht ergänzt; Teilsequenzen werden nicht automatisch ausgerichtet.

Die Kamerakopplung erhält die eigene Zentrierung beider Modelle und überträgt
Drehung sowie relative Vergrößerung. Die korrigierte Darstellung und Punkt 9
zu Wiederherstellung, Neustart und Fenstergröße sind vom Autor nachgeprüft.
Die technischen Prüfungen umfassen 45 bestandene Appgruppen; ihre Grenzen
und die ergänzende manuelle Sichtprüfung sind im Prüfprotokoll getrennt benannt.

## Geeigneter fachlicher Bezug: Sequenz und experimentelle Struktur

Die vollständige humane CA2-Referenz P00918 enthält 260 Aminosäuren. Die
geprüfte 3HS4-Struktur enthält in Kette A 257 modellierte Reste, entsprechend
P00918-Resten 4–260. Deshalb meldet die App keine vollständige Sequenzzuordnung.
Dieser Unterschied eignet sich für die Erklärung, dass eine experimentelle
Strukturdatei nicht zwangsläufig für jeden Sequenzrest Koordinaten enthält.
Details und Quellen stehen im [Fachnachweis](v0.1b.2/SCIENCE.md).

3HS4 lässt sich außerdem als ausdrücklich eigenständiger experimenteller
CA2–Acetazolamid-Referenzkomplex öffnen und wieder verlassen. Dabei entsteht
keine automatische Zuordnung zur eigenen Eingabe oder Mutantenfolge.

## Grenzen und weitere Zusammenarbeit

Eine Punktmutation erzeugt hier eine neue Sequenz. Die App berechnet keine
Faltung und keine Mutantenstruktur. ColabFold bleibt als freiwillige externe
Vertiefung direkt verlinkt; eine automatische Übergabe findet nicht statt.
Gemeinsame Rohansicht und Kamerakopplung führen keinen Strukturfit aus.
O/N-Abstandslinien belegen für sich keine Wasserstoffbrücken.

Eindeutige AZM-/Zn-Auswahl, Kontakte und kuratiertes 3HS4-Positionsmapping sind
für V0.1b.3 vorgesehen; die verbesserte Oberflächenführung folgt gesondert.
GEN-LAB ist bereits abgenommen. Name, Architektur und Forschungswege des Hubs
im bestehenden [GEN-PROTEINWERKSTATT-Repository](https://github.com/ekerzendorfer/GEN-PROTEINWERKSTATT)
werden mit dem Autor abgestimmt. COX-LAB bleibt im eigenen Entwicklungsstrang;
dort wurden in diesem Schritt keine Änderungen vorgenommen. Die redaktionelle
Zusammenführung dieser Übergabe erfolgt durch den Autor.

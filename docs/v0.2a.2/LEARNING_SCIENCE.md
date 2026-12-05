# V0.2a.2 – fachlich-didaktischer Rahmen für den CA2-Lernweg

**Geprüft am 02.12.2026. Entwurfsrahmen, keine Autorenfreigabe.**

## Enger Umfang

Die verbindliche Erstanalyse und die Aufteilung von V0.2a sehen nach den drei
Arbeitsbereichen einen geführten CA2-Weg vor. Für diesen Schritt genügt eine
optionale Lernkarte mit vier Schritten und wenigen eigenen Notizen im Bereich
**Struktur & Funktion**. Die vorhandene experimentelle Referenz und ihre
Werkzeuge werden verwendet. Eigene Sequenz, Mutation und Vergleichsstrukturen
sind keine Voraussetzungen. Ein vollständiges Forschungsprotokoll, ein
Mutantenpaar, Strukturfit oder eine Dockingrechnung gehören nicht dazu.

## Vorschlag für die vier Lernschritte

| Schritt | Kurzer Text für Lernende | Handlung |
|---|---|---|
| **1. Orientieren** | „CA2 beschleunigt die reversible Umwandlung von Kohlenstoffdioxid und Wasser zu Hydrogencarbonat und H⁺. Du untersuchst eine experimentell bestimmte Struktur mit dem Hemmstoff Acetazolamid (AZM). Lade den Komplex und finde das Protein, AZM und das violette Zinkion.“ [1–2] | Den bestehenden geprüften Komplex ausdrücklich laden; Gesamtansicht betrachten und drehen. |
| **2. Vermuten** | „Wo könnte AZM die Arbeit des Enzyms beeinflussen? Formuliere eine kurze Vermutung zur räumlichen Anordnung, bevor du die Bindungsumgebung genauer untersuchst.“ | Ein freies Feld „Meine Vermutung“. Noch keine fertige Mechanismuserklärung. |
| **3. Untersuchen** | „Öffne die Umgebung von AZM, markiere His94 und zeige die Zn-Koordination. Welche Teile sind über die violetten Linien mit dem Zink verbunden? Halte zunächst nur fest, was du siehst und was die Legende aussagt.“ | 6-Å-Tasche, His94-Markierung, dokumentierte Koordination; ein freies Feld „Meine Beobachtung“. |
| **4. Begründen** | „Vergleiche deine Vermutung mit deiner Beobachtung und dem Fachwissen. Formuliere eine begründete Erklärung und nenne eine Aussage, die dieses Bild allein nicht erlaubt.“ | Kurze, bewusst eingeblendete Einordnung; ein freies Feld „Meine Begründung und ihre Grenze“. |

**Einordnung für Schritt 4:** In dieser Referenz koordinieren drei Histidine
und der Sulfonamid-Stickstoff von AZM das Zn. Die Literatur erklärt die Hemmung
damit, dass AZM das für die Katalyse benötigte Zn-gebundene Wasser/Hydroxid
verdrängt. Der Ablauf dieser Verdrängung wird in der statischen Ansicht nicht
beobachtet. [1,3]

**Kompakte Modellgrenze:** „Die Ansicht zeigt eine experimentell bestimmte
Anordnung. Sie misst weder die Hemmstärke noch die Enzymaktivität und berechnet
keine Wirkung einer Mutation. Geometrische O/N-Nähe allein weist keine
Wasserstoffbrücke nach.“

Die Formulierung ist auf das vorhandene kuratierte Beispiel beschränkt. Es
wird kein allgemeiner Bindungsnachweis aus Abständen eingeführt.

## Drei geeignete Erkenntnisfragen

1. Welche räumliche Beziehung zwischen Protein, AZM und Zn stützt deine
   ursprüngliche Vermutung?
2. Was kannst du aus der Bedeutung der violetten Koordinationslinien ableiten,
   was aus einer kurzen petrolfarbenen O/N-Verbindung allein noch nicht?
3. Welche zusätzliche Untersuchung wäre nötig, um zu beurteilen, wie stark
   AZM die Enzymaktivität hemmt?

Die Antworten werden nicht automatisch als richtig oder falsch bewertet.
Leere oder kurze Notizen sind keine fachlichen Belege und dürfen nicht als
bestanden erscheinen. Orientierungshilfen dürfen die eigene Begründung
unterstützen, aber nicht als angebliches Ergebnis der Eingabe ausgegeben werden.

## Grenzen und Risiken für die Umsetzung

- **Gleiche Datenidentität:** immer 3HS4, Proteinkette A, AZM A701 und Zn A301.
  Das kuratierte Positionsmapping muss weiter gelten. Ein fremdes linkes
  Vergleichsmodell darf keine scheinbar passende CA2-Lernansicht erhalten.
- **His94:** Der geprüfte Partner ist HIS A94 NE2. Die beiden anderen
  Proteinpartner heißen HIS A96 NE2 und HIS A119 ND1; AZM A701 N1 ist der vierte
  Partner. Die bestehenden Nachweise und Daten bleiben maßgeblich. [3–4]
- **Keine Bewegungsbehauptung:** Ein einzelner inhibitorgebundener Datensatz
  zeigt weder eine zeitliche Bindung noch eine live berechnete Hemmung.
- **Keine Mutationsbehauptung:** H94N wird in diesem Weg nicht als automatisch
  erzeugte 3D-Variante gezeigt; ein vollständiger Funktionsverlust wäre keine
  zulässige Folgerung aus der Markierung.
- **Lernnavigation und Viewer trennen:** Vor/Zurück wechselt die Aufgabe und
  erhält Notizen und Ansicht. Ein ausdrücklich benannter Ansichtsknopf darf
  die Szene einstellen; der bloße Aufgabenwechsel soll die gerade erkundete
  Kamera nicht überschreiben. Freie Erkundung bleibt zugänglich.
- **WebGL-/Ladefehler:** Texte und Notizen bleiben zugänglich, fehlende
  Moleküldarstellung wird sichtbar gemeldet. Eine Ansicht darf erst nach
  tatsächlich erfolgreicher Herstellung als bereit bezeichnet werden.
- **Größe und Sprache:** Die Lernkarte sollte kurz bleiben und die gerade
  abgenommene große Molekülfläche nicht wieder verdrängen. Keine zusätzlichen
  umfangreichen Kontrolllisten oder dauerhaft offenen Erklärungsblöcke.

## Nachweise und erneuter Quellenabgleich

Die wissenschaftlichen Inhalte entsprechen dem bestehenden
[Fachnachweis V0.1b.3](../v0.1b.3/SCIENCE.md). Für den neuen Erklärungstext
wurden am 02.12.2026 außerdem die Originalarbeit, RCSB-Metadaten,
Originalkoordinaten und der maschinenlesbare UniProt-Eintrag erneut geöffnet.
Die UniProt-Weboberfläche lieferte nur eine JavaScript-Fallbackseite; der
offizielle Textendpunkt war lesbar.

1. Sippel et al. (2009), *High-resolution structure of human carbonic anhydrase
   II complexed with acetazolamide reveals insights into inhibitor drug
   design*. [Originalarbeit](https://pmc.ncbi.nlm.nih.gov/articles/PMC2765883/),
   [DOI](https://doi.org/10.1107/S1744309109036665).
2. [RCSB PDB 3HS4](https://www.rcsb.org/structure/3HS4): humane CA2,
   Röntgenbeugung, keine Mutation.
3. [Offizielle 3HS4-PDB-Datei](https://files.rcsb.org/download/3HS4.pdb),
   besonders `LINK` und `REMARK 620`; Koordinaten und Partner sind im
   bestehenden Fachnachweis unabhängig ausgewertet.
4. [UniProt P00918, offizieller Textendpunkt](https://rest.uniprot.org/uniprotkb/P00918.txt):
   humane Referenz und Zn-Bindungsstelle 94; abgerufen als Eintragversion 280
   vom 04.11.2026.

Die anschließende technische Umsetzung und die noch offene, separate
Autorenabnahme sind im [V0.2a.2-Prüfprotokoll](../V0.2a.2_PRUEFUNG.md)
dokumentiert. Dieser Rahmen verändert weder die freigegebene D1-App noch
ihre Fachselektoren oder Daten.

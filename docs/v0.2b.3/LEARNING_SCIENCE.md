# V0.2b.3 – fachlicher Rahmen für den H94N-Lernweg

**Geprüft am 05.12.2026. Fachlicher Umsetzungsrahmen, keine Autorenfreigabe.**

## 1. Umfang und Textentscheidungen

Der optionale Lernweg führt durch das bereits kuratierte Strukturpaar
**3HS4/2H4N** und den in V0.2b.2 geprüften starren Cα-Vergleich. Er erzeugt
keine Variante aus einer eingegebenen Sequenz und führt keine neue Rechnung
ein. Die bisherigen Einzelansichten, Selektoren und Rechenergebnisse bleiben
maßgeblich. Eine kleine globale Abweichung und lokale chemische Unterschiede
sollen gemeinsam beschrieben werden können, ohne daraus eine bestimmte
Aktivität oder Bindungsstärke abzuleiten.

Vier eigene Notizfelder trennen Vermutung, lokale Beobachtung, globalen
Vergleich und begründete Schlussfolgerung. Die neue fachliche Auflösung
erscheint in der Lernkarte erst in **Schritt 4**. Die Aufgaben davor geben
kein erwartetes Ergebnis vor. Die Notizen werden weder vorgefüllt noch als
richtig oder falsch bewertet. **Keine automatische Übernahme von RMSD oder
Paarzahl in die eigenen Notizen:** Lernende lesen die tatsächlich angezeigten
Werte selbst ab. Quellenangaben in einem kopierten Protokoll müssen als
Quellenangaben erkennbar bleiben und dürfen nicht als eigene Beobachtung
erscheinen.

Vor/Zurück wechselt die Aufgabe und erhält Notizen und Ansicht. Laden,
Fokussieren oder Überlagern sind ausdrücklich benannte Handlungen. Ein bloßer
Schrittwechsel löst sie nicht aus. Die folgenden Texte beschreiben den
fachlichen Inhalt; die endgültigen Schaltflächenbezeichnungen werden mit der
technischen Umsetzung abgeglichen.

## 2. Vier konkrete Lernschritte

| Schritt | Aufgabe für Lernende | Handlung und eigener Eintrag |
| --- | --- | --- |
| **1. Vermuten** | „H94N bedeutet: An Position 94 ersetzt Asparagin das Histidin. Welche Folgen könnte dieser Austausch für die Umgebung des Zinkions und für die Gestalt des Proteins haben? Halte zunächst deine eigene Vermutung fest.“ | Eigene Vermutung schreiben. Noch keine vorgegebene Lösung und keine automatische Strukturänderung. |
| **2. Lokal beobachten** | „Lade das geprüfte Paar und betrachte Position 94 in beiden Strukturen. Vergleiche die Form der Seitenketten und ihre Lage zum Zink. Was erkennst du unmittelbar in den Ansichten?“ | Paar ausdrücklich laden bzw. bestehende Ansichten verwenden; Position 94 ausdrücklich fokussieren. Lokale Beobachtung in eigenen Worten notieren. |
| **3. Rückgrat vergleichen** | „Öffne die Cα-Überlagerung. Wie liegen die Rückgratpunkte der beiden Modelle zueinander? Lies den angezeigten RMSD und die Zahl der Atompaare ab. Beschreibe, was dieser Vergleich zu deiner Vermutung beiträgt.“ | Bestehende Überlagerung bewusst öffnen; Beobachtung und bei Bedarf den tatsächlich angezeigten Wert selbst eintragen. Kein automatischer Ergebniseintrag. |
| **4. Begründen** | „Vergleiche deine Vermutung mit deiner lokalen und globalen Beobachtung. Nutze das Fachwissen zum Gegenprüfen. Formuliere eine begründete Schlussfolgerung und nenne eine Aussage, die dieses Strukturpaar allein nicht erlaubt.“ | Fachwissen bewusst lesen; eigene Begründung samt Grenze schreiben. Das kopierte Protokoll erhält die eigenen Notizen ohne ergänzte Musterantwort. |

### Fachwissen für Schritt 4: kompakter Kerntext

> Bei H94N wird Histidin an Position 94 durch Asparagin ersetzt. Histidin
> besitzt einen Ring mit zwei Stickstoffatomen; Asparagin eine Amidgruppe mit
> Sauerstoff und Stickstoff. So ändern sich Form und chemische
> Kontaktmöglichkeiten der Seitenkette. Die Strukturdateien dokumentieren am
> Zink unterschiedliche Koordinationspartner: bei Histidin einen
> Ringstickstoff, bei Asparagin den Sauerstoff der Amidgruppe. Auch die
> H94N-Struktur enthält gebundenes Zink. Das Cα-Gerüst ist zugleich insgesamt
> ähnlich: Für 257 verglichene Rückgratpunkte beträgt der RMSD nach Ausrichtung
> 0,293 Å. Diese Ähnlichkeit bedeutet nicht automatisch gleiche Funktion. Der
> Wert erfasst weder alle Atome noch Enzymaktivität oder Bindungsstärke. Beide
> Modelle enthalten gebundenes AZM und stammen aus unterschiedlichen
> Experimenten. Weitere Strukturunterschiede lassen sich deshalb nicht
> eindeutig allein der Mutation zuschreiben.

Die genaue Zuordnung der Koordinationspartner ist **Quellenwissen**, keine
von der App automatisch bestätigte Schülerbeobachtung. Atomnamen und
Abstände gehören in die Vertiefung, nicht als Voraussetzung in den kurzen
Lernauftrag. [1–5]

## 3. Feste Daten und dokumentierte Zn-Partner

Die [Kuratierung von V0.2b.1](../v0.2b.1/curation/README.md) und das
[Manifest](../../data/ca2-h94n-v1/manifest.json) bleiben verbindlich.
Verwendet werden die unveränderten Dateien des Datencommits
**2c3487e903fdf6184171ec57a42280d4e8241f16**. Der Lernweg bezieht sich auf
Kette A von 3HS4 mit AZM A701/Zn A301 und auf Kette A von 2H4N mit
AZM A264/Zn A262. Er ist unabhängig von eigenen Eingabesequenzen.

Die folgenden Abstände sind die auf zwei Dezimalstellen angegebenen
**LINK-Einträge der Original-PDBs**. Es handelt sich nicht um eine neue
Berechnung des Lernwegs. [1–4]

| Dokumentierter Partner | 3HS4 → ZN A301 | 2H4N → ZN A262 |
| --- | --- | --- |
| Rest 94 | HIS A94 **NE2**, 1,99 Å | ASN A94 **OD1**, 1,98 Å |
| Histidin 96 | HIS A96 NE2, 1,99 Å | HIS A96 NE2, 2,02 Å |
| Histidin 119 | HIS A119 ND1, 2,01 Å | HIS A119 ND1, 2,01 Å |
| AZM | AZM A701 N1, 1,94 Å | AZM A264 N1, 2,11 Å |

NE2 ist hier ein Stickstoff des Histidin-Imidazolrings; OD1 ist der Sauerstoff
der Asparagin-Carboxamidgruppe. Die Tabelle belegt die konkrete Zuordnung in
diesen Datensätzen. Sie beweist weder Bindungsenergien noch die Vollständigkeit
aller denkbaren Nachbarn. Vier LINK-Einträge allein begründen keine neue
Aussage über eine exakt tetraedrische Koordinationsgeometrie.

## 4. Herkunft und Bedeutung des Cα-RMSD

Der [Rechennachweis von V0.2b.2](../v0.2b.2/science/README.md) und sein
[numerischer Referenzdatensatz](../v0.2b.2/science/numeric-oracle.json)
liefern **0,2934184945251847 Å**, in der Ansicht **0,293 Å**, für
**257 Cα-Paare**. Diese Zahl ist ein geprüfter Projekt-Rechenwert und keine
von RCSB veröffentlichte Kennzahl.

Die Paare entsprechen den gemeinsam modellierten P00918-Positionen 4–260,
einschließlich Position 94, mit der festgelegten Auswahl gemeinsamer Atome
und Alternativlage A. Alle Paare zählen gleich; kein großer Abstand wird
entfernt. 2H4N wird starr gegen 3HS4 ausgerichtet: Drehen und Verschieben,
kein Verformen, Skalieren oder erneutes Andocken. Seitenketten, AZM und Zn
bewegen sich mit dem Modell, gehen aber nicht in das Cα-Fitkriterium ein.

Der RMSD beschreibt die Quadratwurzel des Mittels der quadrierten
verbleibenden Abstände. Einzelne Abstände können größer sein als der
Gesamtwert. Kameradrehung, Zoom und Darstellungsstil ändern ihn nicht.

## 5. Optionale Grenzen und zu vermeidende Fehlvorstellungen

- **Aminosäurecode:** H94N ersetzt Histidin durch Asparagin. Das N bezeichnet
  eine Aminosäure, kein N-Atom. Eine ganze Seitenkette ändert sich.
- **Lokale Chemie und globale Gestalt:** Eine Mutation bedeutet nicht
  automatisch eine andere gesamte Faltung. Ein ähnliches Cα-Gerüst bedeutet
  umgekehrt nicht identische Seitenketten oder gleiche Funktion.
- **Zn und Funktion:** Auch 2H4N enthält im gezeigten AZM-gebundenen Zustand
  Zn. Eine Zn–O-Koordination bedeutet nicht automatisch Inaktivität;
  vorhandenes Zn beweist keine unveränderte Zn-Affinität. Aus beiden Bildern
  folgt auch keine bestimmte AZM-Affinität oder Aktivitätszahl.
- **Unterschiedliche Experimente:** Beide Modelle sind AZM-gebundene
  Röntgenstrukturen. Sie unterscheiden sich unter anderem in Auflösung
  (1,10/1,90 Å), Kristallisations-pH (9/8) und Temperatur der Datenerfassung
  (100/287 K). Weitere beobachtete Differenzen können daher nicht eindeutig
  allein H94N zugeordnet werden. Die Auflösung ist kein einfacher Fehlerbalken
  pro Atom; ihr Vergleich mit dem RMSD ersetzt keinen Signifikanztest. [1–4,6]
- **Nähe und Wasserstoffbrücken:** Die vorhandenen O/N-Nähelinien zeigen
  Abstände. Geeignete Donor-/Akzeptorrollen und räumliche Ausrichtung müssen
  zusätzlich geprüft werden, bevor einzelne Wasserstoffbrücken zugeordnet
  werden. Der bestehende [Fachnachweis](../v0.1b.3/SCIENCE.md) bleibt maßgeblich.
- **Keine automatische Lösung:** Das Quellenpaar, seine Namen und der
  bekannte Referenzwert dürfen eine noch nicht selbst durchgeführte
  Beobachtung nicht als erledigt oder fachlich richtig erscheinen lassen.

### Quellenfalle: 1H4N ist nicht 2H4N

Die Primärarbeit von Lesburg et al. behandelt mehrere Varianten und
Strukturzustände. Die im Abstract diskutierte zweizähnige Tris-Koordination
bei H94N gehört zu **1H4N**, nicht zum hier betrachteten AZM-Komplex
**2H4N**. In der 2H4N-Datei ist kein Tris/TRS-Molekül modelliert.
Die Abstract-Aussage zur trigonal-bipyramidalen Geometrie darf daher nicht
ungeprüft als Beschreibung dieser Lernansicht übernommen werden. Der
Kuratierungsnachweis enthält die ursprüngliche 1H4N-Datei als Kontrolle. [5,7]

## 6. Primärquellen und Prüfumfang

1. [RCSB PDB 3HS4](https://www.rcsb.org/structure/3HS4): humane CA2 mit AZM,
   keine H94N-Mutation.
2. [Original-PDB 3HS4](https://files.rcsb.org/download/3HS4.pdb), insbesondere
   LINK, EXPDTA und REMARK 200; lokale unveränderte Datei im kuratierten
   Datensatz erneut gelesen.
3. [RCSB PDB 2H4N](https://www.rcsb.org/structure/2H4N): H94N-CA2 mit AZM.
4. [Original-PDB 2H4N](https://files.rcsb.org/download/2H4N.pdb), insbesondere
   LINK, EXPDTA und REMARK 200; lokale unveränderte Datei im kuratierten
   Datensatz erneut gelesen.
5. Lesburg, Huang, Christianson und Fierke (1997), Biochemistry 36,
   15780–15791: [Primärarbeit/PubMed](https://pubmed.ncbi.nlm.nih.gov/9398308/),
   [DOI 10.1021/bi971296x](https://doi.org/10.1021/bi971296x).
6. [Experimentelle Angaben 3HS4](https://www.rcsb.org/experimental/3HS4) und
   [2H4N](https://www.rcsb.org/experimental/2H4N); die Werte sind auch in den
   Original-PDBs und dem vorhandenen Rechennachweis dokumentiert.
7. [RCSB PDB 1H4N](https://www.rcsb.org/structure/1H4N) und die im bestehenden
   [Kuratierungsnachweis](../v0.2b.1/curation/README.md) enthaltene
   Originaldatei: Abgrenzung des Tris-Komplexes.

Der erneute fachliche Abgleich umfasst die vorhandene Kuratierung, den
B2-Rechennachweis, die originalen LINK-/Experimentangaben sowie die
RCSB-Einträge und den Primärartikelabstract. Er ist keine neue Browserprüfung
oder Autorenabnahme. Die App-Umsetzung wird anschließend gesondert gegen
diesen Rahmen geprüft.

## 7. Lesende Fachprüfung der B3-Umsetzung

Am 05.12.2026 wurden die neue Lernkarte und ihre Notiz-/Protokollfunktionen in
[versions/v0.2b.3/index.html](../../versions/v0.2b.3/index.html) lesend
gegengelesen. **Kein fachlicher Fehler festgestellt.** Dies bestätigt die
Texte und die erkennbare Trennung von Quellenwissen und eigenen Einträgen;
es ersetzt keinen Test der tatsächlichen Browserdarstellung.

- Schritt 1 nennt Ring und Amidgruppe als knappe chemische Starthilfe. Er
  verrät keine Koordinationszuordnung und gibt keine funktionelle Antwort
  vor. Die neue fachliche Auflösung mit den dokumentierten Partneratomen ist
  erst in Schritt 4 aufklappbar.
- Die Quellenzuordnung HIS A94 NE2 → Zn A301 und ASN A94 OD1 → Zn A262
  stimmt mit den Originaldateien überein. Sie wird ausdrücklich als
  überprüftes Quellenwissen bezeichnet, nicht als automatisch erkannte
  Schülerbeobachtung.
- Schritt 3 erklärt zutreffend, dass der angezeigte RMSD auch in der
  Detailansicht global bleibt. Seitenketten, AZM und Zink gehören nicht zu
  den Fitpunkten. Die Vertiefung benennt größere Einzelabweichungen und
  verhindert die Gleichsetzung von kleinem Cα-RMSD und gleicher Funktion.
- AZM-gebundene Zustände, unterschiedliche Experimente, keine gemessene
  Bindungsstärke sowie die Abgrenzung von 1H4N sind korrekt beschrieben.
- Die Protokollzusammenstellung enthält eigene Einträge und ausdrücklich
  bezeichnete Quelleninformationen. Leere Felder bleiben als fehlende eigene
  Notiz erkennbar. Sie erhält weder eine automatische RMSD-Musterzahl noch
  eine fachliche Bewertung; wiederhergestellte Notizen bestätigen keine
  aktuell geladene Szene.

Die empfohlene sprachliche Präzisierung ist im Begründungsfeld umgesetzt:
**„Meine Beobachtungen sprechen dafür, dass … Die Ansicht allein zeigt
nicht, ob …“**. Diese Hilfe lenkt unmittelbar zur Aussagegrenze und vermeidet
eine zusätzliche Aufgabe zur Versuchsplanung. Eine neue experimentelle
Untersuchung ist nicht Teil dieses Versionsschritts.

# V0.1b.3 – fachlicher Nachweis für den CA2–AZM–Zn-Referenzkomplex

**Prüf- und Abrufdatum: 1. Dezember 2026.** Dieser Nachweis beschreibt die
Referenzdaten und wissenschaftlichen Sollwerte des kleinen Versionsschritts
V0.1b.3. Er ist keine vorweggenommene Autorenabnahme der Anwendung. Die
technische Umsetzung und die sichtbare Bedienung werden separat geprüft.

## 1. Umfang und Aussagegrenzen

Die Untersuchung verwendet die experimentelle Röntgenstruktur **3HS4** und die
kanonische humane CA2-Sequenz **UniProt P00918**. Die RCSB-Struktur und die
Originalarbeit dokumentieren ein AZM im aktiven Zentrum sowie zwei weitere
AZM-Moleküle an der Proteinoberfläche. Eine neu eingegebene oder mutierte
Sequenz erzeugt weder diesen Komplex noch eine neue Faltung. [1–5]

V0.1b.3 soll die aktive Ligandeninstanz, ihre geometrische Umgebung, die
dokumentierte Zinkkoordination und die besondere Restnummerierung dieser
Referenz nachvollziehbar darstellen. Ein allgemeines Strukturalignment,
Docking, eine Energie- oder Wirkungsberechnung und eine automatische
Wasserstoffbrückenerkennung gehören nicht zu diesem Schritt.

Es werden drei Arten von Aussagen getrennt:

1. **Dokumentierte Koordination:** vier in 3HS4 ausdrücklich als
   Metallkoordination annotierte Zn–N-Verbindungen.
2. **Selbst berechnete Abstände:** euklidische Distanzen zwischen benannten
   Atomen der hinterlegten Koordinaten.
3. **Geometrische O/N-Nähe:** Atompaare unter einem gewählten Distanzgrenzwert;
   daraus folgt keine Klassifikation als Wasserstoffbrücke oder Bindungsstärke.

## 2. Quellen, unveränderte Eingabedaten und Prüfsummen

Die Dateien wurden am Prüftag erneut von den unten genannten offiziellen
Endpunkten abgerufen. Der PDB- und der FASTA-Hash stimmen mit dem früheren Audit
überein. Rohdateien werden durch Quellen und Prüfsummen identifiziert; die
JSON-Dateien in diesem Verzeichnis enthalten daraus abgeleitete Prüfdaten.

| Eingabe | SHA-256 |
|---|---|
| `3HS4.pdb` [2] | `318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb` |
| `3HS4.cif` [3] | `84e006ac301979de150f351fdc235a97ba73bffec8514dfe6c96447517da91d6` |
| `P00918.fasta` [4] | `74cc1e0de5c8488d747471c3b3f4d2c219bc0afbd3d324cc65e017a65209bf8b` |
| PDBe-Mappingantwort `mapping.json` [6] | `5c6d2781cb8c64ddbbadcb2fe8fba087fd63e3ba5dd8ec7155e5cdefef718c5a` |

Eine spätere Änderung einer Quelldatei ist kein Beweis eines Fehlers, verlangt
aber eine erneute Prüfung, bevor die hier festgehaltenen Sollwerte als
unverändert gelten. Die Anwendung darf unbekannte Dateien nicht aufgrund eines
passenden Dateinamens als diese kuratierte Referenz behandeln.

- [verified-reference.json](verified-reference.json): offizielle Quellen,
  Hashes, Referenzsequenz und alle 260 Zuordnungen zwischen Sequenzposition und
  modellierter PDB-Autorennummer.
- [verified-geometry.json](verified-geometry.json): vier Koordinationsabstände,
  Vergleich der drei AZM-Instanzen, 4-/6-Å-Umgebungen und neun geometrische
  O/N-Paare.

## 3. Eindeutige Auswahl von Protein, Ligand und Zink

Die folgenden Bezeichnungen verwenden die **PDB-Autorenkennung**. Sie ist von
den mmCIF-`label_*`-Kennungen zu unterscheiden. Das mmCIF enthält dieselben
Autorenkennungen; es verwendet für Nichtpolymerinstanzen eigene
`label_asym_id`-Werte. [2–3]

| Objekt | PDB-Autorenkennung | mmCIF `label_asym_id` | Bedeutung |
|---|---|---|---|
| CA2-Protein | Kette A | A | untersuchte Proteinkette |
| Zinkion | ZN A301, Atom ZN | B | Zn²⁺ im aktiven Zentrum |
| Acetazolamid | AZM A701 | D | aktiver Ligand dieser Referenz |
| weiteres Acetazolamid | AZM A702 | E | Oberflächenbindung |
| weiteres Acetazolamid | AZM A703 | F | Oberflächen-/Kristallkontakt |

**Pocket, Kontaktzone, O/N-Linien und Ligandenzoom müssen dieselbe einzelne
AZM-Instanz A701 verwenden.** Die Wahl des ersten Atoms einer unbestimmten
AZM-Liste ist keine fachliche Auswahlregel. Eine Auswahl aller Reste mit
`resn: "AZM"` vereinigt drei räumlich getrennte Umgebungen.

Die Originalarbeit benennt A701 als Ligand im aktiven Zentrum und A702/A703 als
zusätzliche Oberflächenmoleküle. Bei A703 beschreibt sie auch Kontakte zu einer
kristallographischen Symmetriekopie. Diese Kopie wird in der hier geprüften
einfachen Koordinatenauswertung nicht erzeugt. [5]

### Unabhängige geometrische Kontrolle der Instanzwahl

Für jedes AZM wurde der kleinste Abstand eines seiner Atome zu Zn A301
berechnet. Das stützt die konkrete Auswahl in dieser Referenz, ist aber kein
allgemeiner biologischer Bindungsnachweis für beliebige Strukturen.

| Ligand | Zn-nächstes Atom | berechneter Abstand |
|---|---|---:|
| AZM A701 | N1 | 1,940169 Å |
| AZM A702 | N1 | 17,307518 Å |
| AZM A703 | O1 | 16,620817 Å |

## 4. Dokumentierte Zinkkoordination

Die PDB-Datei enthält vier passende `LINK`-Einträge und die Partner in
`REMARK 620`. Das mmCIF führt dieselben vier Verbindungen unter
`_struct_conn.conn_type_id = metalc`. Die Koordinationsaussage stützt sich auf
diese Annotationen und die Originalarbeit; sie wird nicht allein aus einem
Distanzgrenzwert abgeleitet. [2–3,5]

| Zn A301 → Partner | Atom | selbst berechneter Abstand | Anzeige mit 2 Dezimalstellen |
|---|---|---:|---:|
| HIS A94 | NE2 | 1,991344 Å | 1,99 Å |
| HIS A96 | NE2 | 1,987306 Å | 1,99 Å |
| HIS A119 | ND1 | 2,013923 Å | 2,01 Å |
| AZM A701 | N1 | 1,940169 Å | 1,94 Å |

Die berechneten Werte stimmen nach Rundung mit den hinterlegten
`_struct_conn.pdbx_dist_value`-Werten überein. N1 ist der
Sulfonamid-Stickstoff des aktiven AZM. Die Primärarbeit beschreibt die vier
Zn–N-Partner als verzerrt tetraedrische Koordination. Die App muss daraus weder
die Protonierung berechnen noch eine Bindungsenergie ableiten. [3,5]

In der Darstellung sind diese vier Koordinationslinien von den rein
geometrischen O/N-Linien unterscheidbar zu halten. Die Zahl der ausgegebenen
Dezimalstellen beschreibt die Rechen-/Anzeigepräzision der Koordinaten, keine
experimentelle Messunsicherheit.

## 5. Geometrische Umgebung und O/N-Abstände

Die Berechnung verwendet die gespeicherte Proteinkette A und AZM A701, ohne
Symmetriekopien. Alternative Atomlagen werden wie im geprüften PDB-Parser auf
die leere bzw. A-Lage begrenzt. Ein Proteinrest gehört zur Umgebung, wenn
mindestens eines seiner Atome innerhalb des angegebenen Radius um mindestens
ein Atom von AZM A701 liegt; angezeigt werden anschließend ganze Reste.

| Radius | Zahl der Proteinreste | PDB-Autorennummern, Kette A |
|---|---:|---|
| 4 Å | 11 | 92, 94, 96, 119, 121, 131, 143, 198, 199, 200, 209 |
| 6 Å | 19 | 67, 91, 92, 94, 96, 106, 119, 121, 131, 141, 143, 197, 198, 199, 200, 201, 202, 207, 209 |

Die O/N-Anzeige umfasst ausschließlich O- oder N-Atome des aktiven Liganden
und der Proteinkette A mit Abstand **≤ 3,5 Å**. Daraus ergeben sich neun Paare:

| AZM A701 | Proteinatom | berechneter Abstand |
|---|---|---:|
| N1 | HIS A94 NE2 | 3,260 Å |
| N1 | HIS A96 NE2 | 3,272 Å |
| N1 | HIS A119 ND1 | 3,311 Å |
| N1 | THR A199 OG1 | 2,825 Å |
| N2 | THR A200 OG1 | 3,065 Å |
| N3 | THR A200 OG1 | 2,894 Å |
| O1 | THR A199 N | 2,954 Å |
| O2 | HIS A94 NE2 | 3,472 Å |
| O3 | GLN A92 NE2 | 3,097 Å |

Diese Liste ist eine eigene Distanzberechnung, keine Liste von neun
Wasserstoffbrücken. Unter anderem liegen N1 und die drei histidinen
Koordinationspartner räumlich nahe, weil sie dasselbe Zink koordinieren.
Donor-/Akzeptoreigenschaften, Protonierung und X–H···Y-Winkel werden nicht
ermittelt. Die IUPAC-Empfehlung verlangt Evidenz für die
Wasserstoffbrückenbildung; eine kurze O/N-Distanz allein erfüllt das nicht. [7]

Geeigneter sichtbarer Text:

> Geometrische O/N-Abstände ≤ 3,5 Å. Nähe allein weist keine Wasserstoffbrücke
> nach. Zn-Koordination wird gesondert dargestellt.

**Wasser und Glycerol sind nicht Teil dieser proteinbezogenen Kontaktliste.**
Die Originalarbeit beschreibt zusätzliche Kontakte mit diesen Komponenten.
Die vereinfachte Appansicht ist daher keine vollständige Analyse sämtlicher
Wechselwirkungen. Auch Kristallsymmetrie und Protonierungszustände werden hier
nicht analysiert. [5]

### Kontrolle mit dem tatsächlich eingesetzten Parser

Die Selektion wurde zusätzlich mit `GLModel` des gepinnten **3Dmol 3.0.0**
ausgeführt. Der Build hat SHA-256
`a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053`.
Die Ergebnisse stimmen mit der unabhängigen PDB-Auswertung überein:
122 Proteinatome aus 11 Resten bei 4 Å, 229 Atome aus 19 Resten bei 6 Å und
neun O/N-Paare unter dem genannten Grenzwert. Das ist eine Parser-/Selektions-
und keine visuelle WebGL-Prüfung.

Zwei konkrete Implementierungsdetails wurden dabei festgestellt:

- Das Zinkatom besitzt `elem: "Zn"`, aber `atom: "ZN"` und `resn: "ZN"`.
  `elem: "ZN"` trifft im geprüften Build kein Atom.
- Der leere PDB-Insertionscode liegt hier als einzelnes Leerzeichen vor.
  Kennungen sind vor dem Vergleich entsprechend zu normalisieren.

## 6. Exaktes, ausdrücklich kuratiertes Positionsmapping

`_struct_ref_seq` ordnet die 260 Polymerpositionen von 3HS4 den Positionen
1–260 von UniProt P00918 zu. Die vollständige Polymerfolge aus
`_pdbx_poly_seq_scheme.mon_id` stimmt buchstabengleich mit der frisch geladenen
P00918-FASTA überein. Die PDBe/SIFTS-Mappingantwort bestätigt Kette A,
UniProt 1–260 und Identität 1,0. Die Einzelzuordnung zu Autorennummern wurde aus
`_pdbx_poly_seq_scheme.auth_seq_num` entnommen, nicht aus den bloßen
Endpunkten der Mappingantwort errechnet. [3–4,6]

Die ersten drei Referenzpositionen M1/S2/H3 haben keine modellierten
Koordinaten. Ab Position 126 weicht die PDB-Autorennummerierung von der
Sequenzposition ab. Die vollständige Tabelle steht in
[verified-reference.json](verified-reference.json); `authorResidue: null`
bedeutet dort fehlende modellierte Koordinaten.

| UniProt P00918 | Rest | PDB-Autorenkennung |
|---:|---|---|
| 1–3 | Met / Ser / His | keine modellierten Koordinaten |
| 4–125 | jeweiliger Referenzrest | A4–A125, gleiche Nummer |
| 126 | Lys | A127 |
| 127 | Tyr | A128 |
| 128 | Gly | A129 |
| 130 | Phe | A131 |
| 197 | Leu | A198 |
| 198 | Thr | A199 |
| 199 | Thr | A200 |
| 208 | Trp | A209 |
| 260 | Lys | A261 |

Damit enthält die Struktur **257 modellierte Proteinreste**, entsprechend
P00918 4–260. Der Sprung über die Autorennummer 126 bedeutet keine zusätzliche
fehlende Aminosäure in dieser modellierten Restfolge. Für diesen konkreten
Datensatz lässt sich die Tabelle durch zwei Bereiche beschreiben: gleiche
Nummer für Positionen 4–125, Autorennummer = Position + 1 für 126–260.
**Diese Bereiche sind keine allgemeine Regel für importierte Dateien.**

Das kuratierte Mapping soll ausschließlich im geprüften
3HS4/P00918-Referenzkontext verfügbar sein. Es bestätigt keine beliebige
Mutantenstruktur. Die allgemeine exakte Sequenzprüfung aus V0.1b.2 und deren
Aussagegrenzen bleiben davon getrennt.

Geeignete Ausgaben sind beispielsweise „P00918: Lys126 → 3HS4: Lys A127“ und
für Positionen 1–3 „Für diese Position sind in 3HS4 keine Koordinaten
modelliert“. Ein Feld für eine **Sequenzposition** muss sichtbar von einem
Feld für eine **Restnummer der Struktur** unterschieden sein.

## 7. Reproduzierbare Methode

1. Die offiziellen Dateien [2–4] unverändert herunterladen und deren SHA-256
   gegen Abschnitt 2 prüfen.
2. In der PDB nur `ATOM`/`HETATM`-Zeilen auswerten. Festspalten lesen:
   Atomname 13–16, Altloc 17, Restname 18–20, Kette 22, Autorennummer 23–26,
   Insertionscode 27, x/y/z 31–38/39–46/47–54, Element 77–78.
3. Alternative Lagen auf leer/A begrenzen. Protein- und Ligandenmengen wie in
   Abschnitt 5 trennen. Alle ausgewerteten Koordinaten sind endliche Zahlen.
4. Für zwei Atome den euklidischen Abstand berechnen. Die vier annotierten
   Koordinationspartner getrennt auswerten. Für eine Restumgebung das Minimum
   über die Proteinatom–Ligandenatom-Paare des jeweiligen Restes verwenden.
5. Für O/N-Paare beide Elemente auf O/N begrenzen und `Abstand <= 3.5` prüfen.
   Es wird keine Winkel-, Protonierungs- oder Bindungsanalyse hinzugefügt.
6. Im mmCIF die Schleife `_pdbx_poly_seq_scheme` mit ihren Spaltenüberschriften
   lesen: `seq_id`, `mon_id`, `auth_seq_num`, `pdb_strand_id`, `pdb_ins_code`.
   Den Eintrag `?` bei `auth_seq_num` als fehlende modellierte Nummer behandeln.
7. Alle 260 `mon_id`-Werte über die kanonischen Drei-/Einbuchstabencodes
   übersetzen und mit P00918 vergleichen. Referenzbezug und Bereich separat
   anhand `_struct_ref_seq` und der PDBe/SIFTS-Antwort kontrollieren.
8. Die resultierenden Listen gegen die beiden beigefügten JSON-Dateien prüfen.

Die folgende kompakte Python-Auswertung reproduziert die geometrischen
Kernwerte aus der in Abschnitt 2 identifizierten PDB-Datei. Sie benötigt nur
die Python-Standardbibliothek; Aufruf nach Speicherung als Skript:
`python3 pruefen.py /pfad/zu/3HS4.pdb`.

```python
from pathlib import Path
from math import dist
import sys

atoms = []
for line in Path(sys.argv[1]).read_text().splitlines():
    if not line.startswith(("ATOM  ", "HETATM")):
        continue
    if line[16] not in (" ", "A"):
        continue
    atoms.append({
        "record": line[:6].strip(), "atom": line[12:16].strip(),
        "resn": line[17:20].strip(), "chain": line[21].strip(),
        "resi": int(line[22:26]), "icode": line[26].strip(),
        "elem": line[76:78].strip(),
        "xyz": [float(line[start:start + 8]) for start in (30, 38, 46)]
    })

distance = lambda a, b: dist(a["xyz"], b["xyz"])
protein = [a for a in atoms if a["record"] == "ATOM" and a["chain"] == "A"]
ligand = [a for a in atoms if
          (a["resn"], a["chain"], a["resi"]) == ("AZM", "A", 701)]
zinc = [a for a in atoms if
        (a["resn"], a["chain"], a["resi"], a["atom"]) == ("ZN", "A", 301, "ZN")]
assert len(ligand) == 13 and len(zinc) == 1
for resi, atom in ((94, "NE2"), (96, "NE2"), (119, "ND1"), (701, "N1")):
    partner = [a for a in atoms if
               (a["chain"], a["resi"], a["atom"]) == ("A", resi, atom)]
    assert len(partner) == 1
    print("Zn-Koordination", resi, atom, round(distance(zinc[0], partner[0]), 6))
for radius in (4, 6):
    residues = sorted({a["resi"] for a in protein
                       if min(distance(a, b) for b in ligand) <= radius})
    print("Umgebung", radius, len(residues), residues)
pairs = [(a["atom"], b["resn"], b["resi"], b["atom"], distance(a, b))
         for a in ligand if a["elem"] in ("O", "N")
         for b in protein if b["elem"] in ("O", "N")
         if distance(a, b) <= 3.5]
print("Geometrische O/N-Paare", len(pairs))
for pair in pairs:
    print(pair)
```

Dieses Skript ist bewusst ein Nachweis für die benannte 3HS4-Eingabedatei,
kein allgemeiner PDB-/mmCIF-Importvalidator. Strukturvalidierung und
Benutzereingaben bleiben Aufgaben der App und ihrer eigenen Tests.

## 8. Wissenschaftliche Abnahmewerte der Anwendung

| Prüffall | Erwartung |
|---|---|
| Referenz laden | Protein A, aktive Auswahl AZM A701 und Zn A301 eindeutig benannt |
| Pocket 6 Å | genau 19 Proteinreste um A701, keine vereinigten A702/A703-Umgebungen |
| Kontaktzone 4 Å | genau die elf Reste aus Abschnitt 5 |
| Geometrische O/N-Anzeige | neun Paare, ausdrücklich ohne H-Brückenklassifikation |
| Zn-Koordination | vier dokumentierte Partner, Abstände 1,99/1,99/2,01/1,94 Å |
| Sequenzposition 126 bzw. 127 | Lys A127 bzw. Tyr A128 |
| Sequenzposition 1, 2 oder 3 | fehlende modellierte Koordinaten melden, keinen Ersatzrest markieren |
| Sequenzposition 260 | Lys A261 |
| Referenzkontext verlassen | kein weiter geltendes kuratiertes Mapping für fremde Daten |
| PNG und sichtbare Ansicht | gleiche ausgewählte Ligandeninstanz und unterscheidbare Linienbedeutung |

Die genauen Mengen gelten für die identifizierten Daten, die dokumentierte
Altloc-Auswahl und die angegebenen Grenzwerte. Sie belegen weder eine
vollständige Interaktionsliste noch ein Verhalten in Lösung oder einen Effekt
einer erzeugten Punktmutation.

## 9. Primärquellen

[1] RCSB PDB, 3HS4: <https://www.rcsb.org/structure/3HS4>

[2] Offizielle PDB-Koordinaten, einschließlich `LINK`, `REMARK 620` und
`REMARK 465`: <https://files.rcsb.org/download/3HS4.pdb>

[3] Offizielle PDBx/mmCIF-Daten, insbesondere `_struct_conn`,
`_struct_ref_seq`, `_pdbx_poly_seq_scheme` und `_atom_site`:
<https://files.rcsb.org/download/3HS4.cif>

[4] UniProt P00918: <https://www.uniprot.org/uniprotkb/P00918/entry>;
offizielle FASTA: <https://rest.uniprot.org/uniprotkb/P00918.fasta>

[5] Sippel et al. (2009), *High-resolution structure of human carbonic
anhydrase II complexed with acetazolamide reveals insights into inhibitor drug
design*, Acta Crystallographica F 65, 992–995:
<https://doi.org/10.1107/S1744309109036665>;
offener Volltext: <https://pmc.ncbi.nlm.nih.gov/articles/PMC2765883/>

[6] PDBe/SIFTS, UniProt-Mapping für 3HS4:
<https://www.ebi.ac.uk/pdbe/api/mappings/uniprot/3hs4>

[7] Arunan et al. (2011), *Definition of the hydrogen bond (IUPAC
Recommendations 2011)*, Pure and Applied Chemistry 83, 1637–1641:
<https://doi.org/10.1351/PAC-REC-10-01-02>;
offizielle PDF-Fassung:
<https://publications.iupac.org/pac/pdf/2011/pdf/8308x1637.pdf>

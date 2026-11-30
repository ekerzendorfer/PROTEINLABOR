# PROTEINLABOR V0.1b.1 – unabhängige fachliche Sollreferenz

Stand: 30.11.2026. Auftrag: enger Korrekturschritt für DNA-/Protein-/FASTA-Eingaben, Einzelmutation und die Erläuterungen H64P/H94N. Diese Datei dokumentiert **Sollwerte und Abnahmekriterien**, noch keine Abnahme einer fertigen V0.1b.1. Keine Appdatei wurde für diese Prüfung geändert.

Unabhängige Grundlage: NCBI Standardcode 1; für den CA2-Anfang die bereits separat heruntergeladene UniProt-Sequenz P00918. Die Referenz wird nicht aus dem App-`CODON`-Objekt erzeugt. Das bestehende Objekt war im ursprünglichen Audit in allen 64 Einträgen korrekt; hier werden sowohl die Zuordnungen als auch deren sichere Verwendung erneut geprüft.

## 1. Genaue Modusgrenzen

- DNA: codierender Strang, angegeben in 5′→3′-Richtung; Standardcode 1; Fragmentübersetzung in Leserahmen 1, beginnend mit der ersten normalisierten Base.
- Normalisiert werden ausschließlich Leerraum und ASCII-Kleinschreibung. Kein Entfernen ungültiger Zeichen, kein U→T, kein Komplementieren, keine Startcodonsuche, kein Spleißen und keine besondere Initiator-Umdeutung.
- `CTG` und `TTG` ergeben in diesem Fragmentmodus auch am Anfang **L**, nicht M. Ein ATG am Anfang und ein abschließender Stop sind für ein übersetzbares Fragment nicht erforderlich. Der Modus prüft keine vollständige biologische CDS.
- Vor der Übersetzung wird **die gesamte Eingabe** auf A/C/G/T geprüft, einschließlich eines möglichen Abschnitts hinter einem Stop. Unbekannte Codons werden nicht durch X ersetzt.
- Der erste in diesem Leserahmen gelesene Stop (`TAA`, `TAG`, `TGA`) beendet das Peptid. Ein Stop ist keine Aminosäure, wird nicht in die Peptidlänge gezählt und erscheint nicht als `*` in der nachfolgenden Protein-/FASTA-Sequenz.
- Protein/FASTA: genau eine nichtleere Sequenz aus den 20 kanonischen Restcodes `ACDEFGHIKLMNPQRSTVWY`. B/J/O/U/X/Z, Stopsterne, Lücken, Ziffern und Satzzeichen werden in diesem ausdrücklich eingeschränkten Modus zurückgewiesen. Dies ist eine App-Modusgrenze, keine Aussage, dass andere Protein-FASTA-Konventionen grundsätzlich unzulässig wären.
- Mutation: genau eine Substitution innerhalb der aktuellen validierten Sequenz. Ein von der Eingabe abweichender optionaler Ausgangsrest, ein ungültiger/mehrfacher Zielrest, eine Nichtänderung oder eine ungültige Position muss fehlschlagen.

**Großschreibung darf keine neue Sequenz erzeugen:** Vor einer allgemeinen Unicode-`toUpperCase()`-Operation das zulässige ASCII-Alphabet prüfen oder nur die zulässigen kleinen ASCII-Buchstaben normalisieren. Sonst würde z.B. `MßH` zu `MSSH` oder `MıH` zu `MIH`. Beide Eingaben müssen als ungültig scheitern. Leerraum darf entfernt werden; andere Zeichen dürfen weder entfernt noch in kanonische Reste umgedeutet werden.

## 2. Neue synthetische DNA-Demo: unabhängig bestätigt

```text
ATG TCT CAT CAC TGG GGT TAT GGT AAA CAT AAT GGT TAA
```

Normalisierte DNA:

```text
ATGTCTCATCACTGGGGTTATGGTAAACATAATGGTTAA
```

| Codonnummer | Basenpositionen | Codon | Ergebnis |
|---:|---|---|---|
| 1 | 1–3 | ATG | M / Met |
| 2 | 4–6 | TCT | S / Ser |
| 3 | 7–9 | CAT | H / His |
| 4 | 10–12 | CAC | H / His |
| 5 | 13–15 | TGG | W / Trp |
| 6 | 16–18 | GGT | G / Gly |
| 7 | 19–21 | TAT | Y / Tyr |
| 8 | 22–24 | GGT | G / Gly |
| 9 | 25–27 | AAA | K / Lys |
| 10 | 28–30 | CAT | H / His |
| 11 | 31–33 | AAT | N / Asn |
| 12 | 34–36 | GGT | G / Gly |
| 13 | 37–39 | TAA | Stop |

**Sollwerte:** 39 nt; 13 vollständige Codons einschließlich Stop; Peptid `MSHHWGYGKHNG`, Länge 12; `stopCodon="TAA"`; `stopPosition=37`; `stopCodonNumber=13`; `afterStop=""`; `remainder=""`.

Der direkte Vergleich mit den ersten zwölf Resten der 260-AS-Referenz P00918 ist identisch. Die DNA ist eine **synthetisch gewählte Codonfolge für den CA2-Anfang**, kein echtes CA2-Gen und keine vollständige CA2-CDS. Das künstlich direkt nach Rest 12 gesetzte TAA darf nicht als natürliche Termination des vollständigen CA2 dargestellt werden. Die volle CA2-Referenz und das 12-AS-Demofragment bleiben unterschiedliche Datensätze.

Geeigneter kurzer Hinweis: „Synthetisches DNA-Fragment: codiert die ersten 12 Aminosäuren von CA2 und einen künstlich gesetzten Stop. Kein echtes CA2-Gen.“

## 3. Eindeutige Stop-/Rest-Semantik

Die folgende disjunkte Aufteilung wurde mit dem implementierenden Hauptagenten abgestimmt und entspricht dem vereinbarten GENLAB-Prinzip:

- `stopPosition`: **1-basierte Basenposition des Stop-Anfangs**; ohne Stop kein numerischer Wert.
- `stopCodonNumber`: 1-basierte Nummer des Stopcodons im Leserahmen; ohne Stop kein numerischer Wert.
- `afterStop`: die **gesamte normalisierte DNA nach dem ersten Stop**, einschließlich gegebenenfalls 1–2 Schlussbasen. Sie wird nicht übersetzt.
- `remainder`: nur das unvollständige Endcodon von 1 oder 2 Basen, **wenn zuvor kein Stop aufgetreten ist**. Sobald ein Stop auftritt, ist `remainder` leer.
- Ohne Stop wird das Fehlen eines Stopcodons ausdrücklich angezeigt; dies ist im Fragmentmodus kein Übersetzungsfehler.

Damit gilt für jede gültige Eingabe mit Länge n:

```text
n = 3 × Peptidlänge
    + (Stop vorhanden ? 3 : 0)
    + Länge(afterStop)
    + Länge(remainder)
```

Insbesondere `ATGTAAGGGC` ergibt **M**, Stop TAA ab Base 4/Codon 2, `afterStop="GGGC"` und `remainder=""`. Die Schlussbase C gehört hier bereits zum Folgeabschnitt und darf nicht nochmals als separates Stück gezählt werden. Für den ersten Stop gilt außerdem `stopPosition = 3 × Peptidlänge + 1` und `stopCodonNumber = Peptidlänge + 1`.

Ein Ergebnis ohne Aminosäuren ist kein exportierbares Protein: Ein Stop am Anfang oder nur 1–2 Basen muss als solcher Fall verständlich angezeigt werden. Kein leerer FASTA-Record und kein Erfolg mit einer alten, unbemerkt weiterverwendeten Proteinsequenz.

## 4. Vollständige unabhängige 64-Codon-Prüfreferenz

Quelle: NCBI, „The Standard Code (transl_table=1)“, DNA-Schreibweise mit T. `*` ist hier ausschließlich der interne Referenzmarker für Stop.

```json
{
  "TTT":"F", "TTC":"F", "TTA":"L", "TTG":"L",
  "TCT":"S", "TCC":"S", "TCA":"S", "TCG":"S",
  "TAT":"Y", "TAC":"Y", "TAA":"*", "TAG":"*",
  "TGT":"C", "TGC":"C", "TGA":"*", "TGG":"W",
  "CTT":"L", "CTC":"L", "CTA":"L", "CTG":"L",
  "CCT":"P", "CCC":"P", "CCA":"P", "CCG":"P",
  "CAT":"H", "CAC":"H", "CAA":"Q", "CAG":"Q",
  "CGT":"R", "CGC":"R", "CGA":"R", "CGG":"R",
  "ATT":"I", "ATC":"I", "ATA":"I", "ATG":"M",
  "ACT":"T", "ACC":"T", "ACA":"T", "ACG":"T",
  "AAT":"N", "AAC":"N", "AAA":"K", "AAG":"K",
  "AGT":"S", "AGC":"S", "AGA":"R", "AGG":"R",
  "GTT":"V", "GTC":"V", "GTA":"V", "GTG":"V",
  "GCT":"A", "GCC":"A", "GCA":"A", "GCG":"A",
  "GAT":"D", "GAC":"D", "GAA":"E", "GAG":"E",
  "GGT":"G", "GGC":"G", "GGA":"G", "GGG":"G"
}
```

Unabhängige Kontrollzeile für kartesische Reihenfolge `TCAG × TCAG × TCAG`:

```text
FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG
```

Kontrollen: genau 64 eindeutige Schlüssel; sämtliche A/C/G/T-Tripel vorhanden; 61 AS-Codons und genau die drei Stopcodons TAA/TAG/TGA; 20 unterschiedliche AS-Codes. Häufigkeiten: A4 C2 D2 E2 F2 G4 H2 I3 K2 L6 M1 N2 P4 Q2 R6 S6 T4 V4 W1 Y2, dazu 3 Stops.

**Testdurchführung für alle 64 Codons:** Für jedes Referenzcodon `c` die DNA `ATG + c + GCT` einzeln übersetzen. Bei einem AS-Codon mit Referenzrest `a` lautet das Peptid `M + a + A`, kein Stop/Folgeabschnitt/Rest. Bei einem Stopcodon lautet das Peptid `M`, Stop ab Base 4/Codon 2, `afterStop="GCT"`, `remainder=""`. So werden auch alle drei Stops tatsächlich erreicht. Eine einzige lange DNA aus allen 64 Codons wäre als Übersetzertest ungeeignet, weil die Übersetzung bereits am ersten Stop endet.

## 5. Kurze DNA-Prüffälle

In den folgenden Tabellen sind `\n`, `\t` und `\r` echte Steuerzeichen im Testinput. `—` bedeutet kein Stop, `""` die leere Zeichenfolge.

| ID | DNA-Eingabe | Peptid | Stopcodon; Base; Codonnummer | afterStop | remainder |
|---|---|---|---|---|---|
| D01 | neue Demo aus Abschnitt 2 | MSHHWGYGKHNG | TAA; 37; 13 | `""` | `""` |
| D02 | ` atg\tGcc\n` | MA | — | `""` | `""` |
| D03 | `GCTATG` | AM | — | `""` | `""` |
| D04 | `CTGTTG` | LL | — | `""` | `""` |
| D05 | `ATGTAA` | M | TAA; 4; 2 | `""` | `""` |
| D06 | `ATGTAGGCT` | M | TAG; 4; 2 | GCT | `""` |
| D07 | `ATGTGAGCT` | M | TGA; 4; 2 | GCT | `""` |
| D08 | `ATGTAAGGGC` | M | TAA; 4; 2 | GGGC | `""` |
| D09 | `ATGTAAAC` | M | TAA; 4; 2 | AC | `""` |
| D10 | `ATGTAATAGGCT` | M | TAA; 4; 2 | TAGGCT | `""` |
| D11 | `ATGG` | M | — | `""` | G |
| D12 | `ATGGC` | M | — | `""` | GC |
| D13 | `ATGGCTA` | MA | — | `""` | A |
| D14 | `TAAATG` | `""` | TAA; 1; 1 | ATG | `""` |
| D15 | `AT` | `""` | — | `""` | AT |

D14/D15 sind keine geeigneten Protein-/FASTA-Ausgaben. Für D15 ist auch eine kontrollierte Fehlermeldung „kein vollständiges Codon; Rest AT“ zulässig, solange keine Basen still verworfen und keine alten Proteinwerte als neues Ergebnis ausgegeben werden.

| ID | Ungültige Eingabe | Erwartung |
|---|---|---|
| D16 | leer oder nur Leerraum | Fehler: keine DNA |
| D17 | `ATGNGC` | Fehler wegen N, kein MX und kein um ein Zeichen verkürztes Fragment |
| D18 | `AUGGCC` | Fehler wegen U; kein stilles U→T |
| D19 | `ATG-GCC`, `ATG1GCC`, `ATG.GCC` | jeweils Fehler; nichts löschen |
| D20 | `ATGTAA?`, `ATGTAAN` | jeweils Fehler trotz zuvor vorkommendem Stop |
| D21 | `>dna\nATGGCC` | Fehler in diesem DNA-Rohsequenzfeld; Header nicht als DNA säubern |
| D22 | `ATG\u200BGCC` mit echtem U+200B | Fehler: unsichtbares Nicht-Leerraumzeichen, kein stilles Entfernen |

Bei allen gültigen Fällen müssen Längenbilanz und Stop-Positionsformeln aus Abschnitt 3 stimmen. Bei ungültiger Eingabe gibt es kein neues Teilresultat und keine neue FASTA-/Mutantenableitung. Fehlermeldungen sollen das störende Zeichen oder seine Eingabestelle verständlich benennen; für unsichtbare Zeichen ist ein Unicode-Codepunkt hilfreich.

## 6. Protein-/FASTA-Prüffälle

Einzeiliges/mehrzeiliges Rohprotein ist eine Sequenz. Beim FASTA-Format steht genau ein Header am Anfang; Folgezeilen gehören zu diesem einen Record. Ein zweiter Header wird zurückgewiesen, nicht mit dem ersten Record vereinigt. Headertext ist Metadatum und wird nicht als Aminosäurefolge geprüft. Ein Header im Rohprotein-Feld ist entweder nur über einen ausdrücklich gemeinsamen FASTA-Parser zulässig oder kontrolliert zurückzuweisen; er darf niemals in Sequenzreste verwandelt werden.

| ID | Eingabe | Soll |
|---|---|---|
| F01 | `ACDEFGHIKLMNPQRSTVWY` | genau diese 20 AS, Länge 20 |
| F02 | ` acd\tef\ngh ` | ACDEFGH, Länge 7 |
| F03 | `>demo\nMSHHWG\nYGKHNG\n` | ein Record, Header demo, Sequenz MSHHWGYGKHNG, Länge 12 |
| F04 | `>sp\|P00918\|CAH2_HUMAN description\r\nMSHH\r\nWGYGKHNG` | ein Record, Sequenz MSHHWGYGKHNG; Header bleibt Metadatum |
| F05 | `>a\nMA\n>b\nGH` | Fehler: zwei Records, niemals MAGH |
| F06 | `MA\n>a\nGH` | Fehler: Sequenzmaterial vor einem späteren Header, kein stiller Formatwechsel |
| F07 | leer, Leerraum oder `>demo\n` | Fehler: keine Proteinsequenz |
| F08 | `MAX`, `MAB`, `MAJ`, `MAO`, `MAU`, `MAZ` | jeweils Fehler im Modus „20 kanonische AS“ |
| F09 | `MA*`, `M*A`, `MA-`, `MA.`, `M1A`, `M?A` | jeweils Fehler; keine Entfernung/Abschneidung |
| F10 | `>demo\nMA\n;comment` | Fehler in diesem engen Modus; Kommentar nicht als Sequenz säubern |
| F11 | `MßH`, `MıH`, `MſH` | jeweils Fehler; keine Unicode-Umdeutung in kanonische Reste |

Ein leerer FASTA-Bezeichner (`>\nMA`) sollte eine kontrollierte Fehlermeldung erhalten; das ist eine bewusst strenge Parserentscheidung, keine biologische Aussage. Leerzeilen und Zeilenumbrüche dürfen als Leerraum behandelt werden. Der Import und der Export müssen dieselbe Sequenzvalidierung verwenden: `makeFASTA(..., "MA*")` darf nicht eigenmächtig einen anderen Datensatz erzeugen. Für jede akzeptierte Sequenz gilt beim Export/erneuten Import vollständige Sequenz- und Längengleichheit. Automatisches Zeilenumbrechen ist erlaubt.

## 7. Einzelmutations-Prüffälle

Grundsequenz S = `MSHHWGYGKHNG` (12 AS). 1-basierte Sequenzposition, unabhängig von jeder PDB-Autorennummerierung. Ausgangs- und Zielrest dürfen nach Entfernung äußeren Leerraums ASCII-klein geschrieben sein; innere Zeichen werden nicht gelöscht. Der optionale Ausgangsrest ist entweder leer oder exakt ein gültiger Rest.

| ID | Position; von; nach | Soll |
|---|---|---|
| M01 | `3; H; P` | MSPHWGYGKHNG, Länge 12, genau eine Differenz an Position 3 |
| M02 | `3; leer; p` | MSPHWGYGKHNG; tatsächlicher Ausgangsrest H wird festgestellt |
| M03 | `5; W; A` | MSHHAGYGKHNG, Länge 12 |
| M04 | `1; M; A` | ASHHWGYGKHNG, Länge 12 |
| M05 | `12; G; A` | MSHHWGYGKHNA, Länge 12 |
| M06 | `3; A; P` | Fehler: an Position 3 steht H, nicht A |
| M07 | `3; H; H` | Fehler: keine Änderung |
| M08 | `3; H; leer` oder Ziel `PP` | Fehler: Ziel muss genau ein Rest sein |
| M09 | Ziel `*`, X, B, J, O, U, Z, `-`, `1`, `A A` | jeweils Fehler |
| M10 | Ausgang `HH`, X oder `*` | Fehler, auch wenn der Zielrest gültig ist |
| M11 | Position 0, −1, 13, 64 oder 94 bei S | Fehler: außerhalb 1–12 |
| M12 | Position `2.5`, `NaN`, `Infinity`, leer | Fehler: keine gültige ganze Position |
| M13 | Position `3xyz` | Fehler: kein `parseInt`-Erfolg aus einem Teilstring |
| M14 | ungültige Grundsequenz `MSXH` | Fehler vor jeder Mutation; Sequenz nicht säubern |

Für die UI ist eine dezimale Ziffernfolge als Positionssyntax empfehlenswert; damit auch `3.0`, `3e0`, `0x3` und `+3` kontrolliert zurückweisen. Diese lexikalische Entscheidung ist strenger als die biologische Forderung „ganze Position“. Unabhängig davon sind `Number.isSafeInteger`, der geschlossene Bereich 1…Sequenzlänge und die Prüfung der **gesamten** Eingabe erforderlich. Führende Nullen müssen entweder bewusst erlaubt und eindeutig normalisiert oder bewusst zurückgewiesen werden; sie dürfen keine andere Position ergeben.

Bei jeder erfolgreichen Substitution prüfen: gleiche Gesamtlänge, genau eine geänderte Position, Zielrest an der angegebenen Stelle, alle übrigen Reste bitgleich zur normalisierten Grundsequenz. Erfolgt der Export aus FASTA, muss die Ausgangssequenz des tatsächlich gewählten Records verwendet werden. Eine fehlende oder ungültige WT-FASTA darf nicht unbemerkt durch eine andere noch gespeicherte Sequenz ersetzt werden.

Zusatzfälle mit der echten, validierten P00918-Referenz (260 AS):

- H64P: H an Position 64 wird P; Positionen 60–69 werden von `LNNGHAFNVE` zu `LNNGPAFNVE`; Gesamtlänge 260, genau eine Differenz.
- H94N: H an Position 94 wird N; Positionen 90–99 werden von `LIQFHFHWGS` zu `LIQFNFHWGS`; Gesamtlänge 260, genau eine Differenz.
- Dieselben Positionspresets am 12-AS-Demofragment müssen an der Bereichsprüfung scheitern; sie sind keine zulässigen Mutationen dieses Fragments.

## 8. Begrenzte fachliche Textkorrekturen

**H64P:** Das bisherige Versprechen „Prolin-Knick, oft lokal sichtbar“ entfernen. His64 hat in CA2 eine belegte Protonenshuttle-Rolle; in der verwendeten 3HS4-Referenz liegt es nicht in einem annotierten Helixsegment. Eine sichtbare Helixknick-Erwartung folgt daher nicht aus diesem Preset. Geeigneter Text: „H64P: Austausch am Protonenshuttle-Rest His64. Die Sequenzänderung allein zeigt noch keine Struktur- oder Funktionswirkung.“ Kein neues Mutantenmodell in V0.1b.1 erforderlich.

**H94N:** His94 ist ein direkter Zn-Ligand. Geeigneter Text: „H94N: Austausch eines Zn-koordinierenden Histidins. Eine veränderte Metallkoordination ist möglich; vollständiger Funktionsverlust folgt daraus nicht automatisch.“ Die vorhandene Primärarbeit zu Histidin→Carboxamid-Varianten und die experimentelle H94N-Struktur 2H4N stützen eine differenzierte Aussage; keine pauschale Inaktivitätsbehauptung ergänzen.

Die eingegebene Aminosäuremutation ist zunächst eine Sequenzhypothese. Eine noch unveränderte WT-Struktur darf nicht als neu berechnete Mutantenstruktur ausgegeben werden. Ein gut sichtbarer globaler Strukturunterschied ist kein notwendiges Merkmal einer funktionell relevanten Mutation.

## 9. Kompakte Abnahme für diesen Schritt

1. Alle 64 Codons mit unabhängiger Referenz aus Abschnitt 4; alle drei Stopfälle terminieren korrekt.
2. Neue DNA-Demo exakt 39 nt → 12 AS plus Stop; unabhängiger P00918-Präfixvergleich; sichtbar „synthetisch/kein echtes Gen“.
3. D02–D22: festes Leseraster, Stops/Positionen, disjunkte Folgeabschnitt-/Restangaben, Fehler auch nach Stop, keine stille Reparatur.
4. F01–F11: genau ein Datensatz, nur kanonische Reste, akzeptierte Sequenzen verlustfrei exportieren/erneut importieren.
5. M01–M14 sowie echte H64P/H94N-Referenzfälle: eine Substitution, richtige Position, Ausgangsrestprüfung, keine Längenänderung.
6. Sichtkontrolle der beiden Presettexte: kein H64P-Helixknickversprechen, kein garantierter H94N-Funktionsverlust.

Diese Liste ist die vorbereitete Soll-Abnahme. Sie sagt noch nicht, dass die neue Appimplementierung alle Fälle bestanden hat. Ausrichtung, AZM-Instanzselektion, PDB-Sequenznummerierung und B-Faktor/pLDDT bleiben außerhalb dieses engen Implementierungsauftrags.

## 10. Notwendige Primärquellen

- NCBI Standardcode 1: https://www.ncbi.nlm.nih.gov/Taxonomy/Utils/wprintgc.cgi#SG1 — am 30.11.2026 erneut geöffnet; maßgeblich sind die AAs-/Base-Zeilen. Der dort gesondert beschriebene Initiationsmechanismus wird im Fragmentmodus nicht angewandt. Webref: `turn591070750view0`.
- UniProt P00918: https://www.uniprot.org/uniprotkb/P00918/entry ; unabhängige Rohsequenz https://rest.uniprot.org/uniprotkb/P00918.fasta — vorhandene Quellenkopie `protein-audit/P00918.fasta`, SHA-256 `74cc1e0de5c8488d747471c3b3f4d2c219bc0afbd3d324cc65e017a65209bf8b`.
- His64-Protonenshuttle: Duda et al. (2001), https://doi.org/10.1021/bi002295z ; zugehörige experimentelle Referenz https://www.rcsb.org/structure/1G0F . Der konkrete Nicht-Helix-Befund stammt aus den bereits geprüften HELIX-/SHEET-Records von https://files.rcsb.org/download/3HS4.pdb .
- H94N: Lesburg et al. (1997), https://doi.org/10.1021/bi971296x ; experimentelle Struktur https://www.rcsb.org/structure/2H4N .

Die vorhandenen Primärquellen zur Mutationsbiologie werden weiterverwendet. Für diesen engen Schritt wurden keine neuen Forschungswege, Modelle oder Repositoryänderungen eingeführt.

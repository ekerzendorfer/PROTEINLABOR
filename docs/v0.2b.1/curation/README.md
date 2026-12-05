# Fachprüfung des CA2/H94N-Strukturpaars

**Geprüft am 5. Dezember 2026. Ergebnis: 3HS4 und 2H4N sind für den ersten experimentellen CA2/H94N-Vergleich geeignet.** Beide Strukturen enthalten humane Carbonanhydrase II mit Acetazolamid (AZM). Die Anzeige dient der Untersuchung von Sequenz, Struktur und unterschiedlichen Atomgruppen. Sie liefert keine Messung der Enzymaktivität und keinen isolierten Nachweis eines Mutationseffekts.

Diese Kuratierung bereitet V0.2b.1 vor. Sie beinhaltet weder eine geometrische Überlagerung noch eine RMSD-Berechnung und ersetzt keine Autorenabnahme der Anwendung.

## Fixierte Dateien und Reproduktion

Die Laufzeitdateien liegen unter [`data/ca2-h94n-v1`](../../../data/ca2-h94n-v1/):

| Datei | Herkunft | Bytes | SHA-256 |
|---|---|---:|---|
| `3HS4.pdb` | [RCSB-Original](https://files.rcsb.org/download/3HS4.pdb) | 436185 | `318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb` |
| `2H4N.pdb` | [RCSB-Original](https://files.rcsb.org/download/2H4N.pdb) | 202905 | `7ed9d71f2028945818e2cea210d3da2713859c8fd2924ba3f46885e32bba6067` |
| `manifest.json` | deterministisch aus den beigefügten Belegen erzeugt | variabel mit Schema | wird mit `--check` vollständig rekonstruiert |

**Die beiden PDB-Originaldateien wurden byteidentisch übernommen.** Es wurden keine Atome, Alternativpositionen, Wasser, Liganden, Kopfzeilen oder Koordinaten entfernt oder verändert. Erst die Anzeige wählt die geprüften Bestandteile aus.

Im Unterordner [`sources`](sources/) sind unveränderte mmCIF-Dateien, die ursprünglichen RCSB-Polymer-API-Antworten, die UniProt-FASTA und die ursprüngliche PDB-Datei 1H4N als Tris-Kontrolle enthalten. `P00918-reference.json` ist ein gekennzeichneter Auszug der UniProt-JSON-Antwort: Identität, Sequenzversion, vollständige Sequenz und die für diese Prüfung benötigten Annotationen. Download-URL, Bytezahl und SHA-256 des vollständigen ursprünglichen UniProt-JSON sind im Auszug vermerkt. Der große Gesamteintrag ist nicht zusätzlich gespeichert.

[`source-index.json`](source-index.json) enthält für jede beigefügte Quelldatei den Repository-Pfad, Download-URL, Bytezahl und SHA-256. Die Downloadzeitpunkte wurden aus den unmittelbar nach dem abgeschlossenen Download geschriebenen Originaldateien vor dem Kopieren erfasst; sie sind als UTC-Zeit auf Sekunden angegeben. `checkedOn` ist der tatsächliche Prüfungstag. Eine spätere erneute Ausführung ändert diese historischen Angaben nicht.

Die Prüfung benötigt nur Python 3 mit Standardbibliothek und keinen Netzzugriff:

```bash
python docs/v0.2b.1/curation/curate.py --check
```

Der Befehl überprüft alle Quellenprüfsummen, rekonstruiert das Manifest und vergleicht es vollständig mit der abgelegten JSON-Datei. Er schreibt nichts. Zum bewussten Neuerzeugen desselben Manifests:

```bash
python docs/v0.2b.1/curation/curate.py
```

Dieser zweite Befehl schreibt ausschließlich `data/ca2-h94n-v1/manifest.json`. HTML, Tests, PDB-Dateien und Fachbelege bleiben unverändert. Der verwendete kleine mmCIF-Leser verarbeitet die hier benötigten, fest geprüften Kategorien; er ist kein allgemeiner mmCIF-Import für beliebige Nutzerdateien.

## Identität und Sequenzabgleich

| Merkmal | 3HS4 | 2H4N |
|---|---|---|
| Protein | Humane CA2 | Humane CA2 mit H94N |
| Experiment | Röntgenbeugung | Röntgenbeugung |
| Auflösung | 1,10 Å | 1,90 Å |
| Koordinatenmodelle | ein Modell | ein Modell |
| Proteinkette, Autor / Label | A / A | A / A |
| Deponierte Sequenz | 260 AS | 259 AS |
| Bezug zur aktuellen P00918-Vollsequenz | Positionen 1–260, vollständig identisch | Positionen 2–260, ausschließlich H94N substituiert |
| Modellierte Proteinreste | 257 | 257 |
| Modellierte P00918-Positionen | 4–260 | 4–260 |
| Deponiert, ohne Koordinaten | M1, S2, H3 | S2, H3 |
| Nicht in der deponierten Sequenz enthalten | – | M1 |

Die Referenz ist **UniProt P00918, Sequenzversion 2, Länge 260**. Der vollständige Sequenzvergleich wurde mit der aktuellen SIFTS-Zuordnung in den RCSB-Polymerdaten gegengeprüft. 3HS4 stimmt mit der gesamten Referenzsequenz überein. Nach Zuordnung des Bereichs 2–260 in 2H4N bleibt genau eine Substitution: **H94N**. Das nicht deponierte Initiator-Methionin darf nicht als zweite gezielt eingeführte Mutation bezeichnet werden.

Primärdaten: [3HS4](https://www.rcsb.org/structure/3HS4), [2H4N](https://www.rcsb.org/structure/2H4N), [P00918 FASTA](https://rest.uniprot.org/uniprotkb/P00918.fasta), [aktuelle 2H4N-Polymer-/SIFTS-Zuordnung](https://data.rcsb.org/rest/v1/core/polymer_entity/2H4N/1). Die für diese Prüfung verwendeten Antworten liegen bei; spätere Änderungen des Online-Eintrags verändern die fixierten Belege nicht.

## Historische Nummerierungsfalle

Die aktuelle UniProt-Position, `label_seq_id` innerhalb der deponierten Kette und die Nummer im PDB-Koordinatensatz sind unterschiedliche Kennungen:

| Beziehung | 3HS4 | 2H4N |
|---|---|---|
| P00918-Position aus `label_seq_id` | gleich | `label_seq_id + 1` |
| PDB-Restnummer bis P00918-Position 125 | gleich der P00918-Position | gleich der P00918-Position |
| PDB-Restnummer ab P00918-Position 126 | P00918-Position + 1 | P00918-Position + 1 |

**Die Autorennummer 126 wird in beiden Dateien übersprungen; dabei fehlt keine Aminosäure.** Die Aminosäure an P00918-Position 126 ist als LYS A127 modelliert. P00918-Position 260 entspricht LYS A261.

Für die Mutation gilt eindeutig:

| Kennung | 3HS4 | 2H4N |
|---|---|---|
| Aktuelle P00918-Position | 94 | 94 |
| `label_seq_id` | 94 | 93 |
| PDB-Rest | HIS A94 | ASN A94 |

Die historischen Felder `DBREF`, `SEQADV`, `_struct_ref_seq` und `_struct_ref_seq_dif` in 2H4N verwenden eine ältere Datenbankzählung. Dort erscheint Datenbankposition 93 für die Mutationsstelle. **Diese historische Angabe darf nicht ungeprüft auf die aktuelle 260-AS-Sequenz P00918 angewandt werden.** Das Manifest verwendet stattdessen den vollständigen Sequenzabgleich, die aktuelle SIFTS-Ausrichtung und `_pdbx_poly_seq_scheme`. Es enthält eine explizite Zuordnung für jeden modellierten Rest; die Anwendung muss keine Nummern durch eine ungeprüfte Offsetannahme erraten.

## Ausgewählte Komponenten und Ausschlüsse

| Datensatz | Komponente | PDB-/`atom_site.auth`-Kennung | `label_asym_id` | Behandlung |
|---|---|---|---|---|
| 3HS4 | Protein | A | A | anzeigen |
| 3HS4 | aktives Zn | ZN A301 | B | anzeigen |
| 3HS4 | Glycerol | GOL A400 | C | ausblenden |
| 3HS4 | aktives AZM | AZM A701 | D | anzeigen |
| 3HS4 | zusätzliches AZM | AZM A702 | E | ausblenden |
| 3HS4 | zusätzliches AZM | AZM A703 | F | ausblenden |
| 2H4N | Protein | A | A | anzeigen |
| 2H4N | aktives Zn | ZN A262 | B | anzeigen |
| 2H4N | zusätzliches Zn | ZN A263 | C | ausblenden |
| 2H4N | aktives AZM | AZM A264 | D | anzeigen |

**Eine Auswahl allein mit `chain: A` wäre falsch**, weil auch weitere Liganden, Metalle und Wasser dieselbe Autorenkette tragen. Die sichtbare Auswahl muss aus den validierten Proteinatomen, der einen ausdrücklich ausgewählten AZM-Instanz und dem einen ausgewählten Zinkatom bestehen.

Das zusätzliche **ZN A263 in 2H4N** besitzt dokumentierte Verbindungen zu HIS A4 und HIS A64. Es ist nicht das AZM-gebundene Zink neben Rest 94. Ohne weitere Belege wird es weder als durch H94N entstandenes Metallzentrum noch als unwichtiger Artefakt bezeichnet. Es wird für den festgelegten Kernvergleich ausgeblendet.

Für 3HS4 gibt es eine weitere Metadatenfalle: `_pdbx_nonpoly_scheme.auth_seq_num` bewahrt für Zink und Glycerol ältere Bezeichnungen (262 bzw. 800). Maßgeblich für die vorliegenden Koordinaten sind **`atom_site.auth_seq_id` und die aktuelle PDB-Datei: ZN A301 und GOL A400**. Die `label_asym_id`-Zuordnung wurde direkt an den Atomen geprüft.

Wasser, weitere Komponenten, nicht gewählte alternative Atompositionen und kristallographische Symmetriepartner werden nicht in die Kernansicht aufgenommen. Die Originaldaten enthalten sie weiterhin. In 2H4N ist kein Tris/TRS-Molekül modelliert.

## Alternative Positionen und erwartete Atomzahlen

Die vereinbarten Parseoptionen lauten:

```json
{"keepH":false,"altLoc":"A","multimodel":false,"doAssembly":false}
```

`altLoc: "A"` meint die gemeinsame Menge aus Atomen ohne Alternativkennung und der Alternative A. Es werden keine alternativen A- und B-Positionen gleichzeitig als eine Molekülkonformation dargestellt. Beide Originaldateien besitzen ein Modell, keine Insertionscodes und keine Wasserstoff-/Deuterium-Atomdatensätze.

| Erwartete Zahl | 3HS4 | 2H4N |
|---|---:|---:|
| Alle ursprünglichen ATOM/HETATM-Datensätze | 2536 | 2110 |
| Atome nach festgelegter Alternativauswahl | 2494 | 2110 |
| Sichtbare Proteinatome | 2049 | 2046 |
| Ausgewählte AZM-Atome | 13 | 13 |
| Ausgewählte Zinkatome | 1 | 1 |
| Gesamte festgelegte sichtbare Auswahl | 2063 | 2060 |

2H4N hat keine Alternativpositionen, alle deponierten Atombelegungen sind 1,00. In 3HS4 besitzen zehn Proteinreste A/B-Alternativen: ILE22, LYS24, ASP34, LYS112, LYS133, SER152, SER166, GLU187, SER217 und GLU239. Die für den Vergleich relevanten Reste 94, 96 und 119 sowie aktives AZM und Zn sind in beiden Strukturen eindeutig und mit Belegung 1,00 modelliert.

3HS4 enthält 404 Wasser-Atompositionen, 2H4N 49. AZM A702/A703 in 3HS4 haben Belegung 0,70. Diese Unterschiede sind keine Messung unterschiedlicher Beweglichkeit oder Aktivität der beiden Proteine.

Die Differenz zwischen 2049 und 2046 Proteinatomen erklärt sich durch HIS→ASN (zwei schwere Seitenkettenatome weniger) sowie das in 2H4N nicht vorhandene terminale OXT. Sie bedeutet keine weitere Sequenzmutation.

## Dokumentierte Metallverbindungen

Die Verbindungen wurden aus `LINK`/`struct_conn` übernommen und gegen die Koordinaten nachgerechnet. Die Symmetriekennung lautet jeweils `1_555`; es wird kein Symmetriepartner für diese Auswahl benötigt.

| Partner | 3HS4 zu ZN A301 | 2H4N zu ZN A262 |
|---|---:|---:|
| Rest 94 | HIS94 NE2: 1,991 Å | ASN94 OD1: 1,980 Å |
| HIS96 NE2 | 1,987 Å | 2,022 Å |
| HIS119 ND1 | 2,014 Å | 2,008 Å |
| AZM N1 | AZM701: 1,940 Å | AZM264: 2,112 Å |

Am Rest 94 ist damit ein Stickstoffatom der Histidin-Seitenkette bzw. ein Sauerstoffatom der Asparagin-Seitenkette als Metallpartner dokumentiert. Die Tabelle definiert geprüfte Quelldaten, keine Bindungsenergien.

Vier deponierte Metallverbindungen belegen nicht, dass jeder andere Nachbar chemisch bedeutungslos ist. Beispielsweise liegt ein weiteres AZM-Sauerstoffatom in 2H4N ungefähr 2,88 Å vom ausgewählten Zn entfernt, ohne zusätzlichen `LINK`. Eine neue Aussage über die vollständige Koordinationsgeometrie wird daraus in V0.2b.1 nicht abgeleitet.

## Abgrenzung des Tris-Befunds

Die Originalarbeit von **Lesburg, Huang, Christianson und Fierke (1997)** behandelt mehrere Varianten und Strukturen. Der im Abstract diskutierte H94N-Komplex mit zweizähnig gebundenem Tris ist **1H4N**, nicht der AZM-Komplex **2H4N**.

Die beigefügte unveränderte [`sources/1H4N.pdb`](sources/1H4N.pdb) enthält TRS A263 mit zwei dokumentierten Zinkverbindungen (Tris N und O2). Die Laufzeitauswahl verwendet diese Datei nicht. Der Artikelabstract auf der 2H4N-Webseite darf deshalb nicht als Beschreibung sämtlicher Details gerade dieses Datensatzes gelesen werden.

Quellen: [Lesburg et al., PMID 9398308](https://pubmed.ncbi.nlm.nih.gov/9398308/), [DOI 10.1021/bi971296x](https://doi.org/10.1021/bi971296x), [RCSB 1H4N](https://www.rcsb.org/structure/1H4N).

## Grenzen des Vergleichs

Die beiden Strukturen stammen aus unterschiedlichen Studien. 3HS4 wurde bei Kristallisations-pH 9,0 und einer Beugungsmessung bei 100 K bestimmt; 2H4N bei pH 8,0 und 287 K. Auch Kristallisationszusätze, Auflösung und Verfeinerung unterscheiden sich. Beobachtete Strukturunterschiede können daher nicht vollständig und isoliert der Mutation zugeschrieben werden.

Experimentelle Funktionsmessungen in der Literatur berichten veränderte Aktivität und beeinträchtigte Zinkbindung bei entsprechenden Varianten. **Aus den hier gezeigten Bildern folgt weder vollständiger Funktionsverlust noch ein quantitativer Aktivitäts- oder Affinitätswert.** Die Zahl modellierter Alternativpositionen ist zwischen diesen Auflösungen ebenfalls kein unabhängiges Beweglichkeitsmaß. In dieser Revision werden zwei geprüfte experimentelle Komplexe geladen; eine rechnerische Überlagerung oder RMSD wird nicht behauptet.

Quellen: [Experimentelle Daten 3HS4](https://www.rcsb.org/experimental/3HS4), [experimentelle Daten 2H4N](https://www.rcsb.org/experimental/2H4N), [UniProt P00918](https://www.uniprot.org/uniprotkb/P00918/entry), [Sippel et al. zur Ausgangsstruktur 3HS4](https://pmc.ncbi.nlm.nih.gov/articles/PMC2765883/).

## Manifest-Schema für die Anwendung

`schemaVersion` ist 1. `reference` enthält `accession`, `sequenceVersion`, `length`, `sequence`, `sequenceSha256` und `sourceUrl`. Die beiden Datensätze sind unter `structures.wt` und `structures.h94n` benannt.

Je Struktur enthält das Manifest:

- `pdbId`, `file` (Dateiname relativ zum Datenordner), `sourceUrl`, `entryUrl`, `bytes`, `sha256`, `downloadedAtUTC` und `checkedOn`;
- `method`, `resolutionAngstrom`, `chain` und die festgelegten `parseOptions`;
- `deposited` mit Sequenzlänge, Referenzbereich, vollständiger deponierter Sequenz, nicht deponierten und deponierten, aber nicht modellierten Referenzpositionen;
- `modeled.count` und `modeled.mapping`, mit genau einem Objekt `{referencePosition, resi, icode, resn}` je modelliertem Rest; die leere Insertionskennung ist `""`;
- `expectedSubstitutions`: leer beim Ausgangskomplex, `{referencePosition:94, from:"H", to:"N"}` bei H94N;
- `sourceAtomRecordCount`, `expectedParsedAtomCount`, `proteinAtomCount` und `selectedAtomCount`;
- `ligand` mit exakter AZM-Instanz, Atomzahl und Zuordnung der 13 Atomnamen zu Elementen sowie `zinc` mit exakter Zn-Instanz;
- `exclusions` mit `water`, `waterAtomCountInSource`, `additionalComponents`, `alternativeLocations` und `symmetryMates`;
- `depositedMetalLinks` als geprüftes fachliches Herkunftsmerkmal, ohne automatische Folgerung zu Aktivität oder Bindungsstärke.

Die Anwendung kann aus diesem Manifest eine Konstante erzeugen und die PDBs von einem feststehenden Datencommit laden. Die Prüfungen dürfen dadurch nicht auf veränderliche Online-API-Antworten ausweichen. Vor der Übernahme sind Dateiprüfsummen und die tatsächlich geparsten Atom-/Restidentitäten zu kontrollieren; das sichtbare Protein, AZM und Zn sind aus den geprüften Atomen auszuwählen.

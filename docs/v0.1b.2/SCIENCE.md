# V0.1b.2 – fachliche Grenzen der Strukturprüfung

Stand: 30. November 2026. **Fachliche Prüfgrundlage und überprüftes Importmodul; noch keine Autorenabnahme des gesamten Kandidaten.** Ausgangspunkt ist die abgenommene V0.1b.1. Die anfänglichen Anforderungen stehen in Abschnitten 1–9, der tatsächliche Modulumfang und seine Prüfung in Abschnitt 11.

## 1. Empfehlung für den kleinen Schritt

V0.1b.2 soll drei getrennte Tatsachen sichtbar halten:

1. **Import:** Die Datei enthält lesbare, endliche Protein-/Peptidkoordinaten.
2. **Identität:** Die modellierte Restfolge einer konkret bezeichneten Kette ist mit der aktuellen Eingabesequenz exakt identisch, abweichend oder nicht vollständig prüfbar.
3. **Herkunft:** Dateiname/PDB-ID, Format, verwendetes Modell und Kette sowie experimentelle, vorhergesagte oder unbekannte Herkunft.

Ein erfolgreicher Parseraufruf beweist weder Proteininhalt noch Sequenzidentität, Strukturqualität oder experimentelle Herkunft. Eine gespeicherte Zuordnung zum aktuellen Datensatz dokumentiert den Arbeitskontext; sie ist selbst kein biologischer Identitätsnachweis.

Geeignete Formulierung für den positiven Identitätsfall: **„Modellierte Restfolge der Kette A stimmt exakt mit der aktuellen Sequenz überein.“** Daraus folgt noch keine geprüfte Zuordnung jeder Sequenzposition zur PDB-Autorennummer, keine richtige Faltung und kein Funktionseffekt.

## 2. Mindestprüfung des Imports

- Ein explizit unterstütztes Format verwenden. Die Dateiendung allein und eine Zeichenfolge `ATOM` irgendwo im Text genügen nicht.
- Mindestens ein tatsächlich geparstes Atom und nur endliche x/y/z-Koordinaten in den übernommenen Atomdaten. NaN, Infinity, HTML-Fehlerseiten, leere Atomlisten und reine Kopfzeilen erhalten keine Erfolgsmeldung.
- Protein-/Peptidinhalt separat erkennen: anerkannte Aminosäurereste und dazu passende Atomnamen/Elemente. `hetflag === false` bzw. `ATOM` allein genügen nicht, weil auch Nukleotide ATOM-Records besitzen. Wasser-, Salz-, Nukleinsäure- oder reine Ligandendateien sind keine Proteinimporte.
- Cα heißt Atomname `CA` mit Element **C**, nicht Calcium mit Element **Ca**. Ein Cα-Modell kann als solches importierbar sein; es darf nicht als vollständiges Atommodell bezeichnet werden. N/CA/C/O-Verfügbarkeit kann knapp mitgezählt werden, ohne für b.2 eine neue chemische Vollvalidierung zu verlangen.
- Modifizierte/ungeklärte Polymerreste nicht still löschen. Beispielsweise darf MSE nicht ohne ausdrücklich dokumentierte Regel als MET gelten und ein unbekannter Rest nicht aus der Folge verschwinden. In solchen Fällen bleibt die exakte Identitätsprüfung eingeschränkt.
- Die Prüfung erfolgt vor dem Ersetzen des bisherigen freigegebenen Viewer-Datensatzes. Ein fehlgeschlagener Import ergibt kein neues gültiges Modell. Falls das alte Modell erhalten bleibt, muss erkennbar sein, dass es weiterhin das alte ist.

„Protein-/Peptidatome vorhanden“ beschreibt die überprüfte Dateisemantik, nicht die Echtheit oder wissenschaftliche Qualität beliebig importierter Koordinaten.

## 3. Modelle, Ketten und Residuen

Die Identität eines Restes benötigt mindestens **Modell + Kette + Restnummer + Insertionscode**. Bei PDBx/mmCIF sind Autorennamen/-nummern und `label_*`-Kennungen auseinanderzuhalten. Die Autorenkennung muss keine positive, lückenlose Zahl sein. Eine leere Kettenkennung ist ebenfalls ein möglicher Dateifall und darf nicht still in Kette A umbenannt werden. [1–3]

- Modelle und Ketten niemals zu einer künstlichen langen Proteinsequenz zusammenkleben.
- Mehrere Modelle entweder mit eindeutig ausgewähltem und angegebenem Modell verarbeiten oder in dieser ersten Revision kontrolliert zurückweisen. Ein stilles Übereinanderlegen mehrerer NMR-Modelle darf keine Einzelstruktur vortäuschen.
- Mehrere Protein-Ketten einzeln prüfen. Eine exakte Übereinstimmung gilt nur für die benannte Kette; zwei identische Homomerkopien bleiben zwei Ketten. Keine Aussage, dass die gesamte Mehrkettenstruktur die monomere Eingabesequenz sei.
- Altloc-Atome desselben Restes sind keine zusätzlichen Sequenzreste. Die verwendete Konformerwahl muss deterministisch sein; widersprüchliche Restnamen an derselben Stelle sperren eine eindeutige Identitätsaussage.
- Restreihenfolge aus dem Polymer-/Dateikontext verwenden, nicht allein numerisch nach `resi` sortieren. Insertionscodes, negative Nummern und Nummerierungslücken dürfen keine Reste verschlucken.
- Synthetische Assemblies/Symmetriekopien nicht unbemerkt für die Sequenzprüfung mitvervielfachen.

## 4. Exakte Restfolge und unvollständige Struktur sind verschiedene Aussagen

| Befund | Sichere Aussage in b.2 |
|---|---|
| Eindeutige kanonische Restfolge einer ausgewählten Kette ist exakt gleich lang und buchstabengleich zur Eingabe | „Modellierte Restfolge exakt passend“, mit Modell/Kette und Restzahl |
| Weniger modellierte Reste als in der Eingabe | „Keine vollständige Identität der modellierten Restfolge nachgewiesen; unvollständige Kette möglich“ |
| Gleich lange eindeutig ermittelte Restfolge mit Abweichung | „Modellierte Restfolge weicht ab“; nicht als geprüfte Struktur dieser Variante übernehmen |
| Mehrere Ketten/Modelle, unbekannte Reste oder verlorene Kennungen verhindern eindeutige Prüfung | „Zuordnung ungeklärt“, keine grüne Identitätsbestätigung |
| Passender Dateiname, FASTA-Header, PDB-Titel oder gespeicherte Record-ID allein | Herkunft/Arbeitskontext, kein Sequenzbeweis |

Ein vorhandener SEQRES-/`entity_poly_seq`-Eintrag beschreibt die Polymersequenz, nicht automatisch die Menge tatsächlich modellierter Koordinaten. Beide Informationen dürfen getrennt berichtet werden. Wenn b.2 ausschließlich Atomdaten auswertet, lautet die Kennzahl **„modellierte Reste“** und nicht „vollständige Proteinlänge“. [4]

Für diesen kleinen Schritt genügt der exakte Vergleich. Ein allgemeines Alignment, automatisches Ergänzen fehlender Reste oder heuristisches Weglassen von Tags ist nicht erforderlich. Eine unvollständige Kette darf als unabhängige Referenz angezeigt werden, ohne sie als falsches Protein zu verwerfen oder als vollständig zugeordnet zu bestätigen.

Besonders wichtig für Varianten: Fehlt gerade die Mutationsstelle in den Koordinaten, kann die übrige Restfolge WT und Mutante nicht unterscheiden. Auch eine lange passende Teilfolge beweist dann keine Mutantenidentität.

## 5. Vorhandener realistischer Kontrollfall: 3HS4 / P00918

Die unveränderten Auditdaten wurden erneut gelesen:

- P00918: 260 Aminosäuren.
- 3HS4: eine Proteinkette A; 260 SEQRES-Reste, aber **257 modellierte Reste**. M1/S2/H3 fehlen laut REMARK 465.
- Die modellierte Restfolge entspricht exakt P00918-Resten 4–260.
- Bereits bekannte Nummerierungslücke: P00918-Lys126 steht als PDB-Lys127, P00918-Tyr127 als PDB-Tyr128. Der generische b.2-Import darf daraus keinen pauschalen Offset und keine Positionsgleichsetzung ableiten.

**Soll:** 3HS4 ist ein gültiger Proteinstrukturimport. Der bloße Vergleich der 257 Atomdatenreste mit der 260-AS-Eingabe liefert jedoch keine vollständige Sequenzidentität. Eine passende Rückmeldung wäre: „Kette A: 257 modellierte Reste; Eingabe: 260 AS. Vollständige Sequenzzuordnung nicht bestätigt.“ Die bekannte kuratierte 3HS4-Zuordnung bleibt dem separaten b.3-Schritt vorbehalten. [5]

Die von RCSB angegebene Atomzahl muss nicht identisch mit der nach Parserfiltern gezählten Atomzahl sein: Hydrogene und Altloc-Auswahl können die Darstellung verändern. Restzahlen und benannte Auswahl sind für diese Prüfung aussagekräftiger als ein ungeklärter Gesamtatomzähler.

## 6. Konkreter 3Dmol-Fallstrick: textuelles mmCIF

Die aktuellen Primärdokumente erläutern formatabhängige Parseroptionen; nicht jede Option wirkt bei jedem Format. [6] Zusätzlich wurde der schon im Audit verwendete reale Build unabhängig mit zwei kleinen mmCIF-Fällen ausgeführt:

```text
3dmol v3.0.0, Git 3.0.0-dirty
Commit b351517bb2616ae627ef35a3d4319a3694ee1f3d
SHA-256 07f31adf8c1ce44c46c3dcfbc46ed0a0d6b20d6ce170099c708b3c481a7f68df
```

**Reproduzierte Befunde:**

1. Zwei mmCIF-Reste mit `auth_seq_id=5`, aber Insertionscodes A/B und verschiedenen `label_seq_id`, kommen aus dem textuellen CIF-Parser beide als `resi=5` ohne `icode`, `rescode` oder `lresi` zurück. Die Rohdatei unterscheidet sie; diese Parseratome nicht mehr vollständig.
2. Zwei Atomgruppen mit `pdbx_PDB_model_num=1/2` landen trotz `{multimodel:true}` gemeinsam in einem Frame/Modell 0.
3. Der Formatname `mmcif` wird in diesem Build erst durch einen Format-Fallback als `cif` erkannt. Für diesen Parser ist `cif` der passende explizite Formatname.

**Folgerung:** Ein an sich guter Restschlüssel kann Informationen nicht zurückgewinnen, die der Parser zuvor verworfen hat. Ein konservativer b.2-Import muss mehrmodellige bzw. nicht eindeutig getrennte mmCIF-Daten anhand der Rohmetadaten sicher erkennen und korrekt handhaben oder kontrolliert ablehnen. Falls nur die Identitätsprüfung eingeschränkt ist, bleibt diese ausdrücklich ungeklärt. Ein gemischtes Mehrmodell-Atomfeld darf nicht als geprüftes Einzelmodell erscheinen.

Die Gegenprüfung muss mit der tatsächlich in b.2 ausgelieferten Bibliothek erfolgen. Der obige Befund ist versionsbezogen, keine Behauptung über jede zukünftige 3Dmol-Version. Die Onlinedokumentation allein ersetzt diesen Lauf nicht. [6–7]

Nachprüfung mit dem unten festgehaltenen Release-Build: Auch dort ergibt der direkte CIF-Parserlauf aus zwei Modellen einen Frame mit 32 statt getrennt je 16 Testatomen; die Insertionsfälle 2/2A erscheinen ohne `icode` beide als `resi=2`. Die im Importmodul vorgeschalteten Begrenzungen sind daher auch beim festen Build erforderlich.

## 7. Herkunft und Qualitätswerte

Eine lokale `.pdb`- oder `.cif`-Datei kann experimentelle Koordinaten oder eine Vorhersage enthalten. Ein Dateiformat und numerische Werte von 0 bis 100 bestimmen den Modelltyp nicht. Ein unbekannter Import erhält deshalb **„Herkunft/Modelltyp nicht verifiziert“**; vorhandene Dateimetadaten dürfen als solche ausgewiesen werden.

Experimentelle B-Werte beschreiben atomare Verschiebungsparameter. AlphaFold-Ausgaben können im selben Dateifeld pLDDT ablegen. b.2 braucht keine neue Konfidenzauswertung; es darf lediglich kein beliebiger `b`-Wert automatisch als pLDDT oder Strukturqualität ausgegeben werden. Ein B-Feld ohne verifizierte Semantik bleibt unbewertet. [8–9]

## 8. Tausch und Defaults: fachliche Erwartungen

Beim Tausch müssen Sequenz, FASTA, Provenienz und zugehöriger Strukturdatensatz samt Prüfstatus gemeinsam die Seite wechseln. Die ursprüngliche Quellenidentität bleibt erhalten. Eine Spaltenüberschrift „Mutante“ oder die neue Position im rechten Viewer macht eine Struktur nicht biologisch zu einer Mutante.

Wenn ein vorhandener Einzelaustausch neu relativ zur vertauschten Ausgangssequenz beschrieben wird, ist er umzukehren: H64P wird relativ zur neuen Ausgangssequenz **P64H**, H94N wird **N94H**. Ein erneuter Tausch stellt die ursprünglichen Datenbeziehungen wieder her. Alte Ladeantworten dürfen weder nach Tausch noch nach Defaults den neuen Kontext überschreiben.

## 9. Gezielte Abnahmefälle für den Kandidaten

1. Leerer Text, HTML-Fehlertext, Kopfzeile ohne Atome, nichtendliche Koordinaten: kein erfolgreicher Import.
2. Nur Wasser/Zn/Ligand und nur RNA/DNA-ATOM-Records: keine Proteinbestätigung.
3. Kleine kanonische Peptidkette mit endlichen Koordinaten: lesbar; bei exakter Restfolge nur die benannte Kette als passend markieren.
4. Gleiche Kette mit genau einem anderen Rest: nicht exakt passend; dieselbe Prüfung gegen die passende Mutantensequenz kann positiv werden.
5. Zwei Ketten mit je einem Teil der Zielsequenz: keine Bestätigung durch Zusammenkleben. Identische Homomere bleiben getrennt benannt.
6. Zwei Modelle und Insertionscodes: keine Vermischung bzw. kein Zusammenfallen; mmCIF-Fälle aus Abschnitt 6 ausdrücklich prüfen.
7. Altloc A/B desselben Restes: Restzahl nicht verdoppeln; widersprüchliche Identität sperrt exakte Zuordnung.
8. Unbekannter/modifizierter Polymerrest: kein stilles Weglassen und dadurch künstlich exaktes Match.
9. 3HS4: gültiger Import, 257 modellierte Reste in A, keine generische volle 260-AS-Identitätsbestätigung.
10. Fehlende Mutationsstelle: keine Unterscheidung zwischen WT und Mutante allein aus den übrigen Koordinaten behaupten.
11. Tausch zweimal: Sequenzen, Provenienz, Strukturrohdaten und Prüfstatus vollständig zurück; eine verspätete alte Antwort wird verworfen.
12. Unbekannte Datei mit B-Feld 90: daraus entsteht keine automatische Aussage „pLDDT 90“.

Diese Fälle begrenzen b.2. AZM-/Zn-Selektion, neue Kontaktgeometrie, 3HS4-Positionsmapping, allgemeines Alignment/Fit und eine neue Qualitätsdarstellung werden damit nicht vorgezogen.

## 10. Primärquellen und vorhandene Daten

Am 30.11.2026 erneut geöffnete Primärdokumentation:

1. wwPDB, ATOM/HETATM, MODEL, Altloc und Insertionscode: https://www.wwpdb.org/documentation/file-format-content/format33/sect9.html
2. PDBx/mmCIF `auth_seq_id`: https://mmcif.wwpdb.org/dictionaries/mmcif_pdbx_v50.dic/Items/_atom_site.auth_seq_id.html
3. PDBx/mmCIF `label_seq_id`: https://mmcif.wwpdb.org/dictionaries/mmcif_pdbx_v50.dic/Items/_atom_site.label_seq_id.html
4. wwPDB, SEQRES/DBREF/MODRES: https://www.wwpdb.org/documentation/file-format-content/format33/sect3.html
5. RCSB 3HS4: https://www.rcsb.org/structure/3HS4 ; Originaldatei https://files.rcsb.org/download/3HS4.pdb ; UniProt-Rohsequenz https://rest.uniprot.org/uniprotkb/P00918.fasta
6. 3Dmol Parseroptionen: https://3dmol.csb.pitt.edu/doc/parseroptionsspec/index.html
7. 3Dmol Atomfelder und Formate: https://3dmol.csb.pitt.edu/doc/atomspec/index.html ; https://3dmol.csb.pitt.edu/doc/fileformats/index.html
8. wwPDB B-Parameter: https://mmcif.wwpdb.org/dictionaries/mmcif_pdbx_v50.dic/Items/_atom_site.B_iso_or_equiv.html
9. EMBL-EBI, AlphaFold-Ausgabefelder: https://www.ebi.ac.uk/training/online/courses/alphafold/inputs-and-outputs/alphafold-inputs-and-outputs-recap/

Vorhandene unabhängig gespeicherte Quelldaten:

- 3HS4.pdb: SHA-256 `318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb`.
- P00918.fasta: SHA-256 `74cc1e0de5c8488d747471c3b3f4d2c219bc0afbd3d324cc65e017a65209bf8b`.
- 3HS4.cif: SHA-256 `84e006ac301979de150f351fdc235a97ba73bffec8514dfe6c96447517da91d6`.

## 11. Implementiertes Integrationsmodul und verifizierter Bibliotheksstand

Das separate Integrationsmodul [structure-validation.js](structure-validation.js) stellt global und synchron bereit:

```js
inspectStructureText(text, format) // format: 'pdb', 'cif' oder 'mmcif'
// -> { atomCount, format: 'pdb'|'cif',
//      chains: [{ id, sequence, residues: [{ resn, resi, icode, letter }], canonical }],
//      warnings: [...], method: 'Dateimetadatum oder unbekannt' }
```

**`canonical=true` bedeutet nur, dass die erfasste Kette eindeutig kanonische Restbezeichnungen besitzt. Es bedeutet weder vollständige Proteinlänge noch Identität zur Eingabesequenz.** Der aufrufende Arbeitsbereich muss die komplette `sequence` dieser einzelnen Kette zusätzlich auf exakte Gleichheit mit der aktuellen Zielsequenz prüfen. 3HS4 liefert folgerichtig `canonical=true`, aber nur 257 Reste und damit kein vollständiges Match zu P00918 mit 260 Resten.

Tatsächlich unterstützter Umfang:

- Höchstens 10 MiB UTF-8-Text; genau ein Modell. Alle eingelesenen ATOM-/HETATM-Koordinaten werden vor dem echten Parser vollständig numerisch und auf Endlichkeit geprüft. Die daraus geparsten Koordinaten werden nochmals auf Endlichkeit geprüft.
- PDB: feste Koordinatenfelder, getrennte Ketten und erhaltene Insertionscodes. Reste ohne Cα bleiben in der Folge und erhalten einen Hinweis. Cα-Traces sind ausdrücklich als vereinfachte Modelle erkennbar.
- Textuelles mmCIF: genau ein Datenblock, eine `atom_site`-Schleife, eindeutige numerische Restkennungen und ein Modell; zitierte Werte, Kommentare und Semikolon-Textfelder werden erkannt. CIF-Insertionscodes, Saveframes, mehrere Blöcke/Modelle, nichtnumerische Autoren-Restkennungen und nicht unterstützte numerische Schreibweisen werden erklärt abgewiesen. Es findet keine automatische Reparatur statt.
- Für den Protein-/Peptidnachweis benötigt diese Revision mindestens einen anerkannten ATOM-Aminosäurerest mit passendem Backbone-Atom. HETATM-only Polymere sind bewusst noch nicht freigegeben, damit reine Aminosäureliganden keine Proteinbestätigung erhalten. Erkannte modifizierte HETATM-Reste innerhalb einer belegten Proteinkette bleiben als X erhalten und sperren `canonical=true`.
- Standardreste werden auch bei fehlendem CA gezählt. Unbekannte bzw. widersprüchliche Restnamen innerhalb einer Proteinkette werden nicht herausgefiltert. Altlocs verdoppeln die Restzahl nicht. Gleiche Atomnamen ohne unterscheidbare Alternativlage werden als mehrdeutige Daten abgewiesen.
- Die Methode stammt gegebenenfalls aus EXPDTA/`exptl.method`. Das Feld ist **Dateimetadatum**, kein unabhängiger Echtheitsnachweis; aus Dateiname oder B-Werten wird kein Modelltyp geraten.

Die Inspektion verwendet `GLModel` ohne einen Viewer zu verändern und mit festgelegten Optionen: `multimodel:false`, `doAssembly:false`, `keepH:false`, `altLoc:'A'`. Beim überprüften Build sind diese Atomselektionen mit dessen Defaultaufruf identisch. Für PDB wird A/leer ausgewählt; der textuelle CIF-Parser lädt Alternativlagen gemeinsam. Dies wird im Ergebnis gewarnt. Dieselben Reste können deshalb unterschiedliche Atomzahlen haben, ohne dass sich die Restfolge unterscheidet.

### Fester Release-Link

Der bisherige `3.0.0-dirty`-Build wird nicht als unveränderliche Quelle behandelt. Folgender **versionsgebundener** npm/CDN-Pfad wurde erfolgreich abgerufen und für die Modulprüfung verwendet:

https://cdn.jsdelivr.net/npm/3dmol@3.0.0/build/3Dmol-min.js

```text
Banner: 3dmol v3.0.0 / Git 3.0.0
Commit: b351517bb2616ae627ef35a3d4319a3694ee1f3d
Größe: 580276 Byte
SHA-256: a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053
SRI: sha256-qIbiSUQxDOqBEZFSCe+ywSRuMnhYqJitVqyQ/MwxQFM=
```

Der Release-Download hat einen anderen Hash als der frühere floating Build; Bytegleichheit wird nicht behauptet. Bei späterem Bibliothekswechsel sind die dokumentierten Parsergrenzen erneut zu prüfen.

### Ergebnis der gezielten Modulprüfung

Mit genau diesem Release-Build bestanden **42/42 benannte Modul-/Referenzfälle**. Geprüft wurden die kurzen synthetischen Testdateien, getrennte/identische Ketten, leere und fachfremde Dateien, ungültige Koordinaten, 10-MiB-Grenze, fehlende CA-Atome, Cα-Traces, PDB-Insertioncodes, zurückgewiesene CIF-Insertioncodes/Mehrmodelle, UNK/MSE, Altloc-Doppelzählung und widersprüchliche Alternativreste.

Zusätzlich wurden die beiden wirklichen 3HS4-Dateien unabhängig gegen P00918 geprüft:

| Quelle | Parseratome | Modellierte Reste | Restfolge |
|---|---:|---:|---|
| 3HS4.pdb | 2494 | 257 in A | exakt P00918-Reste 4–260 |
| 3HS4.cif | 2536 | 257 in A | exakt P00918-Reste 4–260 |

Beide beginnen mit HIS4 und enden mit LYS261 in der PDB-Autorennummerierung. Beide bleiben ungleich der vollständigen 260-AS-Eingabe. Die Atomzahldifferenz folgt der erläuterten Altloc-Verarbeitung.

Geprüfter Modul-SHA-256: `4a12ebc23fcbf65f9e05fe9b3c42bee64392112be0799f43d2386893c2a18a72`.

Der reproduzierbare Prüfer [module-check.cjs](module-check.cjs) und sein [vollständiges 42/42-Ergebnis](module-check-results.json) gehören zum Repository. Der Prüfer nutzt die kleinen synthetischen Importfixtures aus `tests/v0.1b.2/fixtures.cjs`; diese behaupten keine reale Faltung. Bibliothek und Originaldatendateien werden als Parameter angegeben, nicht aus einem fest eingebauten Arbeitsverzeichnis gelesen:

```bash
node docs/v0.1b.2/module-check.cjs \
  --3dmol /data/3Dmol-min.js \
  --pdb /data/3HS4.pdb \
  --cif /data/3HS4.cif \
  --fasta /data/P00918.fasta
```

Die Pfade sind durch die eigenen lokalen Dateipfade zu ersetzen. Alternativ heißen die Umgebungsvariablen `THREEDMOL_JS`, `STRUCTURE_PDB`, `STRUCTURE_CIF` und `REFERENCE_FASTA`. Mit `--output` lässt sich ein anderes JSON-Ziel wählen; standardmäßig wird `docs/v0.1b.2/module-check-results.json` geschrieben. Der Prüfer benötigt Node.js und den angegebenen Browserbuild der Bibliothek, aber weder einen WebGL-Kontext noch automatische Netzwerkzugriffe. Der Ergebnisbericht hält die tatsächlich verwendeten Quellenhashes fest.

Dies ist eine gezielte Prüfung des Moduls und seiner wissenschaftlichen Referenzen, keine Aussage über den geometrischen Wahrheitsgehalt importierter Modelle und keine vorweggenommene Autorenfreigabe. Die getrennte Integration-/Zustandsprüfung wird mit der tatsächlichen Single-HTML und demselben festen Bibliotheksbuild durchgeführt.

## 12. Fachliche Gegenprüfung der Einbettung

Geprüfter Integrationsstand: `versions/v0.1b.2/index.html`, SHA-256 `a5bd128c84586844f7532af8e896d4909f746a365c1cb509efc5c1569366f874`.

Das eingebettete Modul stimmt vollständig mit der separat geprüften Datei überein. Die anschließend gelesene Identitätsprüfung verlangt ausdrücklich `chain.canonical && chain.sequence === targetSeq`; ein gleicher Dateiname, ein Präfix oder eine übereinstimmende Teilfolge genügt nicht. Die 257-Reste-Kette von 3HS4 wird daher nicht als vollständiges 260-AS-Match bestätigt. Mehrere identische passende Ketten benötigen eine bewusste Auswahl.

Die Datenkarte nennt die gewählte Kette, modellierte Restzahl und die Methode **laut Datei**. Eine fehlende vollständige Übereinstimmung wird nicht pauschal als falsches Protein bezeichnet. Der eigenständige Referenzkomplex bleibt vom Sequenzvarianten-Kontext getrennt. Dateiname und B-Feld werden nicht als Beleg von Vorhersageherkunft oder pLDDT behandelt. Diese Aussagen wurden an der tatsächlichen Integration fachlich gegengeprüft; die gesonderte Bedien-/Zustandsabnahme bleibt ein eigener Nachweis.

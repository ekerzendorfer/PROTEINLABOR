# PROTEINLABOR – unabhängiger fachlicher Audit

Stand: 30.11.2026. Nur gelesen/analysiert; keine Repositoryänderung.

Geprüfter Commit: `f537b61d36a2bd75c004eeb92294e23b27c2e694`.
Quellcode: `PROTEINLABOR/index.html` und `README.md`.
Die Übergabe wurde als Verdachtsliste behandelt, nicht als bereits bewiesenes Ergebnis.

## 1. Kurzfazit

Die vorhandene CA2-Referenz ist richtig. Die synthetische DNA-Demo ist jedoch nicht der behauptete Proteinanfang. Drei weitere unmittelbar relevante fachliche Fehler sind die fehlende tatsächliche Strukturausrichtung, die Selektion sämtlicher AZM-Instanzen als eine Bindungstasche und die Gleichsetzung von geometrischen O/N-Nähen mit H-Brücken. Die Nummerierungsfrage ist bereits beim Standardkomplex 3HS4 ein konkretes Problem: Ab UniProt-Position 126 unterscheiden sich Sequenzposition und PDB-Autorennummer.

Entkräftet bzw. zu präzisieren: Das Programm bezeichnet die DNA bereits als didaktisches Beispiel; die WT-Sequenz ist nicht falsch; die erste AZM-Instanz ist im aktuellen Originalfile tatsächlich die aktive; der Code behauptet nicht explizit, B-Faktor sei pLDDT; und H94N wird noch nicht als garantierter vollständiger Funktionsverlust beschrieben.

## 2. CA2 und DNA: bestätigte Daten

- Die 260 AS aus `DEFAULTS.seqWT` sind exakt identisch mit der frisch abgerufenen UniProt-P00918-FASTA. Sequenz-MD5 `94eb709966e01fbc15dc1c46a0d03ac5` stimmt auch mit UniProt überein.
- Positionen 64, 94, 96 und 119 sind Histidin.
- Die DNA-Eingabe trägt bereits die Beschriftung Coding strand, 5′→3′. Ein sichtbarer Hinweis sagt bereits, dass sie keine echte Gensequenz sein soll. Daher kein Befund „Strangrichtung völlig unklar“ oder „synthetisch überhaupt nicht kenntlich“.
- Der Codekommentar behauptet trotzdem, das Beispiel codiere den Proteinstart. Das ist falsch.

Aktuelle DNA: 88 nt, also 29 vollständige Codons und eine Restbase.

```text
ATG TCT CAT CAC CAT TGG TGG TTA TGG CAA ACA CAA TGG TCC TGA ACA TTG GCA TAA AGA CTT TCC CAT CGC CAA GGG TGA GCG TCA G
```

Mit Standardcode und dem tatsächlichen aktuellen Übersetzer entsteht:

```text
MSHHHWWLWQTQWS*TLA*RLSHRQG*AS
```

Zum Vergleich die ersten 29 WT-Reste:

```text
MSHHWGYGKHNGPEHWHKDFPIAKGERQS
```

Erste Abweichung bereits an AS-Position 5; Stopcodons stehen an Codonpositionen 15, 19 und 27; Restbase ist G. Unabhängige Übersetzung über die NCBI-Code-1-Referenzzeile in TCAG-Reihenfolge bestätigt das Ergebnis. Alle 64 Zuordnungen des App-CODON-Objekts sind richtig. Beim Default-Laden stehen die synthetische DNA und die vollständige 260-AS-WT-Sequenz gleichzeitig in benachbarten Feldern. Sie sind aber nicht dieselbe Dateneinheit.

Zusätzlich bestätigt: `translateDNA` entfernt ungültige Zeichen still, ignoriert die Restbase und übersetzt hinter jedem Stop weiter. `makeFASTA` entfernt ungültige Aminosäurezeichen still und lässt `*`/`X` zu. `parseFASTA` vereinigt mehrere Records zu einer Sequenz und übernimmt dabei den letzten Header. Beliebige Sequenzen erhalten aus `DEFAULTS.name` anschließend CA2-Namen.

Kleinste Korrektur: DNA-Demo durch einen überprüften kurzen synthetischen Abschnitt ersetzen und den Sollpeptidtext samt Länge anzeigen; volle CA2-Referenz als eigene bewusste Auswahl. Strikte Validierung/Stopbehandlung/FASTA-Einzelrecord aus GENLAB-Grundsätzen übertragen, niemals automatische CA2-Identität für fremde Eingaben.

## 3. Nummerierung: bereits im Standardkomplex falsch, wenn nur resi verwendet wird

3HS4 besitzt 260 SEQRES-Reste, davon 257 modelliert. M1/S2/H3 sind laut REMARK 465 nicht modelliert. Die modellierte Sequenz ist exakt UniProt 4–260.

Allerdings fehlt die Autorennummer 126 in den Atomrecords:

| UniProt-Position | Rest | PDB author_resi in Kette A |
|---|---|---|
| 123 | Trp | 123 |
| 124 | Asn | 124 |
| 125 | Thr | 125 |
| 126 | Lys | 127 |
| 127 | Tyr | 128 |
| 128 | Gly | 129 |
| 260 | Lys | 261 |

`highlightBoth` nutzt nur `{resi:r}`, ohne Kette oder Mapping. Bei Eingabe 126 erscheint im Standardkomplex kein Rest; bei Eingabe 127 erscheint Lys127 statt der gewünschten UniProt-Tyr127. H64/H94/H96/H119 liegen vor dieser Lücke und stimmen glücklicherweise überein.

Kleinste Korrektur: Für den kuratierten CA2-Datensatz eine dokumentierte Sequenz→Struktur-Zuordnung führen und Chain A explizit angeben. Nicht pauschal einen globalen +1-Offset für alle Dateien programmieren. Allgemeine Importfälle brauchen ein echtes Mapping oder dürfen nicht als zugeordnet angezeigt werden.

## 4. Mutationen

### H64P

Bestätigtes Problem: Das Preset verspricht „Prolin-Knick, oft lokal sichtbar“ und die Erklärung spricht von geknickten Helices. His64 liegt in den HELIX/SHEET-Annotationen der tatsächlich verwendeten 3HS4 nicht in einem Helixsegment. Die konkrete Erwartung eines sichtbaren Helixknicks an dieser Position ist damit für diese Demo nicht begründet.

Experimentell gesicherte Rolle: His64 ist Protonendonator/-akzeptor im Protonenshuttle. Eine Veränderung kann die Funktion beeinflussen, ohne dass eine große globale Backboneveränderung sichtbar wird. Die Quellenrecherche lieferte keine belastbare Primärquelle, die gerade H64P als hier erwarteten sichtbaren Helixknick belegt; das ist kein Beweis, dass es keinerlei H64P-Untersuchung gibt.

Kleinste Korrektur: Helixknick-Versprechen sofort aus Text entfernen. H64A ist ein gut begründeter Kandidat für einen später kuratierten Weg (Literatur und experimentelle Struktur 1G0F vorhanden). Das rechtfertigt noch nicht, 1G0F ungeprüft mit dem inhibitorgebundenen 3HS4 als kontrolliertes Mutationspaar zu verwenden; Liganden, Bedingungen, Nummerierung und Sequenz sind zuerst abzugleichen.

### H94N

H94 ist ein direkter Zn-Ligand, nicht bloß „in Zentrumsnähe“. Die Funktion und Koordination der H94N-Variante sind experimentell untersucht. 2H4N ist ein echter H94N–Acetazolamid-Komplex (Röntgen, 1,90 Å).

Die Primärarbeit Lesburg et al. (1997), DOI 10.1021/bi971296x, berichtet veränderte Metallkoordination und verminderte Metallaffinität, aber erhaltene katalytische Aktivität. Damit wäre ein späterer Text „Zn-Ligand weg = Enzym sicher vollständig funktionslos“ falsch. Der jetzige Code behauptet diesen Totalausfall noch nicht.

Die Daten sind ein sinnvoller späterer Referenzkandidat; keine neue Modellierung nötig. 2H4N ist in diesem Audit nicht bereits als fertig abgeglichener Lehrdatensatz abgenommen.

## 5. 3HS4: die richtige AZM-Instanz

3HS4 ist eine experimentelle Röntgen-Komplexstruktur bei 1,10 Å, keine Dockingvorhersage. Die Originalarbeit beschreibt ein AZM im aktiven Zentrum und zwei zusätzlich an der Oberfläche gebundene AZM-Moleküle.

Eigene geometrische Auswertung der Originaldatei `https://files.rcsb.org/download/3HS4.pdb`:

| Instanz (PDB-Autorennummerierung) | Nächstes AZM-Atom zum Zn A301 | Abstand |
|---|---|---:|
| AZM A701 | N1 | 1,940 Å |
| AZM A702 | N1 | 17,308 Å |
| AZM A703 | O1 | 16,621 Å |

Die LINK-Records der PDB bestätigen Zn A301–AZM A701 N1 sowie Zn–His94 NE2 (1,99 Å), Zn–His96 NE2 (1,99 Å) und Zn–His119 ND1 (2,01 Å).

Bestätigt: `applyPocketView`, `getContactSel`, `drawHBondsApprox` sowie der Standardzoom selektieren pauschal `{resn:'AZM'}`. Damit werden alle drei voneinander entfernten Regionen behandelt. `btnZoomLigand` wählt die erste Instanz; in der aktuell geladenen Originaldatei ist das tatsächlich A701, also kein dort aktuell falscher Zoom, aber eine nicht abgesicherte Annahme über Reihenfolge.

Kleinste Korrektur: Aktive Instanz über Model/Chain/Residue und die nachgewiesene Zn-Nachbarschaft eindeutig bestimmen; denselben Selektor für Pocket, Zoom, Kontakte und Labels verwenden. Zwei Oberflächen-AZM optional separat sichtbar lassen. Zn selektiert der Code schon; explizite, dokumentierte Koordinationsbeziehungen fehlen noch.

Bezeichnungen von Station 5 und Workflow sollten 3HS4 als experimentellen Protein–Inhibitor-Komplex kennzeichnen. Externe Dockingtools dürfen als bewusst gewählte Weiterführung verlinkt bleiben.

## 6. Kontakte und Wasserstoffbrücken

`drawHBondsApprox` zeichnet O/N-Paare mit Abstand ≤3,5 Å, ohne Prüfung von Donor-/Akzeptorstatus, Protonierung oder Geometrie des X–H···Y-Winkels. Das ist eine geometrische Nähenanzeige.

Die Oberfläche enthält bereits das Wort „Näherung“. Der tatsächliche Button und die Statusmeldung heißen trotzdem H-Brücken/H-Bonds. Die Benennung ist fachlich zu stark.

Konkretes Gegenbeispiel aus den tatsächlich selektierten Daten: AZM A703 O2 (Sulfonyl-O) und ASN A11 O (Peptidcarbonyl-O) liegen 3,264 Å auseinander. Beide sind Akzeptoren; der bloße O···O-Abstand belegt keine H-Brücke. Zusätzlich werden geometrische Nähen zwischen Zn-koordinierenden N-Atomen erfasst, ohne dass Zn-Koordination separat erklärt wird.

Kleinste Korrektur: „Geometrische O/N-Kontakte ≤3,5 Å“; Erklärung „Nähe allein weist keine H-Brücke nach“. Koordinationslinien Zn–N getrennt, eindeutig bezeichnet. Kein umfassender H-Brücken-Algorithmus für V0.1b erforderlich.

## 7. Strukturalignment

Bestätigt: Der Overlay-Handler führt nur `addModel(wtRaw)` und `addModel(mutRaw)` aus. Es gibt keine Sequenzzuordnung, keine Rotation/Translation zum Fit, keine RMSD und keine Zahl zugeordneter Atome. Die Kamerasynchronisierung kopiert `getView()/setView()` und leistet ebenfalls keinen Strukturfit.

Kleinste sofortige Korrektur: Funktion als „Rohstrukturen gemeinsam anzeigen (nicht ausgerichtet)“ beschriften oder bis zur kuratierten Ausrichtung aus dem geführten Vergleich nehmen. Vollständiger sequenzbasierter Cα-/Kabsch-Fit bleibt V0.2. Der Kontrollfall „identische Struktur, einmal verschoben/gedreht“ ist der entscheidende Abnahmetest für den späteren Fit.

## 8. B-Faktor, pLDDT und Herkunft

Entkräftung: Das Programm behauptet derzeit nicht ausdrücklich, B-Faktor sei pLDDT. `pLDDT`, `PAE`, `confidence` oder `Konfidenz` kommen nicht vor. Die Oberfläche bietet nur „B-Factor“.

Bestätigte Lücke: Beliebige experimentelle und vorhergesagte Dateien werden ohne Herkunfts-/Scoremetadaten gleich geladen. AlphaFold/ColabFold-PDB-Dateien können pLDDT im B-Faktor-Feld speichern. Experimentelle B-Faktoren sind atomare Verschiebungsparameter in Å²; pLDDT ist eine lokale Vorhersagekonfidenz von 0–100. Diese Semantiken sind nicht austauschbar.

Kleinste Korrektur: Quelle/Modelltyp explizit erfassen; B-Faktor-Färbung nur bei experimenteller Herkunft so nennen, pLDDT nur bei verifizierter Scorequelle mit fester Skala und Legende. Bis dahin keine automatische Konfidenzaussage aus beliebigen b-Werten ableiten.

## 9. Vorschlag für kleinstes erstes Teilpaket

V0.1b zunächst auf Datenidentität und ehrliche Bezeichnungen begrenzen:

1. Validierte DNA-Demo und volle CA2-Referenz klar trennen; strikte DNA/FASTA/Mutationseingaben und generische Namen für Fremdsequenzen.
2. H64P-Helixknickversprechen entfernen, geometrische Kontakte korrekt benennen, Roh-Overlay klar als nicht ausgerichtet kennzeichnen, 3HS4 als experimentelle Struktur benennen.
3. Datensatzwechsel entwertet zugehörige Modelle/Zuordnungen; Reset löscht nur app-eigene Schlüssel (technischer Audit separat).

Danach ein eigenes kleines CA2-Komplexpaket: A701/Zn301, Nummerierungsmapping, eindeutige Pocket und Kontakte. Erst anschließend Fit/Confidence/kuratierter WT-Mutanten-Vergleich in V0.2. So sind fachlich kritische Risiken früh entschärft, ohne bereits die gesamte neue Oberfläche zu bauen.

## 10. Primärquellen und reproduzierbare Daten

- UniProt P00918: https://www.uniprot.org/uniprotkb/P00918/entry ; Rohsequenz https://rest.uniprot.org/uniprotkb/P00918.fasta
- RCSB 3HS4: https://www.rcsb.org/structure/3HS4 ; Originalkoordinaten https://files.rcsb.org/download/3HS4.pdb
- Sippel et al. 2009: https://doi.org/10.1107/S1744309109036665 ; PubMed https://pubmed.ncbi.nlm.nih.gov/19851004/ ; PMC https://pmc.ncbi.nlm.nih.gov/articles/PMC2765883/
- His64-Protonenshuttle/H64A: Duda et al. 2001 https://doi.org/10.1021/bi002295z ; PDB https://www.rcsb.org/structure/1G0F ; Fisher et al. 2005 https://doi.org/10.1021/bi0480279
- H94N: Lesburg et al. 1997 https://doi.org/10.1021/bi971296x ; https://www.rcsb.org/structure/2H4N ; https://pubmed.ncbi.nlm.nih.gov/9398308/
- IUPAC H-Brücken-Definition 2011: https://doi.org/10.1351/PAC-REC-10-01-02
- B-Parameter: https://www.iucr.org/__data/iucr/cifdic_html/1/cif_core.dic/Iatom_site_B_iso_or_equiv.html
- AlphaFold-Outputmetadaten: https://www.ebi.ac.uk/training/online/courses/alphafold/inputs-and-outputs/alphafold-inputs-and-outputs-recap/
- pLDDT: https://www.ebi.ac.uk/training/online/courses/alphafold/inputs-and-outputs/evaluating-alphafolds-predicted-structures-using-confidence-scores/plddt-understanding-local-confidence/
- Strukturausrichtung und Nummerierung: https://www.rcsb.org/docs/tools/pairwise-structure-alignment
- 3Dmol-Primärdokumentation: https://3dmol.csb.pitt.edu/doc/

Die zur Prüfung lokal heruntergeladenen Originaldaten wurden nicht verändert. Sie werden hier durch Quelle und Hash dokumentiert, nicht als Bibliothek oder Datenkopien mitgeliefert:

- `3HS4.pdb`, SHA-256 `318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb`
- `P00918.fasta`, SHA-256 `74cc1e0de5c8488d747471c3b3f4d2c219bc0afbd3d324cc65e017a65209bf8b`
- `structure-atoms.json`: lokal aus den ATOM/HETATM-Records abgeleitete Prüfdaten.

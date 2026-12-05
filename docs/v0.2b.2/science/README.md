# V0.2b.2: unabhängige Referenzrechnung für den CA2/H94N-Fit

Stand: 05.12.2026. **Fachlich geeignet:** Das kuratierte Paar erlaubt eine
eindeutige starre Ausrichtung aller **257 gemeinsam modellierten Cα-Paare**.
Die unabhängige NumPy-SVD-Rechnung ergibt für **2H4N → 3HS4** einen
**Cα-RMSD von 0,2934184945251847 Å**. Sie dient als numerischer Oracle;
sie bestätigt keine bereits ausgeführte Browserdarstellung oder Autorenabnahme.

## 1. Quellen und eindeutige Paarung

Die Rechnung verwendet die unveränderten Original-PDBs und das
[Manifest](../../../data/ca2-h94n-v1/manifest.json) des Datencommits
`2c3487e903fdf6184171ec57a42280d4e8241f16`. Jeder Lauf prüft ihre festgelegten
Bytezahlen und SHA-256-Werte. Die vollständige vorausgehende
[Kuratierung](../../v0.2b.1/curation/README.md) bleibt maßgeblich.

| Auswahl | 3HS4, festes Ziel | 2H4N, bewegte Struktur |
| --- | --- | --- |
| Experimentelle Identität | CA2 mit AZM, ohne H94N | H94N-CA2 mit AZM |
| Röntgenauflösung | 1,10 Å | 1,90 Å |
| Proteinkette | A | A |
| Cα-Datensätze vor Alternativauswahl | 258 | 257 |
| Cα-Atome nach Auswahl leer/A | 257 | 257 |
| Cα mit Besetzung 1,00 | 256 | 257 |
| Cα mit Besetzung 0,50 | GLU A239, Lage A | Keine |
| Rest an Referenzposition 94 | HIS A94 | ASN A94 |

Identität und Auflösung sind in den offiziellen Einträgen
[3HS4](https://www.rcsb.org/structure/3HS4) und
[2H4N](https://www.rcsb.org/structure/2H4N) ausgewiesen. Atomzahlen und
Besetzungen wurden direkt aus den gepinnten Dateien ausgezählt.

Die Paarung erfolgt über die 257 expliziten `referencePosition`-Einträge:
**P00918, Sequenzversion 2, Positionen 4–260**. Keine neue Sequenzalignierung,
keine Paarung nach Atomreihenfolge oder identischem Restnamen.
**Position 94 wird einbezogen:** Beide Aminosäuren besitzen ein Cα im
Rückgrat. Die PDB-Nummerierung springt nach 125: Referenzposition 126
entspricht A127, Position 238 entspricht A239 und Position 260 entspricht
A261. Kein Cα fehlt; die Auswahl leer/A liefert genau eines pro Position.

### Alternative Lage an Position 238

3HS4 enthält für das Cα von GLU A239 zwei Lagen:

| Lage | Atomnummer | Besetzung | Koordinaten x, y, z / Å |
| --- | ---: | ---: | --- |
| A, Hauptrechnung | 1885 | 0,50 | 3,342; −10,899; 1,112 |
| B, nur Sensitivitätsprüfung | 1886 | 0,50 | 3,413; −11,111; 1,076 |

**Nicht alle Cα sind voll besetzt.** Wie in der kuratierten Ansicht wird A
verwendet, mit demselben Gewicht wie alle anderen Paare. Nur A durch B zu
ersetzen ergibt 0,2926860601574617 Å; die Änderung beträgt −0,0007324344 Å.
Diese getrennte Sensitivitätsrechnung ist keine Unsicherheitsschätzung und
keine zusätzliche UI-Auswahl. Die Hauptrechnung bleibt unverändert bei A.

## 2. Definition und Ergebnis

Gesucht werden Rotation `R` und Verschiebung `t`, die für die feststehenden
Paare die Summe `Σᵢ ‖R xᵢ + t − yᵢ‖²` minimieren. Dabei ist `xᵢ` aus 2H4N
und `yᵢ` aus 3HS4. Es gelten `RᵀR = I`, `det(R) = +1` und Maßstab 1.

**RMSD = √(Σᵢ ‖R xᵢ + t − yᵢ‖² / 257).** Alle Gewichte sind 1.
Dieselben 257 Paare werden beim Fit und bei der Auswertung verwendet:
keine Entfernung großer Residuen, keine Besetzungs-/B-Faktor-Gewichtung.
AZM, Zn, Seitenketten und andere Rückgratatome werden nicht gefittet.

| Kennzahl | Referenzwert |
| --- | ---: |
| Cα-RMSD | 0,2934184945251847 Å |
| Summe der quadrierten Residuen | 22,12626412286244 Å² |
| Einzelabstand an Position 94 nach dem globalen Fit | 0,48932518057887586 Å |
| Größter Einzelabstand | 1,8287675492865034 Å an Position 252 |
| Determinante der Rotation | 0,9999999999999989 |
| Frobeniusnorm von `RᵀR − I` | 1,65 × 10⁻¹⁵ |

**Auch Position 252 bleibt vollständig enthalten.** Der Abstand an 94 ist
ein einzelnes Cα-Residual nach demselben globalen Fit, kein lokaler
Seitenketten- oder Bindungstaschen-RMSD.

Das Skript verwendet eine SVD von `H = XcᵀYc` und die vorzeichenkorrigierte
Rotation `U diag(1,1,d) Vᵀ` für Zeilenvektoren. Die Determinantenkorrektur
schließt Spiegelungen aus. Der NIST-Beweis erläutert dieses
orientierungserhaltende Least-Squares-Problem.
[Kabsch 1976](https://doi.org/10.1107/S0567739476001873),
[Kabsch 1978](https://doi.org/10.1107/S0567739478001680),
[Lawrence, Bernal und Witzgall 2019](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=927254).

Die beiden zentrierten Punktmengen und `H` haben Rang 3. Ein zusätzlicher
Horn-Abgleich mit NumPys symmetrischem 4×4-Eigenwertlöser ergibt
0,2934184945251886 Å. Die Lösung verwendet den **größten algebraischen
Eigenwert**, keine freie Skalierung. Der Abstand zum nächstgrößeren
Eigenwert beträgt 84816,1403; die Rotation ist hier eindeutig.
[Horn 1987, Originalarbeit](https://people.csail.mit.edu/bkph/papers/Absolute_Orientation_Scanned.pdf).

**Transformationskonvention im Oracle:**
`result.rotationRowsForColumnVectors` enthält drei Matrixzeilen, kein
flaches WebGL-Array. Es gilt `p_neu = R · p_2H4N + t`, mit
`result.translationAngstrom`. Die transponierte Matrix für N×3-Zeilen ist
zusätzlich als `rotationForRowVectors` enthalten. Alle 257 Ausgangs- und
Zielkoordinaten, ausgerichteten Koordinaten und Abstände stehen im JSON/CSV.

## 3. Das ganze ausgewählte Modell starr bewegen

Die einmal ermittelte Transformation gilt anschließend identisch für
**alle 2060 ausgewählten 2H4N-Atome**: 2046 Proteinatome, 13 Atome des AZM
A264 und Zn A262. Originalkoordinaten werden erhalten. Zusätzliche
Quellkomponenten, einschließlich Zn A263 und Wasser, bleiben ausgeschlossen.

Der Referenzlauf prüft alle Abstände innerhalb dieses ausgewählten Modells.
Ihre größte numerische Änderung beträgt 4,97 × 10⁻¹⁴ Å. Damit bleiben auch
AZM und Zn relativ zum eigenen Protein unverändert. Kein Nachoptimieren,
Verformen oder erneutes Andocken. Der umgekehrte Fit stimmt numerisch mit
der inversen Transformation überein. Das JSON enthält Original- und
Fitkoordinaten aller ausgewählten AZM-/Zn-Atome als weitere Prüfpunkte.

## 4. Numerische Sonderfälle

**12 Kontrollen bestanden:** Identität, bekannte Rotation/Verschiebung,
180°-Drehung, drei nichtkollineare Punkte, Spiegelung, Maßstabsänderung und
sechs kontrollierte Ablehnungsfälle. Drei nichtkollineare Punkte sind trotz
zentriertem Rang 2 zulässig. Weniger als drei Paare, kollineare oder gleiche
Punkte, nicht endliche Koordinaten und ungleiche Arrayformen werden abgelehnt.
Bei einer Spiegelung bleibt `det(R)=+1` und ein positives Rest-RMSD; eine
symmetrisch entartete Spiegelung mit mehreren gleich guten Rotationen wird
als nicht eindeutig abgelehnt. Ein Maßstabsunterschied wird nicht ausgeglichen.

Die relative Rang-/Entartungsschwelle der Referenz ist `10⁻¹²`. Ein
Horn-Eigenwertlöser sollte Konvergenz und Abstand der beiden größten
Eigenwerte prüfen. Eine feste Potenziteration kann bei 180°-Drehungen oder
betragsdominanten negativen Eigenwerten versagen. Für JavaScript gilt:
Endlichkeit, Orthogonalität und Determinante +1 prüfen; gegen den
Float64-Oracle genügt `10⁻⁸ Å` absolute Toleranz für RMSD und Koordinaten.
Keine kumulativen Transformationen; immer von Originalkoordinaten ausgehen.
Stil, Kameradrehung und Zoom verändern den RMSD nicht.

## 5. Schülertext und Aussagegrenzen

**Kurze Anzeige:** „Cα-RMSD nach starrer Ausrichtung: **0,29 Å · 257
Atompaare**. Verglichen werden die gemeinsam modellierten Referenzpositionen
4–260 einschließlich Position 94, mit der festgelegten Atomlage A.“

**Aufklappbare Erklärung:**

> Ein Cα-Atom markiert je Aminosäure eine Stelle des Proteinrückgrats.
> Die Modelle werden durch Drehen und Verschieben möglichst gut
> übereinandergelegt; ihre Form und Größe bleiben erhalten. Der RMSD ist
> die Quadratwurzel des Mittels der quadrierten verbleibenden Abstände.
> Größere Abstände gehen stärker ein. Ein kleiner Gesamtwert bedeutet
> nicht, dass jede Seitenkette oder die Bindung an AZM gleich ist.
>
> In 3HS4 ist das Cα an Referenzposition 238 in zwei Lagen modelliert.
> Wir verwenden wie in der geprüften Ansicht die Lage A. Alle 257 Paare
> zählen gleich; kein größerer Abstand wird entfernt.
>
> Die Modelle stammen aus verschiedenen Röntgenexperimenten mit 1,10
> und 1,90 Å Auflösung. Der Vergleich allein beweist weder einen
> Funktionsverlust noch eine bestimmte Bindungsstärke oder dass jede
> beobachtete Differenz durch H94N verursacht wurde.

Auch Bedingungen unterscheiden sich: Kristallisations-pH 9 und
Datenerfassung bei 100 K für 3HS4; pH 8 und 287 K für 2H4N.
[3HS4, experimentelle Angaben](https://www.rcsb.org/experimental/3HS4),
[2H4N, experimentelle Angaben](https://www.rcsb.org/experimental/2H4N).
Der RMSD kann diese Einflüsse nicht auftrennen. Auflösung ist kein einfacher
Fehlerbalken pro Atom: Aus `0,29 Å < 1,10 Å` folgt keine
Signifikanzentscheidung. Hier werden weder Koordinatenunsicherheiten noch
statistische Hypothesentests modelliert. Die vielen Oracle-Dezimalstellen
sichern Programmvergleiche, keine experimentelle Genauigkeit.

Die gespeicherten Koordinatensysteme sind bereits ähnlich orientiert;
ihr ungefiteter Cα-RMSD beträgt rund 0,356 Å. Eine kleine sichtbare Bewegung
beim Fit ist deshalb plausibel. Dieser Rohwert ist nur Dateidiagnostik und
kein von der Wahl des Koordinatensystems unabhängiges Strukturmaß.

## 6. Empfohlener Umfang und Reproduktion

Eine bewusst geöffnete Überlagerungsfläche für genau das validierte Paar
erhält beide bisherigen Einzelansichten. Im Overlay bleibt 3HS4 fest;
eine frische Kopie von 2H4N einschließlich ausgewähltem AZM/Zn wird starr
ausgerichtet. Klare Modellfarben, RMSD mit Paarzahl und eine Aktion zum
Schließen genügen. Kamerakopplung bleibt davon getrennt. Keine freie
Atomauswahl, lokale Optimierung, Ausreißerentfernung oder Aktivitätsbewertung.

- [ca2_h94n_fit.py](ca2_h94n_fit.py): reproduzierbare Auswahl, SVD, Horn-Abgleich und Kontrollen.
- [numeric-oracle.json](numeric-oracle.json): vollständige numerische Referenz und Provenienz.
- [ca-residuals.csv](ca-residuals.csv): alle 257 Paare einschließlich 94, 238 und 252.

Getestet mit Python 3.12.16 und NumPy 2.3.5. Vom Repository-Hauptordner:

```bash
python docs/v0.2b.2/science/ca2_h94n_fit.py --check
```

Der Datenpfad wird relativ zur Skriptdatei auf `data/ca2-h94n-v1` aufgelöst.
`--check` berechnet erneut, vergleicht JSON/CSV mit numerischer Toleranz und
schreibt nichts. Ohne `--check` werden nur die beiden Ausgabedateien im
eigenen Ordner neu erzeugt; `--output-dir` kann diesen ändern. Keine
Netzverbindung nötig, keine Daten dupliziert, Original-PDBs und Manifest
werden niemals geschrieben. Der vollständige Prüflauf besteht.

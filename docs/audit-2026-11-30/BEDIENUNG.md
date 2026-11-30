# PROTEINLABOR: statisches UX- und Didaktik-Audit

**Basis:** lokales Repository `PROTEINLABOR`,
Commit `f537b61d36a2bd75c004eeb92294e23b27c2e694`; `index.html` und `README.md`
sowie verbindliche Übergabe `GEN_PROTEIN_WERKSTATT_Uebergabe_V0.1(1).md` gelesen.
Keine Repository- oder Appänderung. Dieser Detailbericht ergänzt die zusammenfassende Erstanalyse.

**Evidenzgrenze:** Alle folgenden Ist-Befunde stammen aus statischer Prüfung von
DOM, Styles und Handlern. Keine eigene Livebedienung, keine Browserabnahme,
keine unabhängige Prüfung externer Dienste oder des aktuell ausgelieferten
3Dmol-Builds. Die Liveprüfung ist in der zusammenfassenden Erstanalyse dokumentiert.

## 1. Urteil

Die Anwendung enthält genügend Funktionalität für eine schrittweise Überarbeitung.
Das Hauptproblem für Schülerinnen und Schüler ist die unklare Zuordnung zwischen
Sequenz, Mutation, Strukturdatei und experimentellem Komplex. Eine aufgeräumte
Oberfläche hilft erst dann zuverlässig, wenn diese Zustände fachlich zusammenpassen.

Der aktuelle Modus „SEK1 (reduziert, Story-first)“ reduziert keine Werkzeuge:
`setModeUI()` schaltet ausschließlich drei zusätzliche Erklärungsspannen.
30 Buttons, 7 Auswahllisten, 4 Textflächen und 9 Eingabefelder bleiben vorhanden.
Das ist eine vollständige Werkzeugseite, noch kein geführter Forschungsweg.

## 2. Tatsächlich vorhandene Funktionen

| Bereich | Aus dem Code nachweisbar | Grenze bzw. offene Zuordnung |
|---|---|---|
| Einstieg | CA2 als einziges Projekt; Defaults, Wiederherstellung von sechs Text-/ID-Feldern | Projektwahl hat nur einen Eintrag; Defaults laden keine Struktur und erzeugen keine neue Mutante |
| Sequenz | DNA übersetzen, Proteintext bearbeiten, CA2-WT einsetzen, DNA leeren | DNA-Fragment und vollständige Referenz stehen parallel; Textfelder bleiben manuell voneinander unabhängig |
| FASTA | WT-/Mutanten-FASTA erstellen, FASTA bzw. reine Sequenz kopieren | Kein FASTA-Dateidownload; keine ausreichende Validierung bzw. erkennbare Datensatzbindung |
| Mutation | H64P/H94N, freie Position/Von/Nach, Mutation erzeugen, FASTA tauschen | Custom-Felder überschreiben jedes Preset, sobald Position und Ziel gefüllt sind; Austausch betrifft nur FASTA |
| Strukturvergleich | Zwei Viewer; PDB-ID oder Datei; PDB/mmCIF-Dateien; vier Stile; fünf Farbauswahlen; Rest markieren; Kamerasync; gemeinsamer Rohdaten-Overlay | Kein Struktur-Fit, RMSD oder Sequenz-/Kettenmapping; keine Quelle/Datei/Sequenzkarte je Viewer |
| Komplex | 3HS4 laden, Protein/Ligand/Zn stylen, Radiusumgebung, Pocket-Modi, Ligandenzoom, Kontaktzone | CA2-Komplex ersetzt den linken Vergleichsviewer; AZM überwiegend pauschal ausgewählt; Zoom nimmt erste Instanz |
| Kontaktlinien | O/N-Paare bis 3,5 Å, maximal 20 Linien | Keine Winkel-/Donor-/Akzeptorprüfung; als „H-Brücken“ beschriftet |
| Export/extern | PNG für linken/rechten Viewer; ColabFold, ProteinsPlus, Rowan-Ordner, RCSB öffnen | „Pocket.png“ exportiert lediglich den aktuellen linken Viewer; keine automatische Vorhersage oder Dockingrechnung |

Eine tatsächliche Proteinfaltung, Dockingvorhersage, pLDDT-/PAE-Auswertung,
Strukturausrichtung, Messung durch zwei Atomklicks, Forschungsprotokoll oder
schrittweise Lernführung ist im gelesenen Code nicht implementiert.

## 3. Konkrete Hürden und ihre Folgen

### Orientierung und Aufgabenfolge

- Die Kopfzeile präsentiert DNA → Protein → FASTA → ColabFold → Mutation →
  Vergleich → Docking als durchgehende Folge. Für eine kurze Unterrichtsfrage
  wirkt dadurch jeder technische Zwischenschritt erforderlich.
- Station 1–5 liegen auf einer langen Seite ohne Navigation, Tabs oder
  aufklappbare Vertiefungen. Die großen Viewer erscheinen erst nach den
  Sequenz-/FASTA-/Mutationsblöcken.
- „SEK1 reduziert“ lässt sämtliche Werkzeuge bestehen. Die wenigen zusätzlichen
  SEK-II-Hinweise sind kein Wechsel des Lernwegs.
- Die Rückmeldungen sämtlicher Aktionen erscheinen im einzigen `#status` in
  Station 4. Beim Übersetzen oder Erzeugen einer Mutante kann das Ergebnis der
  Bedienhandlung außerhalb des sichtbaren Bereichs liegen.
- Alle Buttons sind anfänglich aktiv. Unmögliche Aktionen werden überwiegend
  erst nach dem Klick mit `alert()` abgefangen; der Code enthält 27 Alert-Aufrufe.

### Falsche oder unklare mentale Modelle

- „Defaults laden (DNA-Beispiel, WT/Mut, Viewer-IDs)“ setzt zwar DNA, WT und IDs,
  aber weder bestehende Mutanten-FASTA noch Custom-Felder oder geladene Viewer
  zurück. Die Oberfläche kann anschließend Daten verschiedener Arbeitsstände zeigen.
- „WT ↔ Mut tauschen“ vertauscht nur FASTA-Texte; die Viewer und deren Rohdaten
  bleiben unverändert. Eine lernende Person würde gewöhnlich den kompletten
  Vergleich getauscht erwarten.
- „Overlay läuft über Rohdaten (robust)“ bestätigt keinen geometrischen Fit.
  Gleichzeitige Sichtbarkeit und gekoppelte Kameras dürfen nicht als strukturelle
  Übereinstimmung interpretiert werden.
- „Docking / Bindung“ zeigt zunächst einen geladenen experimentellen Komplex.
  Der Name verwischt die in der Übergabe geforderte Trennung von Experiment und
  Vorhersage. Die H64P-Formulierung „Prolin-Knick, oft lokal sichtbar“ suggeriert
  zudem bereits das erwartete Resultat statt eine offene Frage.
- Die B-Faktor-Auswahl besitzt weder Herkunftsprüfung noch erklärende Skala.
  Ob ihre konkrete 3Dmol-Option im derzeitigen Build überhaupt wirksam ist,
  muss technisch bzw. im Browser separat geprüft werden.
- „Kontaktzone: AUS“ entfernt die gesetzten Stile nicht. „Linien löschen“ setzt
  das `hbondsOn`-Flag nicht zurück. Bedienzustand und sichtbare Darstellung
  können auseinanderfallen.
- Änderungen an Pocket-Radius oder Pocket-Stil aktivieren unmittelbar die
  Pocket-Ansicht, sobald irgendein linkes Modell vorhanden ist. Ein separater
  Zustand „Komplex/Pocket aktiv“ wird dabei nicht geprüft.

### Platz, Sprache und Zugänglichkeit

- Bei weniger als 1100 px werden die Viewer untereinander angeordnet, jeweils
  mit 480 px Höhe. Ein visueller Vergleich erfordert dadurch viel Scrollen.
- `.row` und `.row3` bleiben auch auf kleinen Displays zwei- bzw. dreispaltig.
  Die tief verschachtelten Reihen in Station 5 können dadurch sehr schmale
  Eingaben/Buttons erzeugen. Der tatsächliche Umbruch ist noch live zu prüfen.
- 24 `<label>`-Elemente besitzen kein `for`; sie umschließen ihre Eingaben auch
  nicht. Der Status hat kein `aria-live`/`role`. Das ist im DOM nachweisbar.
- WT, Mut, Preset, Custom, FASTA, PDB, Pocket, Highlight, Sync und B-Factor
  erscheinen ohne einheitliche kurze Einführung. Für SEK II genügen zunächst
  „Ausgangsprotein“, „verändertes Protein“, „Aminosäureposition“, „Bindungsumgebung“
  und „Ansichten koppeln“; Fachbegriffe können ergänzend erklärt werden.
- Hinweise/Status sind 12 px groß und zusätzlich transparent dargestellt.
  Ihre Beamerlesbarkeit ist eine offene praktische Prüfung.

## 4. Drei Arbeitsbereiche mit vorhandenen Werkzeugen

### A. Sequenz und Mutation

Eine sichtbar benannte Referenz mit Herkunft, Länge und Sequenz; daneben eine
ausdrücklich zugeordnete Mutantensequenz. Die primäre Aktion lautet beispielsweise
„Eine Aminosäure verändern“. Das Ergebnis zeigt Position, Ausgangsrest und Zielrest
als kleinen Unterschied. Der anschließende Status lautet eindeutig „Sequenz bereit;
Mutantenstruktur noch nicht geladen“, solange tatsächlich keine Struktur zugeordnet ist.

DNA-Übersetzung als ergänzender Einstieg/Verweis auf GENLAB, nicht als notwendige
Hürde vor jedem Strukturvergleich. Die vorhandene DNA-Funktion kann zunächst
erhalten und fachlich abgesichert werden. Eine zweite große Codon-Lernoberfläche
im PROTEINLABOR ist nicht erforderlich.

### B. Strukturvergleich

Die vorhandenen zwei Viewer bleiben der Kern. Jeder erhält eine knappe Datenkarte:
Protein/Variante, Quelle, Kette, Strukturtyp und Zuordnungsstatus. Wenige primäre
Aktionen: Gesamtansicht, untersuchte Position, Ansichten koppeln und geprüfter
Struktur-Fit. Einzelstil, Import, Kettenwahl und Details liegen in einer
ausklappbaren Vertiefung. Fit nennt RMSD und Anzahl gemappter Cα-Atome.

Für den ersten Unterrichtsweg werden passende, kuratierte Daten mitgeliefert;
ein eigener ColabFold-Lauf ist eine Erweiterung. Bei 390 px kann ein bewusster
Wechsel zwischen den beiden gleich orientierten Modellen praktikabler sein als
zwei stets untereinander stehende große Viewer. Diese Layoutentscheidung erst
nach Liveprüfung treffen.

### C. Struktur und Funktion

Der bestehende CA2/AZM-Bereich wird als **experimenteller Enzym-Inhibitor-Komplex**
benannt. Hauptansichten: ganzes Protein → aktive Bindungsstelle → Zn-Koordination
und Umgebung. Nur die verifizierte aktive Ligandeninstanz ist Ausgangspunkt für
Zoom/Pocket/Kontakte. Externe Dockingtools bleiben Vertiefung mit bewusstem Wechsel.

Ein Wechsel in diesen Bereich darf den WT/Mutanten-Vergleich nicht unbemerkt
umdeuten: Kontext und Datenzuordnung müssen sichtbar wechseln oder getrennt
gehalten werden. Dafür sind keine neuen Repositories, iframes oder Viewer-Frameworks nötig.

## 5. Geführte SEK-II-Ansicht und freie Vertiefung

**Geführt:** Bewusste Wahl eines geprüften Beispiels, kurze Leitfrage, Vorhersage
oder Hypothese, gezielte Beobachtung, anschließend Erklärung/Modellgrenze. Nur
die für den aktuellen Schritt nötigen Aktionen sind hervorgehoben. Daten sind
vorbereitet; kein externer GPU-Lauf als Unterrichtsvoraussetzung. Für CA2 wäre
H64A ein zu prüfender Kandidat gemäß Übergabe, noch kein in diesem Audit neu
festgelegter oder validierter Forschungsweg.

**Frei:** dieselben Daten und Viewer, zusätzlich eigene FASTA/Strukturdateien,
Custom-Mutation, Ketten- und Detailauswahl sowie externe Vorhersagewerkzeuge.
Quellen, Datenzuordnung, Fehlermeldungen und Modellgrenzen bleiben in beiden
Ansichten sichtbar. Es gibt keine künstlichen Sperren in der freien Arbeit.

Die Unterscheidung nach Arbeitsweise ist hilfreicher als der derzeitige
SEK1/SEK2-Schalter, der nur drei Texte verändert. Vereinfachte Begriffshilfen
können unabhängig davon angeboten werden. Hubname und Hubarchitektur bleiben
gesonderte Autorenentscheidungen.

## 6. Ursprünglicher Vorschlag der Bedienprüfung

Die abschließende Reihenfolge in der [zusammenfassenden Erstanalyse](../PROTEINLABOR_ERSTANALYSE_2026-11-30.md) zieht die klare Navigation und einen geführten Komplexweg vor den vollständigen Mutantenvergleich. Die folgende Tabelle dokumentiert den ursprünglichen Vorschlag dieses Teilberichts.

| Schritt | Enger Inhalt | Bewusst noch nicht |
|---|---|---|
| V0.1b, Schritt 1 | DNA/FASTA/Mutation validieren; klare Herkunft; getrennte Sequenz/Struktur-Zuordnung; abhängige alte Ergebnisse invalidieren | Neues Gesamtlayout, neue Forschungsszenarien |
| V0.1b, Schritt 2 | Eigene Speicherpräfixe und gezielter Reset; konsistente Defaults/Tauschlogik; kontextnahe Rückmeldungen und sinnvolle deaktivierte Aktionen | Breite Datenbank oder neue Dienste |
| V0.1b, Schritt 3 | Aktive CA2/AZM-Instanz korrekt auswählen; experimentelle Herkunft, geometrische Kontakte, Zn-Koordination korrekt beschriften; einfache Ansichtszustände reparieren | Dockingrechnung oder behaupteter Mutanteneffekt |
| V0.2, Schritt 1 | Ein kuratiertes WT/Mutanten-Datenpaar mit Manifest, Ketten-/Sequenzmapping und überprüfter Zuordnung | Beliebige automatische Proteininterpretation |
| V0.2, Schritt 2 | Echter Fit mit RMSD/N, kontrollierte Überlagerung; B-Faktor und vorhandene Konfidenzdaten sauber unterscheiden | PAE ohne verfügbare Daten, aufwendige neue Analytik |
| V0.2, Schritt 3 | Bestehende Bausteine in drei Arbeitsbereiche ordnen; einen kurzen geführten SEK-II-Ablauf ergänzen; freie Vertiefung aufklappbar | Vollständiger Hub, großes Protokoll-/Aufgabensystem |

Jeder kleine Schritt erhält einen Versionsstand/Prüflink und konkrete Prüfung.
Original erhalten; `main` erst nach der jeweiligen Autorenfreigabe. Der Zeitpunkt
einer kleinen Navigationsverbesserung kann vorgezogen werden, wenn sie eine
fachliche Rückmeldung unmittelbar verständlich macht.

## 7. Acht vorgeschlagene Abnahmekriterien — noch nicht ausgeführt

1. **Herkunft:** CA2-Referenz, synthetisches DNA-Fragment und eigener FASTA-Import
   tragen unterscheidbare Namen/Herkunft. Ein fremdes Protein wird nicht automatisch
   „CA2_WT“. Ein erzeugtes Mutanten-FASTA behauptet keine bereits vorhandene Struktur.
2. **Eingaben:** `ATG NAA GCT` meldet N statt es zu löschen; Stop und Restbasen
   werden korrekt behandelt. Zwei FASTA-Records werden ausdrücklich abgewiesen
   statt zusammengefügt. Ungültige Sequenzen geben keinen Export/Vorhersageauftrag frei.
3. **Mutation:** Am geprüften CA2-Beispiel verändert eine zulässige Mutation genau
   eine Position. 0, 64,5, eine zu große Position, falscher Ausgangsrest und
   unzulässige Zielzeichen werden abgewiesen. Custom und Preset haben eindeutig
   sichtbare Priorität. Neue Ausgangssequenz invalidiert alte Zuordnungen.
4. **Arbeitszustand/Speicher:** Defaults und WT/Mut-Tausch hinterlassen keine
   widersprüchlichen Sequenz-/Viewerpaare. App-Reset erhält einen fremden
   Testschlüssel am selben Origin. Nach Neuladen ist sichtbar, welche Texte
   wiederhergestellt wurden und welche Strukturdateien erneut zu laden sind.
5. **Komplex:** Für 3HS4 wird die verifizierte Zn-nahe AZM-Instanz gezielt gezoomt
   und als Quelle der Bindungsumgebung benutzt. Kontakte/Koordination sind korrekt
   bezeichnet; Kontaktanzeige AN/AUS und Linien löschen führen zu passender Anzeige
   und passenden Schalterzuständen. Ein anderer linker Datensatz wird nicht als
   passender CA2-Komplex behandelt.
6. **Vergleich:** Dieselbe Struktur, einmal starr gedreht/verschoben, erreicht nach
   geprüftem Cα-Fit RMSD <0,01 Å bei ausreichender Dateipräzision. Anzahl und Mapping
   sind sichtbar; ungeeignete Zuordnung wird blockiert. Die markierte Referenzposition
   trifft auch bei abweichender PDB-Nummerierung den richtigen Rest/Kette.
7. **Evidenz:** Experimentelle Struktur und KI-Modell werden sichtbar unterschieden.
   B-Faktor, tatsächlich verfügbare pLDDT-Daten und fehlende Konfidenzinformation
   erhalten passende Beschriftung/Legende. Ähnliche Struktur wird nicht automatisch
   als gleiche Funktion und eine einzelne Modellstruktur nicht als Faltungsverlauf ausgegeben.
8. **Lernbedienung:** Ein vorbereitetes Beispiel lässt sich bei 1024×768 und
   390 px Breite über die drei Bereiche bearbeiten; relevante Rückmeldungen stehen
   bei der Aktion, der Seiteninhalt läuft nicht horizontal über, Viewer/Funktionen
   sind erreichbar. Erklärungen sind auf Anforderung verfügbar; der Screenshot
   entspricht dem tatsächlich gewählten Daten-/Ansichtskontext.

## 8. Nachweisstellen im Quellcode

`index.html`: DOM/Styles am Dateianfang; `setModeUI`, `setStatus`, `loadDefaults`,
`restoreFromStorage`, `applyStyleBoth`, `highlightBoth`, `btnSwapWTMut`, `btnOverlay`,
`applyPocketView`, `drawHBondsApprox`, Kontakt-/Linien-Handler und Boot-Block.
`README.md` enthält nur Titel und Untertitel, also noch keine dokumentierte
Lernführung, Datenstrategie oder Abnahmeschritte.

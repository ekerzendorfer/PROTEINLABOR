# GEN-PROTEINWERKSTATT V0.1 – Vorschlag zur Autorenabstimmung

**Abstimmungsentwurf – Name und Architektur sind noch zu bestätigen. Dies ist keine veröffentlichte Hub-App.**

GENLAB und PROTEINLABOR bilden inzwischen eine fachlich geprüfte Grundlage.
Der nächste kleine Schritt kann ihre Zugänge und Forschungsfragen verbinden.
Dieser Entwurf macht den vorgesehenen Umfang vor der Umsetzung überprüfbar.
Die gemeinsame Entscheidung über Hubname und Architektur gehört ausdrücklich
zum ursprünglichen Autorenauftrag; sie wird hier für einen konkreten
V0.1-Vorschlag eingeholt.

## Name und Aufbau

**Empfohlener Name: GEN-PROTEINWERKSTATT**

**Untertitel: Genetischen Code, Proteinstruktur und Wirkung erforschen**

Die Umsetzung soll im bereits vorhandenen
[GEN-PROTEINWERKSTATT-Repository](https://github.com/ekerzendorfer/GEN-PROTEINWERKSTATT)
erfolgen. Dieses Repository ist derzeit leer; es enthält noch keine README,
Plan-Dateien oder App. Ein neues Repository wird nicht benötigt.

Vorgeschlagen ist eine **statische Startseite in einer HTML-Datei** mit drei
frei wählbaren Forschungskarten. Jede Karte nennt Leitfrage, Ziel, Werkzeug
und genaue Startschritte. Die abgenommenen Apps bleiben eigenständig.
Ihre Links öffnen einen neuen Tab; der Hub bleibt als Wegweiser verfügbar.
Zum Weiterarbeiten kehren die Lernenden in den jeweiligen App-Tab zurück.
Eine Pflichtreihenfolge zwischen den Wegen gibt es nicht.

Die folgenden Karten sind der konkrete Inhaltsvorschlag. Die Links führen
bereits zu den bestehenden Apps; sie stellen noch keine fertige Hub-App dar.

## Weg 1: Vom Codon zur Peptidkette

**Leitfrage:** Wie wird aus einer Basenfolge eine Aminosäurekette?

**Ziel:** Codons und Übersetzung untersuchen und die eigene Sequenz in ein
zweites Werkzeug übernehmen.

**[GENLAB öffnen](https://ekerzendorfer.github.io/GENLAB/)**

1. Wähle **Codierende DNA · 5′ → 3′**, **Fragment · ohne Startpflicht**
   und **1 · ab Base 1**. Gib `ATG GCT CCT TAA` ein.
   **Soll: Met–Ala–Pro / MAP, 3 Aminosäuren; Stop TAA separat ausgewiesen.**
   Ändere danach ein Codon und vergleiche Sequenz und Peptidzeichnung.
2. Klicke **FASTA kopieren**. FASTA ist ein Textformat mit einer Kopfzeile
   und der Aminosäuresequenz darunter.
3. Öffne [PROTEINLABOR](https://ekerzendorfer.github.io/PROTEINLABOR/), wähle
   **Sequenz & Mutation**, füge den Text in **FASTA des Ausgangsproteins**
   ein und klicke **Eingefügtes FASTA prüfen & übernehmen**. Kontrolliere
   die übernommene Sequenz und ihre Länge.

**Beim Wechsel beachten:** Die Übernahme erfolgt bewusst durch Kopieren und
Einfügen. Sie erzeugt eine eigene Proteinsequenz als Arbeitsgrundlage;
eine zugehörige 3D-Struktur oder Faltung entsteht dadurch nicht.

## Weg 2: Ein Wirkstoff am Enzym

**Leitfrage:** Wie kann Acetazolamid die Arbeit von CA2 beeinflussen?

**Ziel:** Den medizinischen Zusammenhang, das Wirkstoffmolekül und seine
experimentell bestimmte Bindungsumgebung untersuchen.

**[PROTEINLABOR öffnen](https://ekerzendorfer.github.io/PROTEINLABOR/)**

1. Wähle **Struktur & Funktion** und **CA2-Lernweg starten**
   (bei begonnenem Lernweg: **CA2-Lernweg fortsetzen**).
2. Folge den vorhandenen Schritten **Orientieren → Vermuten → Untersuchen →
   Begründen**. Lade den Referenzfall ausdrücklich mit **Komplex laden
   (3HS4: CA2 + Acetazolamid)**.
3. Untersuche AZM, das violette Zink und die Bindungsumgebung. Halte deine
   Vermutung, Beobachtung und Begründung in den vorhandenen Notizfeldern fest.

**Beim Wechsel beachten:** Dieser Weg verwendet den vorbereiteten
experimentellen CA2-Komplex. Er ist unabhängig von deiner eigenen Sequenz
aus Weg 1. Ein vorheriger Faltungslauf ist nicht erforderlich.

## Weg 3: Eine Aminosäure verändert sich

**Leitfrage:** Reicht ein ähnliches Proteinrückgrat für gleiche Funktion?

**Ziel:** Lokale Seitenketten und das globale Rückgrat unterscheiden und
die Grenzen einer Aussage über Enzymfunktion erkennen.

**[PROTEINLABOR öffnen](https://ekerzendorfer.github.io/PROTEINLABOR/)**

1. Wähle **Strukturvergleich** und **H94N-Lernweg starten**
   (bei begonnenem Lernweg: **H94N-Lernweg fortsetzen**).
2. Folge **Vermuten → Lokal beobachten → Rückgrat vergleichen → Begründen**.
   Nutze auf Aufforderung **Geprüftes CA2/H94N-Paar laden**, **Position 94 in
   beiden Strukturen zeigen** und **CA2 und H94N ausrichten**.
3. Trenne eigene Beobachtungen vom ergänzenden Fachwissen und übernimm bei
   Bedarf deine vier Einträge über **Mein Forschungsprotokoll → Protokoll
   kopieren**.

**Beim Wechsel beachten:** Verglichen werden die geprüften Quellen **3HS4
und 2H4N**. Das ist keine automatisch aus deiner Eingabe erzeugte Mutantenstruktur.

## Fachliche Grenzen und enger V0.1-Umfang

Die **30-AS-Grenze in GENLAB betrifft die 2D-Zeichnung und SMILES**, nicht
die vollständige Übersetzung als Text oder FASTA. Lange Sequenzen bleiben
möglich. Die CA2-Referenz mit 260 Aminosäuren und ihre experimentellen
Strukturen sind ein eigener Quellenfall. Ein eigener FASTA-Import wird
nicht automatisch CA2 zugeordnet. Begleitangaben aus der FASTA-Kopfzeile
werden in PROTEINLABOR nicht als geprüfte, strukturierte Herkunft übernommen.

V0.1 umfasst drei Karten, kurze Ziele, genaue Start- und Wechselhinweise
sowie die beschriebene manuelle Sequenzbrücke. Notizen verbleiben in den
jeweiligen Apps. Neue Viewer, eine Verschmelzung der Appcodes, ein neues
Dateiformat oder eine automatische Datenübergabe gehören nicht zu diesem
ersten Schritt. URL-Parameter für direkte Bereichswechsel werden nicht
zugesichert. ColabFold bleibt in den Apps freiwillig direkt erreichbar;
kein Weg setzt einen eigenen ColabFold-Lauf voraus. COX-LAB bleibt separat.

## Vorgeschlagene Abnahme nach der Umsetzung

**Diese Kriterien sind vorgeschlagen, noch nicht ausgeführt oder bestanden.**

1. **Orientierung:** Alle drei Fragen, Lernziele und Quellenfälle sind
   verständlich; jeder Weg nennt seine Ziel-App und die ersten Klicks.
2. **Einstieg:** Die App-Links öffnen die vereinbarten abgenommenen Stände.
   Die Startanweisungen führen zu den beschriebenen Funktionen.
3. **Sequenzbrücke:** Eine eigene GENLAB-Sequenz wird per FASTA vollständig
   übernommen; Länge und Inhalt stimmen, ohne automatische CA2- oder 3D-Zuordnung.
4. **Bedienung:** Hub und App bleiben in ihren Tabs erreichbar. Karten und
   Links funktionieren bei schmalem Fenster und per Tastatur; bestehende
   App-Notizen bleiben erhalten.

## Quellen und Stand

Bestandsprüfung: **05.12.2026**. Grundlage der Klickwege und
Schnittstellengrenzen sind **GENLAB V0.1a.1** und das inzwischen auf `main`
freigegebene **PROTEINLABOR V0.2b.3**:

- [GENLAB: Appcode](https://github.com/ekerzendorfer/GENLAB/blob/1c9a4d5c83f3f1bb0a47553fd1029f6fe67ae498/index.html)
- [GENLAB: Anbindungsplan](https://github.com/ekerzendorfer/GENLAB/blob/1c9a4d5c83f3f1bb0a47553fd1029f6fe67ae498/docs/GEN_PROTEINWERKSTATT_ANBINDUNG.md)
- [PROTEINLABOR: Appcode](https://github.com/ekerzendorfer/PROTEINLABOR/blob/3ffeffabe4f61f2bc445977c0f510c56e236878d/index.html)
- [PROTEINLABOR: README](https://github.com/ekerzendorfer/PROTEINLABOR/blob/3ffeffabe4f61f2bc445977c0f510c56e236878d/README.md)

Die App-Links in den Karten sind gepflegte öffentliche Einstiege. Bei der
V0.1-Umsetzung werden konkrete abgenommene Stände festgelegt; ein automatischer
Bereichswechsel über den Link ist damit nicht zugesichert.

## Erbetene Entscheidung

Die Zustimmung bestätigt **Name, Architektur und diesen begrenzten Umfang**.
Danach wird V0.1 als eigene Prüffassung mit Versionslink vorbereitet.
Die fertige Hub-App erhält anschließend ihre gesonderte Autorenabnahme
vor Veröffentlichung auf `main`.

> **GEN-PROTEINWERKSTATT, vorgeschlagene Architektur und V0.1-Umfang freigegeben.**

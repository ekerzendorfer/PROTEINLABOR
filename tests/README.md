# Regressionstests für PROTEINLABOR V0.1b.1

Die Tests lesen die tatsächlich versionierte App aus
`versions/v0.1b.1/index.html`. Sie enthalten keinen zweiten Übersetzer oder
Mutationsalgorithmus. `index.html` im Repository-Stamm wird nicht verändert.

## Reine Funktionstests

```bash
node --test tests/core.test.cjs
```

Erfordert Node.js. `load-app.cjs` lädt das echte Inline-Skript in eine isolierte
VM, führt aber weder den UI-Start noch 3Dmol/WebGL aus. Geprüft werden unabhängig
festgelegte Codons, Stop-/Restabschnitte, Protein-/FASTA-Validierung und Punktmutationen.

## Browserprüfstand: Ereignisse, Speicher und Offline-Verhalten

`tests/browser.html` über denselben HTTP-/HTTPS-Ursprung wie die versionierte App
öffnen und „Zustände und Offline-Fälle prüfen“ wählen. Der Prüfstand lädt
`../versions/v0.1b.1/index.html` und zeigt acht Prüfgruppen sowie einen JSON-Bericht
mit SHA-256 der tatsächlich geladenen Quelldatei an.

Die App läuft mit ihren tatsächlichen DOM-Ereignissen und Funktionen in einem
isolierten `srcdoc`-Frame. **Vor jedem Appstart** wird im noch leeren Frame
`localStorage` durch einen ausschließlich testeigenen In-Memory-Speicher ersetzt
und die Ersetzung geprüft. Gelingt das nicht, wird die App nicht gestartet.
Die Zwischenablage wird durch einen verweigernden Testzugriff ersetzt; der
manuelle Kopierersatz muss funktionieren. Der echte Browserspeicher und die
echte Zwischenablage werden nicht verändert.

Eine Content Security Policy blockiert externe Bibliotheken und Netzaufrufe;
WebGL-Kontexte werden gezielt verweigert. Geprüft werden der Ablauf
DNA → Protein/FASTA → Punktmutation, direkte Ergebnisinvalidierung bei Änderungen,
Stop ohne Aminosäure, eigene und ungültige FASTA-Einträge, sichere Wiederherstellung,
begrenztes Zurücksetzen und der Fallback bei Lese-/Schreibfehlern des Speichers.
Die Anzeige der eigentlichen 3D-Modelle, Modellzuordnung und Struktur-Fit bleiben
außerhalb dieses Prüfstands.

Der HTML-Prüfstand ist für eine echte Browserausführung vorgesehen. Eine reine
Syntaxprüfung ersetzt diese Ausführung nicht.

## Optional: automatisierte Browserausführung mit Playwright

```bash
node --test tests/offline-state.test.cjs
```

Erfordert Playwright für Node.js sowie Chromium. Standardpfad ist
`/usr/bin/chromium`; ein anderer Pfad kann über `CHROMIUM_PATH` gesetzt werden.
Die App wird von einem nur lokal erreichbaren HTTP-Server ausgeliefert.
Alle externen Requests werden blockiert; WebGL ist deaktiviert. Der Test injiziert
keinen Ersatz für 3Dmol. Sequenzarbeit und die echten UI-Ereignisse müssen trotzdem
funktionieren.

Jeder Fall verwendet einen eigenen Browserkontext und ausschließlich eigens
angelegte Test-Speicherdaten. Reset, blockierter Speicher und Quota-Fehler betreffen
keine reale Nutzersitzung. Getestet werden abhängige Ergebniszustände, ungültige
Eingaben, das neue Speicherpräfix, das Erhalten fremder/unbekannter Schlüssel und
der Speicherfehler-Fallback. Dies ist keine 3D- oder Strukturvergleichsabnahme.

Dieser separate Node-Prüfstand enthält sieben Gruppen. Er benötigt eine Umgebung,
in der Chromium tatsächlich starten darf; ein fehlgeschlagener Browserstart
liefert keine Aussage über die App. Optional lässt sich für die Node-Prüfstände
eine andere Appdatei mit `PROTEINLAB_HTML` angeben. Der Offline-Test gibt den
SHA-256 der tatsächlich geladenen HTML-Datei aus.

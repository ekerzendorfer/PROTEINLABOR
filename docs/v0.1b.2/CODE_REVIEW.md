# V0.1b.2 – gezielte Nachprüfung des Code-Reviews

**Stand: 30. November 2026. Ergebnis: 4/4 Prüfgruppen bestanden.**

Die vier zuletzt gemeldeten Integrationsfehler wurden am neu aufgebauten
Kandidaten erneut geprüft. Für diese vier Befunde besteht kein offener
Korrekturbedarf. Diese Notiz dokumentiert eine gezielte technische Nachprüfung;
sie ersetzt weder den Browserdurchlauf noch die Autorenabnahme.

## Geprüfter Stand

- Anwendung: [versions/v0.1b.2/index.html](../../versions/v0.1b.2/index.html)
- SHA-256 der tatsächlich ausgeführten HTML-Datei:
  `a5bd128c84586844f7532af8e896d4909f746a365c1cb509efc5c1569366f874`
- Parser: fester [3Dmol-3.0.0-Build](https://cdn.jsdelivr.net/npm/3dmol@3.0.0/build/3Dmol-min.js)
- SHA-256 des tatsächlich verwendeten Bibliotheksbuilds:
  `a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053`
- Strukturtext für den Komplexfall: lokal vorliegende [RCSB-PDB-Datei 3HS4](https://files.rcsb.org/download/3HS4.pdb),
  SHA-256 `318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb`.

Der geprüfte Kandidat enthält bereits die feste 3Dmol-3.0.0-Script-Adresse
mit SHA-256-Subresource-Integrity und `crossorigin="anonymous"`. Die
Nachprüfung verwendete denselben oben festgelegten Bibliotheksbuild.

## Methode

Ausgeführt wurden die tatsächlichen Inline-Skripte der Anwendung im
[isolierten Harness](../../tests/v0.1b.2/harness.cjs). Die
[Testhilfen](../../tests/v0.1b.2/support.cjs) stellen ein Sequenzpaar
`ACDE`/`APDE` und dessen PDB-Testdateien bereit. Die Atomdaten und Atomstile
stammen aus dem echten `3Dmol.GLModel`; DOM, WebGL-Zeichenfläche, Transport,
Zwischenablage und Speicher sind simuliert. Jeder Fall verwendet eine neue VM.

Die Darstellungsfehler werden gezielt in Viewer-Methoden ausgelöst. So lässt
sich prüfen, ob die Anwendung ihre Daten, Meldungen und Freigaben auch im
Fehlerpfad konsistent hält. Es werden keine echten Netzwerkzugriffe ausgelöst
und keine Browserdaten verändert.

## Portabler Prüfstand

Der vollständige [Reviewrunner](code-review-recheck.cjs) und die
[Ergebnisdatei des erneuten Laufs](code-review-results.json) sind hier abgelegt.
Die vier Prüfgruppen wurden nach der letzten Korrektur des Leerzustands beim
Strukturtausch unverändert am oben bezeichneten Kandidaten wiederholt.

Aufruf aus dem Repository-Stamm, mit lokal bereitgestelltem Bibliotheksbuild
und 3HS4-Strukturtext:

```sh
node docs/v0.1b.2/code-review-recheck.cjs ../pruefdaten/3Dmol-3.0.0-pinned.js ../pruefdaten/3HS4.pdb docs/v0.1b.2/code-review-results.json
```

Die ersten beiden Argumente sind frei wählbare Dateipfade. Das dritte Argument
ist optional; ohne dieses wird das Ergebnis nur auf der Konsole ausgegeben.
Der Runner findet Anwendung und Testhilfen relativ zu seiner Position im
Repository. Er enthält keine Pfade zu einer bestimmten Arbeitsumgebung.
Bibliothek und externe Strukturdatei werden nicht mitkopiert und müssen zu
den oben dokumentierten Hashes passen. Bei einem fehlgeschlagenen Prüffall
endet der Prozess mit einem Fehlerstatus.

## Ergebnisse und Reproduktion

### 1. Regulären PDB-Rest tatsächlich markieren – PASS

Sequenz- und Strukturpaar laden, Restnummer `2` eingeben und **Rest markieren**
auslösen. Auf beiden Seiten mit `viewer.selectedAtoms({chain: 'A', resi: 2})`
die realen Parseratome prüfen.

**Beobachtet:** links und rechts jeweils vier ausgewählte Atome. Der Parser
führt den leeren PDB-Insertionscode als ein Leerzeichen (`" "`). Alle jeweils
ausgewählten Atome erhalten sowohl `stick.color === 'magenta'` als auch
`sphere.color === 'magenta'`. Die Prüfung kontrolliert die Atomstile und nicht
nur die Erfolgsmeldung.

Die Korrektur setzt `icode` nur bei einem tatsächlichen Insertionscode und
prüft die reale Auswahl, bevor sie eine erfolgreiche Markierung zählt.

### 2. Darstellungsfehler nach Stil/Farbe und früher Viewer-Ausfall – PASS

Nach dem Laden beider Strukturen im linken Viewer `addModel` gezielt werfen
lassen:

```js
h.read("vWT.addModel = () => { throw new Error('injected addModel failure'); }");
await h.edit('style', 'line', 'change');
```

Den Fall in einer neuen VM mit `color` → `white` wiederholen. Als dritten
Teilfall die Bibliothek nach dem Laden aus dem VM-Kontext entfernen und ein
Stiländerungsereignis auslösen:

```js
delete h.context.$3Dmol;
await h.fire('style', 'change');
```

**Beobachtet:** Beide geprüften Strukturdatensätze bleiben unverändert. Bei
den Stil-/Farbfehlern enthält der linke Viewer null Modelle und
`structureRendered.wt` ist `false`. Die nahe Fehlermeldung bleibt erhalten;
linkes PNG, gemeinsame Rohansicht und Kamerakopplung sind unmittelbar gesperrt.
Beim frühen Viewer-Ausfall werden beide Renderstatus entwertet und beide
PNG-Schaltflächen gesperrt. Es ist kein zusätzlicher manueller Aufruf von
`refreshControls()` im Test erforderlich.

### 3. Komplex-Stylingfehler nach Datenübernahme – PASS

Zunächst das normale Paar laden. `vWT.setStyle` so ersetzen, dass nur eine
Auswahl mit `selection.hetflag === false` wirft; andere Aufrufe an die
Originalmethode weiterreichen. **Komplex laden** auslösen und die simulierte
Downloadantwort mit dem oben bezeichneten lokalen 3HS4-Text beantworten.
Damit scheitert gezielt die Komplexdarstellung nach dem gültigen Import.

**Beobachtet:** Der neue Datensatz bleibt mit Quelle `RCSB/PDB 3HS4`, Kontext
`complex` und 2.494 Parseratomen erhalten. Der linke Renderstatus ist `false`,
der Viewer ist geleert. Die Rückmeldung sagt ausdrücklich, dass die
Referenzdaten geprüft und übernommen wurden und ihre 3D-Darstellung
fehlgeschlagen ist. Sie behauptet nicht mehr, der vorherige Datensatz sei
erhalten geblieben. Linkes PNG, Pocket-PNG, gemeinsame Rohansicht und Sync
sind gesperrt; **Komplexansicht beenden** bleibt verfügbar.

### 4. Fehler beim Rendern der gemeinsamen Rohansicht – PASS

Nach Laden des Paares `vWT.render` so ersetzen, dass die Methode genau bei zwei
vorhandenen Modellen wirft. **Rohstrukturen gemeinsam anzeigen** auslösen.

```js
h.read(`
  globalThis.originalRender = vWT.render;
  vWT.render = function() {
    if (this.models.length === 2) throw new Error('injected overlay render failure');
    return originalRender.call(this);
  };
`);
await h.fire('btnOverlay');
```

**Beobachtet:** Beide geprüften Strukturdatensätze bleiben unverändert.
`overlayActive` und `structureRendered.wt` sind `false`, der linke Viewer
enthält null Modelle. Linkes PNG, gemeinsame Rohansicht und Sync sind gesperrt.
Die Meldung nennt den fehlgeschlagenen Anzeigeversuch und die erhaltenen
Strukturquellen. Das unveränderte rechte Modell bleibt darstellbar und sein
PNG verfügbar.

## Abgrenzung

Der Code-Review änderte keine Anwendungsdatei. Die genannten Fehlerpfade wurden
gezielt nachgeprüft; daraus wird kein neuer vollständiger Funktions- oder
visueller Browserdurchlauf abgeleitet. Die fachliche Auswahl des CA2-Liganden,
Zn-Stile, allgemeines Mapping und ein geometrischer Strukturfit bleiben den
gesondert vorgesehenen Entwicklungsschritten zugeordnet.

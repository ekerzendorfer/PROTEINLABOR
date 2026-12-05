# V0.2b.3 – geführter Mutationsweg mit eigenem Forschungsprotokoll

Aus der Repository-Wurzel:

```bash
node tests/v0.2b.3/run.cjs
```

Der Runner führt die neuen `*.test.cjs` aus diesem Verzeichnis und die
**30 unveränderten B1-/B2-Prüfungen** gegen die B3-App aus. Er ruft die alten
Runner nicht auf. Ausschließlich `tests/v0.2b.3/results.json` und
`tests/v0.2b.3/results.tap` werden neu geschrieben; die vier älteren
B1-/B2-Berichte werden vor und nach dem Lauf per SHA-256 verglichen.

Der erwartete Umfang beträgt **40 Tests**: zehn neue, gezielte Prüfgruppen
und die 30 bisherigen Tests einschließlich ihrer Unterfälle. Der JSON-Bericht
erfasst App, Testdateien, rekursiv eingebundene Hilfsmodule, Strukturdaten,
unabhängige numerische Referenz und gepinnte 3Dmol-Datei mit SHA-256.
Er bestätigt zusätzlich, dass diese Quellen während des Laufs unverändert
geblieben sind.

## Neue Risiken und Prüfpunkte

- **Bewusster Einstieg und Nebenwirkungsfreiheit:** Öffnen, Einklappen und
  die vier Lernschritte lösen weder einen Download noch eine Ausrichtung
  oder den Aufbau einer Molekülansicht aus. Vorhandene Original- und
  Überlagerungsmodelle behalten ihre Identität, Daten, echte CPU-Geometrie,
  Kameras und Clipping-Grenzen. Sequenzen, Kopplung und alte CA2-Notizen
  bleiben erhalten.
- **Wechsel zu Werkzeugen und Rückkehr:** Der Werkzeugwechsel benutzt
  vorhandene Ansichten. Die Rückkehr führt zur Rückgrat-Beobachtung in
  Schritt 3 und setzt den Fokus in deren Notizfeld, ohne die bereits
  ausgerichtete Ansicht neu zu berechnen oder zu bewegen.
- **Eigene Beobachtungen statt eingefügter Ergebnisse:** Das Protokoll
  enthält die vier eigenen Notizen und den festen Fall 3HS4/2H4N. Auch ein
  inzwischen berechneter RMSD wird nicht automatisch als Schülerantwort
  eingetragen. Die Anwendung bewertet die Texte nicht als fachlich richtig.
- **Klare Fallbindung:** Der Kontext richtet sich nach den tatsächlich
  geladenen Datensätzen. Ein anderer Text im PDB-Eingabefeld ersetzt noch
  keine Quelle. Manuelle Importe, die unabhängige Funktionsreferenz und ein
  erneutes Laden des kuratierten Paars erhalten die Lernnotizen. Deren
  Protokoll wird dabei keinem fremden Paar zugeschrieben.
- **Speichern und Wiederherstellen:** Schema 1, feste `caseId`, boolescher
  Aktivstatus, ganzzahliger Schritt 0–3 und vier Strings von höchstens
  2000 Zeichen werden geprüft. Ungültige Datensätze werden vollständig
  verworfen. Wiederhergestellte Notizen laden keine Moleküle nach. Der
  neue Versionsbereich liest keine alten Versionsschlüssel ein. Auch beim
  gleichzeitigen Wiederherstellen eigener Sequenzen und alter CA2-Notizen
  bleiben beide Lernwege erhalten. Der Wiederherstellungshinweis bleibt beim
  anschließenden Öffnen des Strukturvergleichs sichtbar und lesbar.
- **Text- und Speichergrenzen:** Lange Eingaben werden begrenzt; HTML-
  und Skriptzeichen bleiben wörtlicher Text. Bei blockiertem dauerhaftem
  Speicher bleiben die Notizen im Tab und im kopierbaren Protokoll nutzbar.
- **Gezieltes Zurücksetzen:** Abbruch der Bestätigung erhält die Notizen.
  Ein Neustart nur dieses Lernwegs löscht seine vier Felder und den Schritt,
  erhält aber Sequenzen, alte CA2-Notizen und Molekülansichten. Ein Neustart
  des Sequenzbeispiels erhält die Mutationsnotizen; das ausdrücklich
  bestätigte Zurücksetzen des gesamten Arbeitsstands löscht beide Lernwege.
- **Kopieren ohne verspätete Fokusübernahme:** Erfolg übergibt das komplette
  Protokoll mit echten Zeilenumbrüchen; unmittelbares Scheitern bietet ein
  schreibgeschütztes, markiertes Textfeld zum manuellen Kopieren. 18 Fälle mit verspätetem
  Erfolg beziehungsweise Fehler prüfen Änderungen, Schrittnavigation,
  Einklappen des Lernwegs oder des Protokolls, Bereichswechsel, Quellenwechsel, Lernweg-Reset,
  Beispiel-Neustart und Gesamt-Reset. Alte Ergebnisse dürfen weder aktuelle
  Hinweise überschreiben noch verborgenen Text markieren oder den Fokus
  nachträglich übernehmen.

## Wiederverwendete B1-/B2-Prüfungen

Die unveränderten Dateien `pair-risk.test.cjs`, `math.test.cjs` und
`lifecycle.test.cjs` prüfen erneut das kuratierte Quellenpaar, seine atomare
Übernahme, Lade-Rennen, zulässige Atome, Restnummerierung, starre Ausrichtung,
unabhängige NumPy-SVD-Referenz und mathematische Sonderfälle. Sie prüfen
auch Originalerhalt, Darstellungskopien, Rollenfarben in echter
CPU-Kugelgeometrie, Quellenumschaltung, Kameraerhalt, separate PNG-Quelle,
Schließen, erneutes Öffnen und wiederholbare Fehlerbehandlung.

Der numerische Sollwert bleibt **0,2934184945251847 Å** für alle 257
zugeordneten Cα-Paare an P00918-Positionen 4–260. Der alte Oracle und die
historischen Testdateien werden nicht geändert.

## Voraussetzungen und Grenzen

Die vorhandene gepinnte 3Dmol-Testabhängigkeit liegt unter
`../protein-audit/3Dmol-3.0.0-pinned.js`, relativ zum Repository.
`PROTEINLAB_3DMOL` erlaubt einen anderen Speicherort. Der Runner verlangt
unabhängig vom Pfad den SHA-256-Wert
`a886e24944310cea8111915209efb2c1246e327858a898ad56ac90fccc314053`.
Mit `PROTEINLAB_HTML` lässt sich ein anderer expliziter Kandidatenpfad prüfen.

Das B3-Harness verwendet die vorhandenen Hilfen unverändert. DOM, Fokus,
Netzwerkantworten, Speicherung und GPU-Ausgabe bleiben simuliert. Parser,
Kamerafunktionen, Koordinatenübernahme und CPU-Geometrie stammen aus der
echten gepinnten 3Dmol-Datei. Echte Browserberechtigungen, Tab-Reihenfolge,
Scrollverhalten, Vorlesesoftware, Fensterlayout, Gesten und PNG-Bildinhalte
gehören zur gesonderten Browser- und Autorenprüfung.

Die Tests beurteilen keine Schülerantwort als richtig oder falsch.
Die geometrische Ausrichtung liefert keine Messung von Enzymaktivität
oder Bindungsaffinität und keinen isolierten Nachweis einer Mutationswirkung.

# V0.2b.1: geprüftes experimentelles CA2/H94N-Paar vorbereiten

Für den Einstieg in den Mutationsvergleich müssen Lernende bisher geeignete
Strukturdateien selbst auswählen und ihre Restnummern, Liganden und
Metallionen unterscheiden. V0.2b.1 bereitet dafür ein fachlich kuratiertes,
bewusst ladbares Beispiel im bestehenden Strukturvergleich vor:
**3HS4 ohne H94N links, 2H4N mit H94N rechts**.

**Status: Prüffassung; Autorenabnahme offen.** Die öffentliche Startdatei
bleibt V0.2a.4. Dieser PR enthält keine Veröffentlichung der neuen Funktion
als `index.html` auf `main`.

## Änderungen

- Unveränderte Original-PDBs sind auf Datencommit
  `2c3487e903fdf6184171ec57a42280d4e8241f16` fixiert. Das Manifest enthält
  Prüfsummen, Parseoptionen, Atomzahlen und 257 explizite Restzuordnungen je
  Struktur; Fachbelege und Reproduktion liegen bei.
- Beide Quellen werden vor einer gemeinsamen Übernahme auf Integrität,
  Sequenz, Mapping und tatsächliche Atomidentitäten geprüft. Download- und
  Prüfungsfehler erhalten vorherige Quellen und Ansichten. Veraltete
  Antworten überschreiben keine neueren Aktionen.
- Angezeigt werden Protein A, genau ein AZM und das ausgewählte aktive Zn.
  Insbesondere bleiben zusätzliches Zn A263 in 2H4N sowie weitere AZM,
  Glycerol und Wasser in 3HS4 ausgeblendet. Eigene Sequenzen und Lernnotizen
  bleiben unabhängig vom Referenzpaar.
- Rest 94 lässt sich beidseitig hellgrün markieren und zusammen mit AZM/Zn
  betrachten. Stil-/Farbwechsel erhalten Markierung und lokale Kameras.
  Kamerakopplung bleibt verfügbar; gemeinsame Rohansicht, Rollentausch und
  Kettenwechsel sind für die kuratierten Quellen gesperrt.
- Quellenkarten und kurze Fachhinweise erklären Herkunft, fehlende
  Koordinaten und den Unterschied zwischen P00918-Position und PDB-Nummer.
  Es wird kein Strukturfit, RMSD oder Funktionsverlust aus den Bildern abgeleitet.

## Prüfung

- **13/13 gezielte Tests bestanden**; App-SHA-256
  `eaee51ca7431394e3c3be2618463563c598573f3f84887f5d9b67ea25460cbcd`.
- **Datenreproduktion bestanden**: Originalprüfsummen, aktuelle SIFTS- und
  Sequenzzuordnung, PDB/mmCIF-Atomidentität und identisch erzeugtes Manifest.
- Echte 3Dmol-Parser-, Kamera- und CPU-Geometriefunktionen sowie echtes Web
  Crypto; **DOM, Transport und GPU-Ausgabe sind simuliert**.
- **Umfangsprüfung bestanden:** 201/201 geschützte Dateien unverändert;
  öffentliche V0.2a.4-Startdatei, elf Versionsarchive, 99 historische
  Dokumente, 90 Testdateien und vier geprüfte Bereiche im neuen Kandidaten
  bleiben byteidentisch.
- **Live-Browserprüfung:** beide fixierten Quellen samt Integritätsprüfung
  und korrekten Karten in der endgültigen App bestätigt. Navigation,
  AZM-Inhalte und Notizerhalt wurden auf `447a714` geprüft; der betreffende
  Lernweg und sein JavaScript sind unverändert übernommen.
  `Renderer.initGL` scheitert im entfernten Prüfbrowser in beiden Feldern;
  Status und gesperrte Position-94-/Kamera-/PNG-Werkzeuge weisen dies aus.
  Keine sichtbare 3D-Szene oder PNG-Ausgabe als bestanden behauptet.
- **Layout der endgültigen App im echten Browser geprüft:** bei 390, 560,
  900 und 1348 px eingestellter Rahmenbreite kein horizontaler Überlauf;
  passende Anordnung auch mit geöffneten Quellenhinweisen und Warnmeldungen.
- **Onlineprüfung der Autorenanleitung bestanden:** vier vollständige
  Prüfgruppen, vier aktive, unmarkierte Kontrollkästchen, funktionierende
  Sprungmarken und korrekter Link zur endgültigen App. Der
  [Browsernachweis](browser-check.json) dokumentiert Codefassungen und Grenzen.
- **Realer 3D-Durchlauf noch offen:** sichtbare Moleküle, Markierung,
  Kamerabedienung und PNG-Bildinhalt benötigen einen funktionierenden
  WebGL-Browser.
- **Autorenfreigabe steht aus.** Frühere Freigaben gelten weiter für ihre
  jeweiligen Versionen. Andere Repositories werden nicht geändert.

Reproduktion:

```bash
node tests/v0.2b.1/run.cjs
python docs/v0.2b.1/curation/curate.py --check
```

## Review

- [Feste Prüffassung, Codecommit bd1e798](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/bd1e798ad76e4300070f465a976c5f9196ccc0ac/versions/v0.2b.1/index.html)
- [Autorenanleitung im Browser](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/review/proteinlabor-v0.2b.1/docs/downloads/V0.2b.1_ABNAHME.html)
- [Technischer und fachlicher Prüfbericht](../V0.2b.1_PRUEFUNG.md)
- [Quellendaten und Fachprüfung](curation/README.md)

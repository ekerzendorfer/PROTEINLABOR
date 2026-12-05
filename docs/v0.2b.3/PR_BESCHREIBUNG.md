Der abgenommene CA2/H94N-Vergleich bietet lokale Ansichten und eine gemeinsame
Cα-Überlagerung. Lernende benötigen eine klare Abfolge, um eigene Vermutungen,
Beobachtungen und die Aussagegrenzen dieses Vergleichs festzuhalten.
V0.2b.3 ergänzt dafür einen optionalen Lernweg mit Forschungsprotokoll.

**Status: Prüffassung; Autorenabnahme offen.** Der öffentliche Einstieg bleibt
beim über PR 11 veröffentlichten V0.2b.2-Stand. B3 wird erst nach seiner
eigenen Autorenfreigabe auf `main` veröffentlicht.

## Änderungen

- Vier Schritte: **Vermuten → Lokal beobachten → Rückgrat vergleichen →
  Begründen**, jeweils mit eigenem Notizfeld und passender Aufgabenstellung.
- Fokuswege zu den bestehenden Vergleichswerkzeugen und zurück zur
  Vergleichsnotiz. Die Lernnavigation lädt keine Struktur, berechnet keinen
  Fit und bewegt keine vorhandene Ansicht.
- Vier getrennt gespeicherte Notizen und ein vollständig kopierbares
  Forschungsprotokoll mit echten Zeilenumbrüchen. Kein automatischer RMSD-
  Eintrag und keine fachliche Bewertung der Schülertexte.
- Fester Bezug auf 3HS4/2H4N auch bei Quellenwechsel und Neuladen;
  unabhängige CA2-Notizen bleiben erhalten. Gezielt bestätigter Neustart
  löscht nur die vier H94N-Notizen und ihren Lernschritt.
- Kompaktes Fachwissen in Schritt 4 trennt lokale Seitenkettenchemie,
  globalen Cα-Vergleich und die daraus nicht ablesbare Aktivität oder
  Bindungsaffinität. Primärquellen und fachlicher Abgleich liegen bei.

## Prüfung

- **40/40 Tests bestanden:** zehn neue Lernweg-Prüfgruppen und alle
  30 unveränderten B1-/B2-Prüfungen gegen B3. Einschließlich strengem
  Restore, 18 verspäteten Clipboard-Fällen, numerischem Oracle,
  tatsächlicher 3Dmol-CPU-Geometrie und Zustandserhalt.
- **255 bestehende Dateien unverändert**, einschließlich öffentlichem
  B2-Index, 13 Versionsarchiven, Originaldaten und historischen Nachweisen.
  README/CHANGELOG dürfen die neue Prüffassung nennen. Kuratierung,
  Fit-Mathematik, Viewer-Lebenszyklus und bisherige Funktionskarte sind
  bytegleich erhalten.
- Live-Browser bestätigt Lernnavigation, vollständige Zwischenablagenkopie
  mit 24 Zeilen, Wiederherstellung samt sichtbarem Hinweis, Fokuswege,
  Quellenhinweis und isoliertes Zurücksetzen. Der vorhandene Fit zeigt
  **0,293 Å / 257 Atompaare**. Einzelprotokoll und gesonderte Layoutnachweise:
  [browser-check.json](https://github.com/ekerzendorfer/PROTEINLABOR/blob/review/proteinlabor-v0.2b.3/docs/v0.2b.3/browser-check.json).
- Die bekannte Cloud-WebGL-Grenze erlaubt in diesem Lauf keinen neuen
  Nachweis sichtbarer Molekülgeometrie, echter Kamerabilder oder PNG-Pixel.
  B2 besitzt seine frühere reale Autorenabnahme; die B3-Lernführung erhält
  eine eigene Prüfung mit sichtbaren Ansichten.

```bash
node tests/v0.2b.3/run.cjs
python docs/v0.2b.3/scope-check.py
python docs/v0.2b.3/build-guide.py
```

## Autorenprüfung

Vier Gruppen mit genauer Bedienfolge und Soll-Ergebnis, etwa **10–12 Minuten**:

- [Feste Prüffassung 4591c15](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/4591c15b13e7ea751a0e41d44ae6a99c2fea98c1/versions/v0.2b.3/index.html)
- [Vollständige Anleitung im Browser](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/962b0be0c128c5932636a45f7c0f1b64512fff11/docs/downloads/V0.2b.3_ABNAHME.html)
- [Prüfbericht](https://github.com/ekerzendorfer/PROTEINLABOR/blob/review/proteinlabor-v0.2b.3/docs/V0.2b.3_PRUEFUNG.md)
- [Fachlicher Nachweis](https://github.com/ekerzendorfer/PROTEINLABOR/blob/review/proteinlabor-v0.2b.3/docs/v0.2b.3/LEARNING_SCIENCE.md)

Keine Änderungen an anderen Repositories. Der Artikelchat erhält den
abgenommenen Stand weiterhin über die Übergabe durch den Autor.

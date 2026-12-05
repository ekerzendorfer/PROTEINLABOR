Der getrennte CA2/H94N-Vergleich erleichtert das Betrachten der beiden Quellen.
Für einen räumlichen Vergleich müssen die entsprechenden Rückgratpunkte
zusätzlich geometrisch ausgerichtet werden. V0.2b.2 ergänzt dafür eine bewusst
aufrufbare gemeinsame Ansicht mit erklärtem Cα-RMSD.

**Status: Prüffassung; Autorenabnahme offen.** Der öffentliche Einstieg bleibt
V0.2b.1. Die neue Funktion wird erst nach ihrer eigenen Autorenfreigabe auf
der öffentlichen Startseite veröffentlicht.

## Änderungen

- Starre Ausrichtung aller 257 zugeordneten Cα-Paare an P00918-Positionen 4–260,
  einschließlich 94; gleiche Gewichte, ohne Spiegelung, Skalierung oder
  Ausreißerentfernung. Anzeige **0,293 Å** mit Berechnungsumfang und Grenzen.
- Separate Darstellung mit unveränderten Originalansichten: 3HS4 blau,
  2H4N kupferorange. Eine frische 2H4N-Modellkopie einschließlich AZM/Zn erhält
  dieselbe starre Transformation. Bindungen und Sekundärstruktur bleiben erhalten.
- Gesamt-/Position-94-Ansicht, Ein-/Ausblenden einzelner Quellen, eigener
  beschrifteter PNG-Export und Schließen. Wiederholtes Öffnen beginnt aus den
  Originalkoordinaten; Quellenwechsel und Reset verwerfen die alte Überlagerung.
- Kompakte Erklärung für AHS: ähnliche Rückgratpositionen sind keine Messung
  von Enzymaktivität oder AZM-Affinität. Primärquellen und reproduzierbare
  unabhängige Referenzrechnung liegen bei.

## Prüfung

- **30/30 gezielte Tests bestanden:** 5 mathematische, 12 Ansichts-/Zustandstests
  und 13 unveränderte B1-Regressionsprüfungen gegen den B2-Kandidaten.
- Horn-Jacobi-Apprechnung stimmt mit unabhängiger NumPy-SVD überein; alle
  257 Einzelabstände und alle transformierten Modellatome sind geprüft.
- Echte gepinnte 3Dmol-Parser-, Koordinaten-, Kamera- und CPU-Geometriefunktionen;
  DOM, Transport und GPU-Ausgabe sind im Testlauf simuliert.
- **232 bestehende Dateien unverändert**, einschließlich öffentlichem B1-Index,
  zwölf Versionsarchiven, Originaldaten und historischen Prüfdateien.
  Vollständiger begrenzter Codeunterschied und erhaltene bisherige Fachbereiche geprüft.
- Live-Browser bestätigt Datenprüfung, **0,293 Å / 257 Paare**, Methodenhilfe,
  Schließen und verständliche Fehlerzustände. Die bekannte Cloud-WebGL-Grenze
  verhindert einen visuellen 3D-/PNG-Nachweis; dafür bleibt die Autorenabnahme offen.
- Layout bei 390, 560, 900 und 1348 px Rahmenbreite ohne horizontalen Überlauf.
  Vollständige Browseranleitung mit vier offenen Gruppen und festen App-Links geprüft.

```bash
node tests/v0.2b.2/run.cjs
python docs/v0.2b.2/science/ca2_h94n_fit.py --check
python docs/v0.2b.2/scope-check.py
```

## Autorenprüfung

- [Feste Prüffassung ce22ac7](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/ce22ac707fb4a3300c346ab1219e79901047e3ce/versions/v0.2b.2/index.html)
- [Vollständige Anleitung im Browser](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/e87ca3a605d329c21eed3afa35839e4d234dd54b/docs/downloads/V0.2b.2_ABNAHME.html)
- [Prüfbericht](https://github.com/ekerzendorfer/PROTEINLABOR/blob/review/proteinlabor-v0.2b.2/docs/V0.2b.2_PRUEFUNG.md)
- [Fachlicher und numerischer Nachweis](https://github.com/ekerzendorfer/PROTEINLABOR/blob/review/proteinlabor-v0.2b.2/docs/v0.2b.2/science/README.md)

Keine Änderungen an anderen Repositories. Der Artikelchat erhält den
abgenommenen Stand weiterhin nur über eine Übergabe durch den Autor.

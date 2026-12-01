# Feste Referenzdaten für V0.1b.3

`3HS4.pdb` ist die unveränderte offizielle Koordinatendatei von
<https://files.rcsb.org/download/3HS4.pdb>, abgerufen am 1. Dezember 2026.
Der zugehörige Eintrag ist <https://www.rcsb.org/structure/3HS4>.

SHA-256:
`318c38f8cac9a06b3a42f9f9b1017421668f895621300b8d20abb3cdb254b6bb`

`expected-geometry.json` hält die unabhängig vom Appcode aus diesen Koordinaten
berechneten Sollwerte fest: vier Zn-Koordinationsabstände, die drei AZM-Abstände
zum Zink, die Proteinreste innerhalb von 4 bzw. 6 Å um AZM A701 und sämtliche
neun O/N-Atompaare bis 3,5 Å. Es werden nur die modellierten Atome der Datei
berücksichtigt, keine kristallographischen Nachbarn. Wasser und Glycerol sind
keine Proteinreste und gehören nicht zu dieser Kontaktzählung. Ein geometrisch
kurzer O/N-Abstand ist kein eigenständiger Nachweis einer Wasserstoffbrücke.

Die Datei enthält die Daten der gesonderten fachlichen Prüfung. Die Tests
vergleichen konkrete Atomkennungen und vollständige Restmengen mit diesen
festen Sollwerten, statt lediglich die Berechnungsfunktion nachzubauen.

`expected-mapping.json` enthält die unabhängig geprüften 260 Zuordnungen,
einschließlich der drei Positionen ohne Koordinaten und der Nummerierungslücke.
Die Positionszuordnung verwendet zusätzlich die offizielle Polymerzuordnung in
<https://files.rcsb.org/download/3HS4.cif> und die UniProt-Referenz P00918:
<https://rest.uniprot.org/uniprotkb/P00918.fasta>.

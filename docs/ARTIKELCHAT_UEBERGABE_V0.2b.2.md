# Übergabe an den Artikelchat – PROTEINLABOR V0.2b.2

**Stand: 05.12.2026. Zur Weitergabe durch den Autor.**

## Freigegebener Stand

Der Autor hat den vollständigen Durchlauf bestätigt:
**„1–4 bestanden, V0.2b.2 freigegeben.“**
Die Freigabe umfasst die tatsächlich sichtbare CA2/H94N-Überlagerung,
Rollen- und Elementfarben, Gesamt-/Position-94-Ansicht, Ein-/Ausblenden,
RMSD-Erklärung, Schließen und erneutes Ausrichten. **Der PNG-Export mit
Molekülen, gewähltem Bildausschnitt und Quellen-/RMSD-Beschriftung war
ausdrücklich Teil der bestandenen Gruppe 2.** Die ursprünglichen Ansichten,
Kamerakopplung, Sequenzen und Lernnotizen bleiben bei der Bedienung der
Überlagerung erhalten.

- [Öffentlicher PROTEINLABOR-Einstieg](https://ekerzendorfer.github.io/PROTEINLABOR/)
- [Feste abgenommene V0.2b.2-Codefassung](https://raw.githack.com/ekerzendorfer/PROTEINLABOR/ce22ac707fb4a3300c346ab1219e79901047e3ce/versions/v0.2b.2/index.html)
- [Abgeschlossenes Abnahmearchiv im Browser](https://ekerzendorfer.github.io/PROTEINLABOR/docs/downloads/V0.2b.2_ABNAHME.html)
- [Technischer und fachlicher Prüfbericht](V0.2b.2_PRUEFUNG.md)
- [Fach- und Rechennachweis mit Originalquellen](v0.2b.2/science/README.md)

Der feste Versionslink bewahrt exakt den geprüften Code einschließlich
seiner damaligen Prüffassungskennung. Die vier ursprünglichen Prüfgruppen
bleiben als unverändertes Archiv erhalten; die Freigabe steht im Dokumentrahmen.

## Was hinzugekommen ist

Im **Strukturvergleich** lädt der bisherige Knopf das kuratierte experimentelle
Paar **3HS4 mit CA2 ohne H94N** und **2H4N mit H94N**. Der zusätzliche Knopf
**CA2 und H94N ausrichten** öffnet eine eigene gemeinsame Ansicht. 3HS4 bleibt
fest; eine frische Kopie von 2H4N einschließlich ihres ausgewählten AZM und
aktiven Zinks wird als Ganzes gedreht und verschoben. Die beiden bisherigen
Einzelansichten behalten ihre Originalkoordinaten und Bedienzustände.

Blau kennzeichnet 3HS4, kupferorange 2H4N. Mit **Position 94 im Vergleich**
lassen sich die Histidin-Ringseitenkette und die Asparagin-Amidgruppe in ihrer
Umgebung betrachten. Das gezielte Einblenden jeweils nur einer Quelle hilft,
überlappende Atome zuzuordnen. Der eigene PNG-Export übernimmt den aktuellen
gemeinsamen Ausschnitt samt Quellen- und RMSD-Beschriftung.

## Didaktischer Kern für Teil 3

Die Ausrichtung verwendet **alle 257 eindeutig zugeordneten Cα-Paare** an
P00918-Positionen 4–260, einschließlich Position 94. Alle Paare zählen gleich;
kein größerer Abstand wird ausgeschlossen. Es gibt keine Spiegelung,
Skalierung oder Verformung. Die angezeigte Vergleichsgröße lautet
**Cα-RMSD: 0,293 Å · 257 Atompaare**. Seitenketten, AZM und Zn werden mitbewegt,
sind aber keine zusätzlichen Fit-Paare.

Ein ähnliches Proteinrückgrat schließt eine veränderte lokale chemische
Umgebung nicht aus. Genau daran lässt sich die Frage entwickeln, ob ähnliche
räumliche Gerüste auch gleiche Funktion bedeuten. Der RMSD beschreibt
geometrische Abstände nach der Ausrichtung; er misst weder Enzymaktivität
noch AZM-Affinität. Die zwei Quellen stammen aus unterschiedlichen
Experimenten. Daher lässt sich nicht jede Abweichung isoliert H94N zuschreiben.

Der medizinische AZM-Einstieg, das Molekülporträt mit SMILES-Weitergabe und
die bisherige Fachbegleitung bleiben erhalten. Die Studie und die
Strukturquellen dienen zur fachlichen Einordnung; ein neuer Aktivitätsversuch
oder eine neue Proteinstrukturvorhersage werden nicht behauptet.

## Nachweise und nächster Schritt

**30/30 gezielte technische Tests bestanden:** unabhängiger NumPy-SVD-Vergleich,
mathematische Sonderfälle, echte 3Dmol-CPU-Geometrie, Zustandserhalt und
13 unveränderte B1-Regressionsprüfungen. Der entfernte Prüfbrowser konnte
wegen seiner WebGL-Grenze keine Molekülüberlagerung oder PNG-Bildinhalte zeigen.
**Davon getrennt hat der Autor den vollständigen realen 3D- und PNG-Durchlauf
bestanden.** Die historischen Nachweise bleiben unverändert erhalten.

Der Umfangstest ist im unveränderlichen vollständigen Reviewcheckout
`beb5a4b63bfc7e2b7b41bb307d3d90073e3235c4` zu reproduzieren. Nach der Freigabe
wird die öffentliche Startdatei bewusst auf V0.2b.2 umgestellt; der gesonderte
Releasevergleich und die Hinweise im Prüfbericht berücksichtigen dies.

Als nächster eigener Schritt ist **V0.2b.3 mit einem geführten Mutationsweg**
beauftragt: Vermutung, lokaler Vergleich an Position 94, Untersuchung des
gemeinsamen Rückgrats und begründete Schlussfolgerung mit Forschungsprotokoll.
Diese Lernbegleitung ist noch nicht Teil der B2-Freigabe und erhält ihre
eigene Prüfung und Autorenabnahme.

GENLAB, MOLLAB-PRO, GEN-PROTEINWERKSTATT und COX-LAB wurden durch V0.2b.2
nicht verändert. Neue Repositories sowie Hubname und Architektur bleiben
gesondert abzustimmen. Diese Zusammenfassung übergibt der Autor an den Artikelchat.

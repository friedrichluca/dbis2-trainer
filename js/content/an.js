{ const { I, Q, T, G, O, S, topic } = window.DSL;
topic({ id: 'an1', d: 'an', nr: '2.1', name: 'OLTP, OLAP und Star-Schema', house: 'Markthalle', ref: 'Kap. 3, Abschnitt Data Warehouse', games: [], parts: [
  { title: 'Kasse oder Chefetage?', steps: [
    I('OLTP ist die Kasse, OLAP die Chefetage', '<b>OLTP:</b> viele kurze Vorgänge im Tagesgeschäft.<br><b>OLAP:</b> wenige lange Auswertungen über riesige Datenmengen.'),
    S('OLTP oder OLAP?', ['OLTP', 'OLAP'], [['Ticket buchen', 0], ['Umsatz der letzten 5 Jahre je Region', 1], ['viele gleichzeitige Transaktionen', 0], ['historische Daten', 1], ['liest wenige Datensätze', 0], ['fast nur lesend', 1]], 'Genau diese Kriterien werden in der Prüfung gern als Tabelle abgefragt.'),
    Q('Warum wertet man nicht direkt auf der Kassen-Datenbank aus?', ['Lange Auswertungen würden das Tagesgeschäft bremsen', 'OLTP-Datenbanken können kein SUM', 'Weil SQL dort verboten ist'], 'Außerdem liegen die Daten in vielen verschiedenen Quellen.'),
    O('So kommen Daten ins Data Warehouse:', ['Extract', 'Transform', 'Load'], 'Beim Data Lake ist es ELT: erst laden, bei Bedarf umformen.') ] },
  { title: 'Der Stern', steps: [
    I('Eine große, viele kleine Tabellen', 'In der Mitte steht die <b>Faktentabelle</b> (Verkäufe, riesig). Drumherum stehen <b>Dimensionen</b>: Zeit, Produkt, Filiale. Fremdschlüssel verbinden sie.'),
    S('Fakt oder Dimension?', ['Faktentabelle', 'Dimension'], [['verkaufte Anzahl', 0], ['Fremdschlüssel auf Zeit', 0], ['Produktgruppe', 1], ['Quartal', 1], ['Land der Filiale', 1]], 'Kennzahlen stehen im Fakt, Beschreibungen in der Dimension.'),
    Q('Dimensionstabellen sind nicht normalisiert. Warum ist das in Ordnung?', ['Sie sind klein und werden fast nur gelesen', 'Weil Oracle das verlangt', 'Weil sie keine Schlüssel haben'], 'Man spart Joins. Update-Anomalien sind kaum ein Thema.'),
    Q('Was macht das Snowflake-Schema anders?', ['Es normalisiert die Dimensionen', 'Es hat keine Faktentabelle', 'Es hat mehrere Faktentabellen'], 'Mehr Joins, weniger Redundanz. Mehrere Faktentabellen heißen Galaxy.') ] },
  { title: 'Rauf und runter', steps: [
    I('Roll-up und Drill-down', '<b>Roll-up:</b> gröber, weniger Attribute im GROUP BY.<br><b>Drill-down:</b> feiner, mehr Attribute.'),
    Q('Von „pro Monat“ zu „pro Jahr“ ist ein …', ['Roll-up', 'Drill-down', 'Slice'], 'Man fasst zusammen, es wird gröber.'),
    S('Slice oder Dice?', ['Slice', 'Dice'], [['Nur das Jahr 2025', 0], ['Jan bis März und zwei Regionen', 1], ['eine Dimension fällt weg', 0], ['Teilwürfel, gleiche Dimensionen', 1]], 'Slice schneidet eine Scheibe, Dice einen kleineren Würfel.'),
    S('Data Warehouse oder Data Lake?', ['Data Warehouse', 'Data Lake'], [['Schema steht vor dem Laden fest', 0], ['Rohdaten in jedem Format', 1], ['ETL', 0], ['Schema-on-Read', 1]], 'Ein ungepflegter Data Lake heißt auch Data Swamp.') ] }
] });

topic({ id: 'an2', d: 'an', nr: '2.2', name: 'Data Cube, ROLLUP, GROUPING SETS', house: 'Würfelhaus', ref: 'Kap. 3, Folien 77–101', games: ['cube'], sql: 'cube', parts: [
  { title: 'Alle Summen auf einmal', steps: [
    I('CUBE rechnet jede Kombination', '<code>GROUP BY CUBE (region, jahr)</code> liefert vier Arten von Zeilen: je Region und Jahr, je Region, je Jahr und die Gesamtsumme.'),
    I('NULL heißt hier „alle“', 'In den Summenzeilen steht NULL, wo zusammengefasst wurde. Diese NULLs macht der <b>Cube</b>, sie kommen nicht aus den Daten.', { t: [['region', 'jahr', 'umsatz'], ['Süd', '2025', '40'], ['Süd', 'NULL', '90'], ['NULL', '2025', '70'], ['NULL', 'NULL', '160']] }),
    Q('Was bedeutet die Zeile (NULL, 2025, 70)?', ['Umsatz 2025 über alle Regionen', 'Umsatz einer unbekannten Region', 'Ein Fehler in den Daten'], 'NULL bei region heißt: über alle Regionen summiert.'),
    Q('Welche Zeile ist die Gesamtsumme?', ['(NULL, NULL, 160)', '(Süd, NULL, 90)', '(NULL, 2025, 70)'], 'Beide Dimensionen sind zusammengefasst.') ] },
  { title: 'Zeilen zählen und filtern', steps: [
    I('Die Eins-plus-Regel', 'Jede Dimension bekommt einen Wert „alle“ dazu. 4 Regionen und 3 Jahre: (4 + 1) · (3 + 1) = <b>20 Zeilen</b>.'),
    Q('2 Regionen, 5 Jahre, alles kommt vor. Zeilen im Cube?', ['18', '10', '17'], '(2 + 1) · (5 + 1) = 18.'),
    I('Filtern mit IS NULL', 'Dimension soll zählen: <code>IS NOT NULL</code>. Dimension soll zusammengefasst sein: <code>IS NULL</code>.'),
    G('Umsatz je Region über alle Jahre, ohne Gesamtsumme:', 'SELECT region, umsatz FROM cube\nWHERE region ___ AND jahr ___', ['IS NOT NULL', 'IS NULL'], ['= NULL'], '= NULL ist nie wahr. Mit NULL vergleicht man nur per IS.'),
    Q('Warum UNIQUE (region, jahr) statt PRIMARY KEY?', ['Ein Primärschlüssel verbietet NULL', 'UNIQUE ist schneller', 'CUBE kennt keine Schlüssel'], 'In den Summenzeilen steht NULL, also würde das INSERT scheitern.') ] },
  { title: 'ROLLUP und GROUPING SETS', steps: [
    I('ROLLUP streicht von rechts', '<code>ROLLUP (land, stadt)</code> liefert (land, stadt), (land) und (). Gut für Hierarchien.'),
    Q('Wie viele Gruppierungen liefert ROLLUP (a, b, c)?', ['4', '8', '3'], 'n + 1. CUBE dagegen liefert 2ⁿ = 8.'),
    Q('Welche fehlt bei ROLLUP (land, stadt)?', ['nur (stadt)', 'nur (land)', '()'], 'Von rechts gestrichen fällt zuerst stadt weg, dann land.'),
    G('Schreibe ROLLUP (a, b) mit GROUPING SETS:', 'GROUP BY GROUPING SETS (___, ___, ___)', ['(a, b)', '(a)', '()'], ['(b)'], 'Mit GROUPING SETS zählst du genau auf, was du brauchst.'),
    Q('GROUPING(region) liefert 1. Was heißt das?', ['Über region wurde zusammengefasst', 'region ist nicht NULL', 'Es gibt eine Region'], 'So unterscheidest du Cube-NULLs von echten NULLs. Achtung: Auf manchen Folien ist 0 und 1 vertauscht.') ] }
] });

topic({ id: 'an3', d: 'an', nr: '2.3', name: 'Window Functions und Top-N', house: 'Stadion', ref: 'Kap. 3, Folien 172–191', games: ['baukasten'], sql: 'window', parts: [
  { title: 'OVER: rechnen, ohne zu verlieren', steps: [
    I('GROUP BY drückt zusammen, OVER nicht', 'Mit <code>GROUP BY</code> bleibt eine Zeile pro Gruppe. Mit <code>OVER</code> bleiben <b>alle Zeilen</b> und bekommen eine Spalte dazu.', { c: 'SELECT name, tore,\n  AVG(tore) OVER (PARTITION BY verein) AS schnitt\nFROM spieler' }),
    Q('12 Spieler, 3 Vereine. Wie viele Zeilen liefert diese Abfrage?', ['12', '3', '4'], 'OVER wirft keine Zeile weg.'),
    Q('Was macht PARTITION BY verein?', ['Die Rechnung beginnt für jeden Verein neu', 'Es sortiert nach Verein', 'Es löscht doppelte Vereine'], 'Lies es als „pro Verein“.'),
    G('Höchste Torzahl je Verein, an jede Zeile gehängt:', 'SELECT name, ___(tore) OVER (___ verein)\nFROM spieler', ['MAX', 'PARTITION BY'], ['GROUP BY', 'COUNT'], 'COUNT würde nur die Zeilen zählen.') ] },
  { title: 'Drei Arten zu ranken', steps: [
    I('Gleichstand macht den Unterschied', '', { t: [['Tore', 'RANK', 'DENSE_RANK', 'ROW_NUMBER'], ['15', '1', '1', '1'], ['11', '2', '2', '2'], ['11', '2', '2', '3'], ['3', '4', '3', '4']] }),
    S('Welche Funktion?', ['RANK', 'DENSE_RANK', 'ROW_NUMBER'], [['1, 2, 2, 4', 0], ['1, 2, 2, 3', 1], ['1, 2, 3, 4', 2]], 'RANK lässt nach dem Gleichstand eine Lücke, DENSE_RANK nicht.'),
    Q('Tore 8, 8, 6. Welchen DENSE_RANK hat die 6?', ['2', '3', '1'], 'DENSE_RANK zählt die verschiedenen Werte. RANK wäre 3.'),
    Q('Was braucht RANK() im OVER auf jeden Fall?', ['ORDER BY', 'PARTITION BY', 'GROUP BY'], 'Ohne Sortierung gibt es keinen Rang. PARTITION BY nur bei „pro …“.') ] },
  { title: 'Top-N', steps: [
    I('Die besten 3 insgesamt', 'WITH TIES nimmt alle mit, die am letzten Platz gleichauf liegen.', { c: 'SELECT * FROM spieler\nORDER BY tore DESC\nFETCH FIRST 3 ROWS WITH TIES' }),
    I('Die besten 2 pro Verein', 'Erst eine Tabelle mit Rängen bauen, dann filtern.', { c: 'WITH liste AS (\n  SELECT name, verein, tore,\n    RANK() OVER (PARTITION BY verein ORDER BY tore DESC) AS r\n  FROM spieler\n)\nSELECT * FROM liste WHERE r <= 2' }),
    Q('Warum der Umweg über WITH?', ['WHERE läuft vor der Window Function', 'WITH macht die Abfrage schneller', 'RANK geht nur in WITH'], 'Wenn WHERE dran ist, gibt es den Rang noch nicht.'),
    O('In dieser Reihenfolge arbeitet SQL:', ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'Window Functions', 'ORDER BY'], 'Darum darf der Rang nicht ins WHERE.'),
    Q('Die zwei Schwächsten pro Verein: Was änderst du?', ['DESC zu ASC', 'r <= 2 zu r >= 2', 'PARTITION BY weglassen'], 'Dann bekommt der Schlechteste Rang 1.') ] },
  { title: 'Skyline', steps: [
    I('Niemand ist in allem besser', 'Zur <b>Skyline</b> gehört, wer von niemandem <b>dominiert</b> wird. Dominiert heißt: nirgends besser und mindestens einmal schlechter als ein anderer.'),
    Q('Hotels: A (50 €, 1 km), B (80 €, 0,2 km), C (90 €, 1 km). Wer fällt raus?', ['C', 'A', 'B'], 'A ist billiger und genauso nah wie C.'),
    T('Das billigste Hotel kann dominiert werden, wenn es allein das billigste ist.', false, 'Wer in einer Dimension allein der Beste ist, bleibt immer in der Skyline.') ] }
] });

topic({ id: 'an4', d: 'an', nr: '2.4', name: 'Materialized Views, MERGE, Indexe', house: 'Speicherstadt', ref: 'Kap. 3, Abschnitte Materialisierung und DW-Technik', games: [], sql: 'merge', parts: [
  { title: 'Materialized View', steps: [
    I('Das Ergebnis aufheben', 'Eine normale View speichert nur die Abfrage. Eine <b>Materialized View</b> speichert das <b>Ergebnis</b>. Schnell, aber es kann veralten.'),
    S('View oder Materialized View?', ['View', 'Materialized View'], [['immer aktuell', 0], ['braucht einen Refresh', 1], ['belegt Speicher für Daten', 1], ['kein Geschwindigkeitsvorteil', 0]], ''),
    Q('Was macht ENABLE QUERY REWRITE?', ['Der Optimizer nutzt die MV, ohne dass du sie nennst', 'Es schreibt die MV neu', 'Es erlaubt UPDATE auf der MV'], 'Deine Abfrage bleibt gleich und wird trotzdem schneller.'),
    S('Welcher Refresh?', ['COMPLETE', 'FAST'], [['alles neu berechnen', 0], ['nur die Änderungen einarbeiten', 1], ['braucht MATERIALIZED VIEW LOG', 1]], 'FORCE nimmt FAST, wenn es geht, sonst COMPLETE.'),
    Q('Du hast Summen je (Produkt, Jahr). Was lässt sich daraus berechnen?', ['Summe je Jahr', 'Summe je Filiale', 'Summe je Monat'], 'Nur gröbere Gruppierungen, deren Attribute schon da sind.') ] },
  { title: 'MERGE', steps: [
    I('Einfügen oder ändern in einem Schritt', '<b>MERGE</b> schaut pro Zeile nach: Gibt es sie schon? Dann UPDATE. Sonst INSERT. Man sagt auch „Upsert“.'),
    G('Setze MERGE zusammen:', 'MERGE INTO produkt p\nUSING neu n ___ (p.id = n.id)\nWHEN ___ THEN UPDATE SET name = n.name\nWHEN ___ THEN INSERT (id, name) VALUES (n.id, n.name)', ['ON', 'MATCHED', 'NOT MATCHED'], ['WHERE', 'EXISTS'], 'ON legt fest, was „gibt es schon“ bedeutet.'),
    Q('Was geht bei einfachem INSERT … WHERE id NOT IN (…) verloren?', ['Änderungen an vorhandenen Zeilen', 'neue Zeilen', 'der Primärschlüssel'], 'Neue Zeilen kommen rein, aber ein geänderter Name bleibt alt.') ] },
  { title: 'Schnell durch große Daten', steps: [
    I('Bitmap-Index', 'Für jeden Wert eine Reihe aus 0 und 1. Bedingungen verknüpft man bitweise mit AND und OR. Gut bei <b>wenigen verschiedenen Werten</b>.', { t: [['Zeile', 'Nord', 'Süd'], ['1', '1', '0'], ['2', '0', '1'], ['3', '1', '0']] }),
    Q('Wofür taugt ein Bitmap-Index am wenigsten?', ['Kundennummer', 'Geschlecht', 'Quartal'], 'Jede Nummer ist anders, das gäbe riesige Mengen fast leerer Reihen.'),
    Q('Partition Pruning heißt …', ['nur betroffene Partitionen lesen', 'alte Partitionen löschen', 'Partitionen zusammenlegen'], 'Eine Abfrage für 2025 liest nur die Partition 2025.'),
    S('Row Store oder Column Store?', ['Row Store', 'Column Store'], [['eine Bestellung komplett lesen', 0], ['SUM über eine Spalte und Millionen Zeilen', 1], ['OLTP', 0], ['lässt sich gut komprimieren', 1]], 'Der Column Store liest nur die Spalten, die er braucht.'),
    Q('100 Einkäufe, 20 mit Brot, 15 mit Brot und Butter. Confidence von Brot ⇒ Butter?', ['75 %', '15 %', '20 %'], '15 von 20. Der Support ist 15 von 100, also 15 %.') ] }
] });
}

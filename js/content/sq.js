{ const { I, Q, T, G, O, S, topic } = window.DSL;
topic({ id: 'sq1', d: 'sq', nr: '4.1', name: 'Grundlagen', house: 'Rathaus', ref: 'Kap. 1', games: [], parts: [
  { title: 'Modell, Schema, Zustand', steps: [
    I('Baukasten, Bauplan, Haus', '<b>Datenmodell:</b> der Baukasten (z. B. relational).<br><b>Schema:</b> der Bauplan (deine Tabellen).<br><b>Ausprägung:</b> das Haus mit Inhalt (die Zeilen).'),
    S('Was ist das?', ['Datenmodell', 'Schema', 'Ausprägung'], [['Relationen und Attribute als Konzept', 0], ['CREATE TABLE kunde (…)', 1], ['Zeile (7, Meier)', 2], ['Entity-Relationship-Modell', 0], ['Constraint auf preis', 1]], 'Das Schema ändert sich selten, die Ausprägung ständig.'),
    G('Für die Prüfung:', 'Ein ___ beschreibt eine konkrete Datenbank\nmit den Mitteln eines ___ .', ['Datenbankschema', 'Datenmodells'], ['Datenbankzustands'], 'Dieser Zusammenhang kam in beiden Prüfungen von 2026 dran.') ] },
  { title: 'Drei Ebenen', steps: [
    I('Außen, Mitte, innen', '<b>Externe Ebene:</b> Sichten für Nutzer.<br><b>Logische Ebene:</b> Tabellen.<br><b>Interne Ebene:</b> Dateien und Indexe.'),
    Q('Du legst einen Index an, die Anwendung merkt nichts. Das ist …', ['physische Datenunabhängigkeit', 'logische Datenunabhängigkeit', 'Redundanzfreiheit'], 'Nur die innere Ebene hat sich geändert.'),
    Q('Eine neue Spalte kommt dazu, eine View versteckt sie vor alten Programmen.', ['logische Datenunabhängigkeit', 'physische Datenunabhängigkeit', 'Atomarität'], 'Die Tabelle hat sich geändert, die Sicht nicht. Das klappt nur bei einfachen Änderungen.'),
    O('Datenbankentwurf:', ['Anforderungsanalyse', 'Konzeptueller Entwurf (ER)', 'Logischer Entwurf (Tabellen)', 'Physischer Entwurf (Indexe)'], 'Der konzeptuelle Entwurf ist vom DBS unabhängig.') ] }
] });

topic({ id: 'sq2', d: 'sq', nr: '4.2', name: 'Trigger, Funktionen, Prozeduren', house: 'Mühle', ref: 'Kap. 2, Abschnitt Datenbankprogrammierung', games: ['baukasten'], parts: [
  { title: 'Wer macht was?', steps: [
    I('Drei Helfer', '<b>Trigger:</b> springt von selbst an.<br><b>Funktion:</b> gibt einen Wert zurück, nutzbar im SELECT.<br><b>Prozedur:</b> wird aufgerufen und erledigt etwas.'),
    S('Was nimmst du?', ['Trigger', 'Funktion', 'Prozedur'], [['jede Preisänderung mitschreiben', 0], ['Bruttopreis im SELECT', 1], ['auf Knopfdruck archivieren', 2], ['Prüfung vor jedem INSERT', 0], ['zwei Texte verbinden', 1]], 'Begründung mitlernen: automatisch, Rückgabewert, expliziter Aufruf.'),
    Q('Warum passt fürs Protokollieren ein Trigger?', ['Er läuft bei jeder Änderung, egal welche Anwendung sie macht', 'Er ist schneller', 'Er gibt einen Wert zurück'], 'Eine Prozedur müsste jede Anwendung selbst aufrufen.'),
    T('Eine Funktion im SELECT sollte Daten ändern.', false, 'Sie sollte ohne Seiteneffekte sein.') ] },
  { title: 'Eine Funktion schreiben', steps: [
    I('Aufbau in PL/SQL', 'Kopf mit Parametern und Rückgabetyp, dann BEGIN, RETURN, END.', { c: 'CREATE FUNCTION brutto (netto NUMBER)\nRETURN NUMBER AS\nBEGIN\n  RETURN netto * 1.19;\nEND;\n/' }),
    G('Funktion, die zwei Zahlen multipliziert:', 'CREATE FUNCTION mal (a INTEGER, b INTEGER)\n___ INTEGER AS\n___\n  ___ a * b;\n___;', ['RETURN', 'BEGIN', 'RETURN', 'END'], ['RETURNS', 'THEN'], 'In Oracle heißt es im Kopf RETURN, nicht RETURNS.'),
    Q('Wie rufst du sie in Oracle ohne Tabelle auf?', ['SELECT mal(6, 7) FROM dual', 'CALL mal', 'RUN mal(6, 7)'], 'dual ist eine Hilfstabelle mit einer Zeile.'),
    Q('Welche Längenangabe hat der Rückgabetyp VARCHAR2?', ['keine', 'zwingend (4000)', 'die der Spalte'], 'RETURN VARCHAR2, ohne Klammern. Auch Parameter haben keine Länge.') ] },
  { title: 'Trigger lesen', steps: [
    I('Vorher, nachher, für jede Zeile', '<code>:old</code> ist die Zeile vor der Änderung, <code>:new</code> danach.', { c: 'CREATE TRIGGER preis_log\nAFTER UPDATE OF preis ON produkt\nFOR EACH ROW\nBEGIN\n  INSERT INTO log VALUES (:old.id, :old.preis, :new.preis);\nEND;\n/' }),
    Q('Was ist bei einem INSERT-Trigger leer?', [':old', ':new', 'beide'], 'Vor dem Einfügen gab es die Zeile nicht.'),
    Q('Du willst ein INSERT verhindern. Welcher Zeitpunkt?', ['BEFORE', 'AFTER COMMIT', 'egal'], 'Mit raise_application_error(-20001, …) brichst du ab.'),
    Q('Wozu braucht PL/SQL einen Cursor?', ['Um Zeilen einer Abfrage nacheinander zu verarbeiten', 'Um schneller zu sortieren', 'Um Transaktionen zu sperren'], 'SQL liefert Mengen, das Programm arbeitet Zeile für Zeile.'),
    O('Der Cursor-Ablauf:', ['OPEN', 'FETCH in einer Schleife', 'EXIT WHEN c%NOTFOUND', 'CLOSE'], '') ] }
] });

topic({ id: 'sq3', d: 'sq', nr: '4.3', name: 'Transitive Hülle und Rekursion', house: 'Bahnhof', ref: 'Kap. 2, Folien 66–102', games: [], sql: 'rekursion', parts: [
  { title: 'Wer kommt wohin?', steps: [
    I('Alle Ziele, auch mit Umsteigen', 'Die <b>transitive Hülle</b> enthält jedes Paar (Start, Ziel), zwischen denen es <b>irgendeinen Weg</b> gibt.', { g: [[1, 2], [2, 3]] }),
    Q('Welches Paar kommt durch die Hülle dazu?', ['(1, 3)', '(3, 1)', '(2, 1)'], '1 → 2 → 3. Rückwärts geht es nicht.', { g: [[1, 2], [2, 3]] }),
    Q('A → B, B → C, C → D. Wie viele Paare hat die Hülle?', ['6', '3', '9'], 'AB, AC, AD, BC, BD, CD.'),
    Q('Warum reicht ein normaler Join nicht?', ['Man müsste vorher wissen, wie oft umgestiegen wird', 'Joins können keine Städte', 'Joins sind zu langsam'], 'Für jede Tiefe bräuchtest du einen weiteren Join.') ] },
  { title: 'Rekursive CTE', steps: [
    I('Anfang und Schritt', 'Der <b>Anker</b> liefert die direkten Verbindungen. Der <b>rekursive Teil</b> hängt immer eine dran, bis nichts Neues kommt (<b>Fixpunkt</b>).', { c: 'WITH reise (von, nach) AS (\n  SELECT von, nach FROM zug          -- Anker\n  UNION ALL\n  SELECT r.von, z.nach               -- Schritt\n  FROM reise r JOIN zug z ON r.nach = z.von\n)\nSELECT DISTINCT * FROM reise' }),
    G('Fülle den rekursiven Teil:', 'SELECT ___ , ___\nFROM reise r JOIN zug z ON ___', ['r.von', 'z.nach', 'r.nach = z.von'], ['z.von', 'r.von = z.von'], 'Der Start bleibt, das Ziel rückt weiter. Anschluss: Ankunft gleich nächste Abfahrt.'),
    Q('Was passiert bei A → B → A ohne Vorkehrung mit UNION ALL?', ['endlose Rekursion', 'nichts, das ist erlaubt', 'die Hülle ist leer'], 'Oracle bricht mit einem Fehler ab.'),
    Q('Wie verhinderst du das?', ['CYCLE-Klausel oder den bisherigen Pfad prüfen', 'ORDER BY ergänzen', 'mehr Speicher'], 'Schon besuchte Orte darf man nicht noch einmal anhängen.'),
    Q('Wozu DISTINCT am Ende?', ['Mehrere Wege führen zum selben Ziel', 'Damit sortiert wird', 'Damit NULL verschwindet'], 'UNION ALL behält Duplikate.') ] },
  { title: 'CONNECT BY', steps: [
    I('Oracles Abkürzung', '<code>START WITH</code> ist der Startpunkt, <code>PRIOR</code> zeigt auf die vorige Zeile, <code>LEVEL</code> zählt die Tiefe.', { c: "SELECT nach, LEVEL FROM zug\nSTART WITH von = 'A'\nCONNECT BY von = PRIOR nach" }),
    Q('Unterschied zur rekursiven CTE?', ['CONNECT BY sucht ab einem Startpunkt in die Tiefe', 'Es gibt keinen', 'CONNECT BY ist SQL-Standard'], 'Die CTE steht im Standard und liefert alle Paare.'),
    G('Alle Chefs von Abel, von unten nach oben:', "SELECT name FROM pers\nSTART WITH name = 'Abel'\nCONNECT BY ___ = PRIOR ___", ['pnr', 'vnr'], ['name', 'LEVEL'], 'Die nächste Zeile ist die Person, deren Nummer beim Vorigen als Vorgesetzter (vnr) steht.') ] }
] });

topic({ id: 'sq4', d: 'sq', nr: '4.4', name: 'Assertions', house: 'Wachturm', ref: 'Kap. 2, Abschnitt Assertions', games: [], parts: [
  { title: 'Regeln über mehrere Tabellen', steps: [
    I('CHECK sieht nur seine Tabelle', 'Regel: „Prüfen nur, wer gehört hat.“ Ein CHECK in <code>pruefen</code> merkt nicht, wenn jemand in <code>hoeren</code> löscht. Eine <b>ASSERTION</b> gilt für beide Tabellen.'),
    Q('Welche Änderungen können die Regel verletzen?', ['INSERT in pruefen und DELETE in hoeren', 'nur INSERT in pruefen', 'DELETE in pruefen'], 'Wer eine Prüfung löscht, verletzt nichts.'),
    I('„Für alle“ gibt es in SQL nicht', 'Man dreht es um: <b>Es gibt keine</b> Prüfung, zu der es <b>kein</b> Hören gibt. Also doppeltes NOT EXISTS.'),
    G('Doppelt verneint:', 'CREATE ASSERTION nur_nach_hoeren CHECK (\n  ___ (SELECT * FROM pruefen p\n    WHERE ___ (SELECT * FROM hoeren h\n      WHERE h.matrnr = p.matrnr AND h.vorlnr = p.vorlnr)))', ['NOT EXISTS', 'NOT EXISTS'], ['EXISTS', 'IN'], 'Lies laut mit: Es gibt keine Prüfung ohne Hören.') ] },
  { title: 'In der Praxis', steps: [
    I('Fast niemand kann sie', 'Assertions stehen seit 1992 im Standard. Von den großen Systemen kann sie nur Oracle 26ai, und auch das nur teilweise.'),
    S('In einer Assertion in Oracle 26ai:', ['erlaubt', 'verboten'], [['NOT EXISTS', 0], ['NOT IN', 0], ['GROUP BY', 1], ['LEFT JOIN', 1], ['sysdate', 1]], 'sysdate ist jeden Moment anders, so etwas lässt sich nicht dauerhaft garantieren.'),
    Q('Der übliche Ersatz?', ['Trigger', 'ein Index', 'ein größerer Puffer'], 'Auch möglich: Materialized View mit CHECK oder Prüfung in der Anwendung.'),
    Q('Warum haben andere Systeme sie nicht?', ['Die Prüfung bei jeder Änderung kostet viel Leistung', 'Der Standard verbietet sie', 'Niemand braucht Regeln'], ''),
    Q('Oracles ALL (…) SATISFY (…) ist …', ['eine lesbarere Form für „für alle gilt“', 'ein neuer Join', 'ein Isolation Level'], 'ALL wählt die Zeilen, SATISFY nennt die Bedingung.') ] }
] });
}

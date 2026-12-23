{ const { I, Q, T, G, O, S, topic } = window.DSL;
topic({ id: 'no1', d: 'no', nr: '3.1', name: 'NoSQL-Klassen, CAP und BASE', house: 'Observatorium', ref: 'Kap. 5, Folien 17–54', games: ['cap'], parts: [
  { title: 'Was ist NoSQL?', steps: [
    I('Not only SQL', 'Vier Merkmale: <b>nicht relational</b>, <b>schemafrei</b> oder schwaches Schema, für <b>horizontale Skalierung</b> gebaut, oft ein <b>anderes Konsistenzmodell als ACID</b>.'),
    Q('Horizontal skalieren heißt …', ['mehr Rechner hinzufügen', 'einen stärkeren Rechner kaufen', 'mehr Spalten anlegen'], 'Scale-out. Ein stärkerer Rechner wäre Scale-up.'),
    S('Welche Klasse passt?', ['Key-Value', 'Dokument', 'Wide Column', 'Graph'], [['Warenkorb per Session-ID holen', 0], ['verschachtelte Produktdaten als JSON', 1], ['Zeilen mit beliebigen Spalten und Spaltenfamilien', 2], ['Freunde von Freunden finden', 3], ['Redis', 0], ['MongoDB', 1], ['Cassandra', 2], ['Neo4j', 3]], ''),
    Q('Im Key-Value-Store ist der Wert „opak“. Das heißt:', ['Das System kennt seinen Inhalt nicht', 'Er ist verschlüsselt', 'Er darf nur Text sein'], 'Du kannst also nicht nach Inhalten suchen, nur nach dem Schlüssel.'),
    O('Vom einfachen, gut skalierbaren zum mächtigen Datenmodell:', ['Key-Value', 'Wide Column', 'Dokument', 'Graph'], 'Je mächtiger das Datenmodell, desto schwerer das Verteilen.') ] },
  { title: 'CAP', steps: [
    I('Wenn die Leitung reißt', 'Zwei Rechenzentren verlieren den Kontakt. Entweder du antwortest weiter und riskierst alte Daten (<b>A</b>), oder du antwortest nicht und bleibst konsistent (<b>C</b>).'),
    I('Höchstens zwei von dreien', '<b>C</b>onsistency, <b>A</b>vailability, <b>P</b>artition Tolerance: In einem verteilten System lassen sich maximal zwei vollständig erfüllen.'),
    S('AP oder CP?', ['AP: lieber antworten', 'CP: lieber richtig'], [['Likes unter einem Foto', 0], ['letzte Eintrittskarte verkaufen', 1], ['DNS', 0], ['Lagerbestand eines Einzelstücks', 1]], 'Frag dich: Was ist schlimmer, eine alte Zahl oder keine Antwort?'),
    Q('CA geht nur, wenn …', ['keine Netzpartition auftreten kann', 'genug Speicher da ist', 'man BASE nutzt'], 'Sobald das Netz ausfallen kann, musst du zwischen C und A wählen.'),
    Q('Was ergänzt PACELC?', ['Auch ohne Ausfall wählt man: Latenz oder Konsistenz', 'Eine vierte Eigenschaft für Sicherheit', 'Eine Regel für Backups'], 'Bei Partition A oder C, sonst (Else) L oder C.') ] },
  { title: 'BASE und Verteilung', steps: [
    I('BASE', '<b>B</b>asically <b>A</b>vailable, <b>S</b>oft State, <b>E</b>ventual Consistency: Die Daten dürfen kurz auseinanderlaufen, gleichen sich aber <b>letztendlich</b> wieder an.'),
    T('Eventual Consistency heißt: Die Daten werden eventuell konsistent.', false, '„Eventual“ bedeutet letztendlich, nicht eventuell. Ohne neue Schreibvorgänge und Fehler passen am Ende alle Kopien.'),
    S('Sharding oder Replikation?', ['Sharding', 'Replikation'], [['Kunden A bis M hier, N bis Z dort', 0], ['dieselben Daten auf drei Servern', 1], ['mehr Platz', 0], ['Ausfallsicherheit', 1]], 'Aufteilen gegen Kopieren. Meist macht man beides.'),
    Q('Vorteil von Consistent Hashing, wenn ein Server dazukommt?', ['Nur wenige Daten müssen umziehen', 'Alle Daten werden neu verteilt', 'Daten werden komprimiert'], 'Es zieht nur um, was auf dem Ring dem neuen Server am nächsten liegt.'),
    O('MapReduce:', ['Map: Zwischenergebnisse bilden', 'Shuffle: nach Schlüssel gruppieren', 'Reduce: zusammenfassen'], 'Map und Reduce laufen parallel auf vielen Rechnern.') ] }
] });

topic({ id: 'no2', d: 'no', nr: '3.2', name: 'JSON und Extensible Record Store', house: 'Archiv', ref: 'Kap. 5, Folien 83–128', games: [], parts: [
  { title: 'Einbetten oder verweisen', steps: [
    I('Zusammen speichern, was zusammen gelesen wird', '<b>Einbetten:</b> Kommentare stecken im Blogpost.<br><b>Referenzieren:</b> Der Kommentar merkt sich nur die ID des Posts.', { c: '{ "titel": "Hallo See",\n  "kommentare": [ { "text": "Schön!" } ] }' }),
    Q('Größter Vorteil vom Einbetten?', ['Alles kommt mit einem Zugriff', 'Es gibt nie Redundanz', 'Dokumente bleiben klein'], 'Kein Join, kein zweiter Zugriff.'),
    S('Entsteht beim Einbetten Redundanz?', ['redundanzfrei möglich', 'zwangsläufig Redundanz'], [['1:1', 0], ['1:N, das N ins 1 eingebettet', 0], ['N:M', 1], ['Autor in jeden seiner Kommentare', 1]], 'Es kommt auf die Richtung an.'),
    Q('Viele Kunden kaufen dieselben Produkte, Preise ändern sich oft.', ['Referenzieren, sonst steht der Preis überall', 'Einbetten, das ist schneller', 'Beides ist gleich gut'], 'N:M plus häufige Änderungen: Eingebettet müsste jede Änderung in viele Dokumente.'),
    Q('Wer sorgt im Dokument-DBS dafür, dass Referenzen stimmen?', ['die Anwendung', 'das DBS per Fremdschlüssel', 'der Treiber'], 'Referentielle Integrität bieten diese Systeme meist nicht.') ] },
  { title: 'Von der Tabelle zu JSON', steps: [
    I('Leere Zellen lässt man weg', 'Im Extensible Record Store hat jede Zeile nur die Spalten, die sie braucht. In JSON fehlt die Property dann einfach. Kein <code>null</code> nötig.', { t: [['Kategorie', 'Nr', 'Preis'], ['Tee', 'T1', '4.5'], ['Tee', 'T2', ''], ['Kaffee', '', '']] }),
    Q('Wie wird „Tee mit T1 und T2“ redundanzfrei zu JSON?', ['Eine Kategorie mit einem Array von Produkten', 'Zwei Objekte mit je der Kategorie Tee', 'Ein String mit Kommas'], '„Tee“ steht dann nur einmal da.'),
    G('Ergänze die Klammern:', '{ "kategorien": ___\n    { "name": "Tee", "produkte": [ ___ "nr": "T1", "preis": 4.5 } ] }\n  ___ }', ['[', '{', ']'], ['(', '}'], 'Eckig für Listen, geschweift für Objekte.'),
    Q('Was passiert mit der Kategorie Kaffee ohne Produkte?', ['Sie bleibt, mit leerem Array oder ohne produkte', 'Sie entfällt', 'Sie bekommt ein Dummy-Produkt'], 'Die Kategorie existiert ja. Sie wegzulassen wäre Datenverlust.'),
    T('In JSON stehen Zahlen in Anführungszeichen.', false, '4.5 ist eine Zahl, "4.5" ist Text.') ] },
  { title: 'Spaltenfamilien', steps: [
    I('Tabelle ohne feste Spalten', 'Zeilen werden über den <b>Row-Key</b> gefunden. Spalten kann man jederzeit ergänzen. <b>Spaltenfamilien</b> legt man vorher fest.'),
    S('Vorher festlegen?', ['ja', 'nein'], [['Spaltenfamilie', 0], ['einzelne Spalte', 1]], 'Zumindest in den meisten Systemen.'),
    Q('Wie speichert man mehrere Tags in einer Zeile, wenn Listen fehlen?', ['tag_1, tag_2, tag_3 als Spalten', 'gar nicht', 'über einen Join'], 'Die Anwendung setzt die Liste beim Lesen wieder zusammen.'),
    Q('Warum speichert man Join-Ergebnisse zusätzlich ab?', ['Weil das System meist keine Joins kann', 'Damit es keine Redundanz gibt', 'Weil Joins verboten sind'], 'Schnell beim Lesen, dafür muss die Anwendung alles konsistent halten.') ] }
] });

topic({ id: 'no3', d: 'no', nr: '3.3', name: 'Property Graph und Cypher', house: 'Brückenwerk', ref: 'Kap. 5, Folien 95–111, dazu Zusatzmaterial 05.f', games: ['baukasten'], parts: [
  { title: 'Knoten und Kanten', steps: [
    I('Dinge sind Knoten, Beziehungen Kanten', 'Ein Knoten hat <b>Labels</b> und <b>Properties</b>. Eine Kante hat eine <b>Richtung</b>, genau einen <b>Typ</b> und auch Properties.', { c: "(:Person {name: 'Mia'})-[:WOHNT_IN {seit: 2024}]->(:Stadt {name: 'Konstanz'})" }),
    S('Was wird was?', ['Knoten', 'Kante', 'Property'], [['Kundin Mia', 0], ['Mia kauft Tee', 1], ['Preis 4,50', 2], ['Produkt Tee', 0], ['Kaufdatum', 2]], 'Das Kaufdatum gehört zur Kante, denn es beschreibt den Kauf.'),
    Q('Warum braucht man im Graph-DBS keine Joins?', ['Kanten sind fertig gespeicherte Verbindungen', 'Es gibt nur eine Tabelle', 'Die Anwendung verbindet alles'], 'Kanten sind quasi materialisierte Joins.'),
    Q('Eine Kategorie hat zwei Produkte. Wie modellierst du sie redundanzfrei?', ['ein Kategorie-Knoten mit zwei Kanten', 'zwei Kategorie-Knoten', 'die Kategorie als Property an jedem Produkt'], 'So steht der Name der Kategorie nur einmal da.') ] },
  { title: 'Cypher lesen', steps: [
    I('Man malt das Muster', '<code>(k:Kunde)</code> ist ein Knoten, <code>-[:KAUFTE]-></code> ein Pfeil. Runde Klammern sehen aus wie ein Kreis, das hilft beim Merken.', { c: "MATCH (k:Kunde)-[:KAUFTE]->(p:Produkt)\nWHERE p.preis > 50\nRETURN p.name" }),
    S('Cypher und SQL:', ['MATCH', 'WHERE', 'RETURN'], [['wie FROM mit JOIN', 0], ['wie WHERE', 1], ['wie SELECT', 2]], 'RETURN steht am Ende, nicht am Anfang.'),
    G('Alle Produkte über 50 €, die Meier gekauft hat:', "MATCH (k:Kunde {name: 'Meier'})___(p:Produkt)\n___ p.preis > 50\n___ p.name", ['-[:KAUFTE]->', 'WHERE', 'RETURN'], ['SELECT', '-(:KAUFTE)->'], 'Knoten rund, Kanten eckig.'),
    Q('Was darf in {geschweiften Klammern} am Knoten stehen?', ['nur Gleichheit, z. B. {name: \'Meier\'}', 'auch Vergleiche wie {preis > 50}', 'nur Labels'], 'Größer und kleiner gehören ins WHERE.') ] },
  { title: 'Cypher schreiben', steps: [
    I('Anlegen mit CREATE', 'Erst mit MATCH die Knoten finden, dann mit CREATE die Kante ziehen.', { c: "MATCH (m:Person {name: 'Mia'}), (f:Firma {name: 'Seewerk'})\nCREATE (m)-[:ARBEITET_BEI {seit: 2025}]->(f)" }),
    O('Setze die Abfrage zusammen: Wie viele Käufe hat jede Kundin?', ['MATCH (k:Kunde)-[:KAUFTE]->(p:Produkt)', 'RETURN k.name, count(p) AS kaeufe', 'ORDER BY kaeufe DESC'], 'Gruppiert wird automatisch nach k.name. Ein GROUP BY gibt es nicht.'),
    Q('Kunden ohne Kauf sollen mit 0 erscheinen. Was brauchst du?', ['OPTIONAL MATCH', 'LEFT JOIN', 'WHERE count = 0'], 'OPTIONAL MATCH ist das Gegenstück zum LEFT JOIN.'),
    Q('Was findet (a:Teil)-[:ENTHAELT*]->(b:Teil)?', ['direkte und indirekte Unterteile', 'nur direkte Unterteile', 'Teile ohne Unterteile'], 'Der Stern steht für beliebig viele Kanten. Das ist die transitive Hülle in kurz.') ] }
] });
}

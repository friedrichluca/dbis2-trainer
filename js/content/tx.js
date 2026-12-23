{ const { I, Q, T, G, O, S, topic } = window.DSL;
topic({ id: 'tx1', d: 'tx', nr: '1.1', name: 'Konflikte und Konfliktgraph', house: 'Leuchtturm', ref: 'Kap. 4, Folien 88–93', games: ['konflikt'], parts: [
  { title: 'Was ist ein Konflikt?', steps: [
    I('Ein Schedule ist ein Ablaufplan', 'Mehrere Transaktionen laufen verzahnt. Der <b>Schedule</b> zeigt, wer wann was tut. Innerhalb einer Transaktion bleibt die Reihenfolge gleich.', { s: 'r1A w2A w1B' }),
    I('Konflikt heißt: Reihenfolge zählt', 'Zwei Aktionen stehen in Konflikt, wenn <b>alle drei</b> Punkte stimmen:<ol><li>verschiedene Transaktionen</li><li>gleiches Objekt</li><li>mindestens ein write</li></ol>', { s: 'w1A r2A' }),
    Q('T1 liest A, danach liest T2 A. Konflikt?', ['Nein, zwei reads stören sich nicht', 'Ja, gleiches Objekt', 'Ja, verschiedene Transaktionen'], 'Es fehlt das write. Beide sehen denselben Wert, egal wer zuerst liest.', { s: 'r1A r2A' }),
    Q('Und hier?', ['Nein, beide Aktionen gehören zu T1', 'Ja, ein write ist dabei', 'Ja, gleiches Objekt'], 'Ein Konflikt braucht zwei verschiedene Transaktionen.', { s: 'r1A w1A' }),
    S('Konflikt oder nicht?', ['Konflikt', 'kein Konflikt'], [['write1(A), read2(A)', 0], ['read1(B), write2(B)', 0], ['write1(C), write2(C)', 0], ['read1(A), read2(A)', 1], ['write1(A), write2(B)', 1], ['write3(D), read3(D)', 1]], 'Geh immer die drei Punkte durch: verschiedene Transaktion, gleiches Objekt, ein write.') ] },
  { title: 'Vom Konflikt zum Graphen', steps: [
    I('Jeder Konflikt wird ein Pfeil', 'Der Pfeil geht von der <b>früheren</b> zur <b>späteren</b> Aktion. Aus write<b>2</b>(A) vor read<b>3</b>(A) wird T<b>2</b> → T<b>3</b>. Schreib die Zahlen einfach ab.', { s: 'w2A r3A' }),
    Q('Welcher Pfeil entsteht?', ['T1 → T3', 'T3 → T1', 'gar keiner'], 'read1(B) kommt zuerst, write3(B) danach. Also T1 → T3.', { s: 'r1B w3B' }),
    I('Was der Pfeil bedeutet', 'T1 → T2 heißt: Wenn man die Transaktionen nacheinander laufen lässt, muss <b>T1 vor T2</b> kommen.', { g: [[1, 2]] }),
    O('In welcher Reihenfolge prüfst du einen Schedule?', ['Nach Objekten sortieren', 'Konfliktpaare suchen', 'Graph zeichnen', 'Auf Zyklus prüfen'], 'Das Sortieren nach Objekten verhindert, dass du ein Paar übersiehst.'),
    Q('Welche Pfeile hat dieser Schedule?', ['T1 → T2 und T2 → T1', 'nur T1 → T2', 'nur T2 → T1'], 'A: read1 vor write2 ergibt T1 → T2. B: write2 vor read1 ergibt T2 → T1.', { s: 'r1A w2A w2B r1B' }) ] },
  { title: 'Zyklus oder nicht?', steps: [
    I('Azyklisch heißt ohne Kreis', 'Folge den Pfeilen. Kommst du nie zum Start zurück, ist der Graph <b>azyklisch</b>. Das „a“ bedeutet „nicht“.', { g: [[1, 3], [3, 2], [1, 2]] }),
    T('Dieser Graph ist zyklisch.', true, 'T1 → T2 → T3 → T1: Du landest wieder am Anfang.', { g: [[1, 2], [2, 3], [3, 1]] }),
    I('Der Fundamentalsatz', '<b>K(S) ist azyklisch ⇔ S ist konfliktserialisierbar.</b> Der Graph ist azyklisch, der Schedule konfliktserialisierbar.'),
    G('Vervollständige den Schlusssatz für die Prüfung.', 'K(S) hat keinen Zyklus, ist also ___ .\nNach dem ___ ist S ___ .', ['azyklisch', 'Fundamentalsatz', 'konfliktserialisierbar'], ['zyklisch', 'CAP-Theorem'], 'Nenne den Satz immer beim Namen. Das bringt in der Prüfung Punkte.'),
    Q('Welche seriellen Reihenfolgen passen zu diesem Graphen?', ['T1, T2, T3 und T2, T1, T3', 'nur T1, T2, T3', 'T3, T1, T2'], 'T3 muss hinter beiden stehen. T1 und T2 haben keinen Pfeil zueinander, sind also tauschbar.', { g: [[1, 3], [2, 3]] }),
    Q('Warum passt zu einem Zyklus keine serielle Reihenfolge?', ['T1 müsste vor T2 und zugleich T2 vor T1 laufen', 'Weil zu viele Transaktionen beteiligt sind', 'Weil dann immer ein Dirty Read vorliegt'], 'Ein Zyklus ist ein Widerspruch in den „muss vorher kommen“-Regeln.') ] }
] });

topic({ id: 'tx2', d: 'tx', nr: '1.2', name: 'Abbrüche: RC, ACA, ST', house: 'Seenotrettung', ref: 'Kap. 4, Folien 109–126', games: ['klassen'], parts: [
  { title: 'Wer liest von wem?', steps: [
    I('„T2 liest A von T1“', 'Das gilt, wenn der Wert, den T2 liest, von T1 geschrieben wurde. Also: <b>erst write, dann read</b>.', { s: 'w1A r2A' }),
    Q('Liest T2 hier von T1?', ['Nein, T2 liest vor dem write', 'Ja, gleiches Objekt', 'Ja, sobald T1 committet'], 'read vor write ist zwar ein Konflikt, aber kein „liest von“.', { s: 'r2A w1A' }),
    Q('Von wem liest T3?', ['von T2', 'von T1', 'von beiden'], 'Es zählt das letzte write davor.', { s: 'w1A w2A r3A' }),
    T('Ein Dirty Read liest einen Wert, dessen Schreiber noch nicht committet hat.', true, 'Der Wert ist zu neu, nicht zu alt. Er könnte noch zurückgenommen werden.') ] },
  { title: 'RC und ACA', steps: [
    I('RC: rücksetzbar', 'Wer gelesen hat, committet erst <b>nach</b> dem Schreiber. Sonst kann man ihn nicht mehr zurückholen, wenn der Schreiber abbricht.', { s: 'w1A r2A c1 c2' }),
    Q('Liegt dieser Schedule in RC?', ['Nein, T2 committet vor T1', 'Ja, alle committen', 'Ja, es gibt keinen Abbruch'], 'T2 liest A von T1, aber c2 kommt vor c1.', { s: 'w1A r2A c2 c1' }),
    Q('Warum ist RC die Mindestanforderung?', ['Ein Commit ist endgültig, ein falscher Leser wäre nicht mehr rücksetzbar', 'Sonst liest man ständig veraltete Werte', 'Sonst entstehen Deadlocks'], 'Durability: Nach dem Commit gibt es kein Zurück. Die Datenbank bliebe inkonsistent.'),
    I('ACA: keine Kettenreaktion', 'Gelesen wird erst, <b>wenn der Schreiber committet hat</b>. Dann reißt ein Abbruch niemanden mit.', { s: 'w1A c1 r2A c2' }),
    Q('In welchen Klassen liegt der Schedule?', ['RC ja, ACA nein', 'RC und ACA', 'keine von beiden'], 'c1 kommt vor c2, also RC. Aber read2(A) passiert vor c1, also kein ACA.', { s: 'w1A r2A c1 c2' }) ] },
  { title: 'Strikt und die Zwiebel', steps: [
    I('ST: auch nicht überschreiben', 'Strikt verlangt mehr: Einen unbestätigten Wert darf man weder <b>lesen</b> noch <b>überschreiben</b>.', { s: 'w1A c1 w2A c2' }),
    Q('Es gibt hier kein einziges read. Was gilt?', ['RC und ACA ja, ST nein', 'alle drei ja', 'alle drei nein'], 'Ohne read ist nichts „gelesen von“. Aber T2 überschreibt den unbestätigten Wert von T1.', { s: 'w1A w2A c1 c2' }),
    Q('Was geht schief, wenn man Unbestätigtes überschreibt und T1 abbricht?', ['Das Undo schreibt den alten Wert zurück und löscht die Änderung von T2', 'T2 bekommt eine Fehlermeldung', 'Der Graph wird zyklisch'], 'Das Before-Image von T1 kennt die Änderung von T2 nicht.'),
    I('Wie eine Zwiebel', '<b>ST ⊂ ACA ⊂ RC.</b> Bist du ganz innen, bist du überall drin. Bist du nicht in RC, bist du nirgends drin.'),
    S('Was folgt?', ['stimmt', 'stimmt nicht'], [['ST ⇒ ACA', 0], ['ACA ⇒ RC', 0], ['nicht RC ⇒ nicht ST', 0], ['RC ⇒ ACA', 1], ['konfliktserialisierbar ⇒ RC', 1]], 'CSR hat mit Abbrüchen nichts zu tun. Die beiden Welten sind unabhängig.') ] }
] });

topic({ id: 'tx3', d: 'tx', nr: '1.3', name: 'Sperren, 2PL und Deadlocks', house: 'Schleuse', ref: 'Kap. 4, Folien 97–141', games: ['sperren', 'klassen'], parts: [
  { title: 'S-Lock und X-Lock', steps: [
    I('Zwei Schlösser', '<b>S-Lock</b> (shared) zum Lesen, <b>X-Lock</b> (exclusive) zum Schreiben. Mehrere dürfen gleichzeitig lesen. Wer schreibt, braucht das Objekt für sich allein.'),
    I('Nur S und S vertragen sich', 'Sobald ein X beteiligt ist, muss der Zweite warten.', { t: [['', 'S vorhanden', 'X vorhanden'], ['S gewünscht', 'geht', 'warten'], ['X gewünscht', 'warten', 'warten']] }),
    Q('T1 hält einen S-Lock auf A. T2 will A lesen.', ['T2 bekommt auch einen S-Lock', 'T2 muss warten', 'T1 verliert die Sperre'], 'S und S vertragen sich.'),
    Q('T1 und T2 halten beide S auf A. Jetzt will T1 schreiben.', ['T1 muss auf T2 warten', 'T1 bekommt den X-Lock, es hat ja schon S', 'T2 muss warten'], 'Der eigene S-Lock stört nicht, der von T2 schon.'),
    T('Vor jedem X-Lock fragst du: Hält jemand anderes eine Sperre auf dem Objekt?', true, 'Wenn ja: warten. Auch wenn es nur ein S-Lock ist.') ] },
  { title: 'Zwei Phasen', steps: [
    I('Erst sammeln, dann abgeben', '2PL: In der <b>Wachstumsphase</b> holt eine Transaktion Sperren. Nach der ersten Freigabe beginnt die <b>Schrumpfungsphase</b>. Ab dann gibt es keine neue Sperre mehr.'),
    Q('Welche Folge verletzt 2PL?', ['lock A, unlock A, lock B', 'lock A, lock B, unlock A', 'lock A, unlock A'], 'Nach dem ersten unlock darf kein lock mehr kommen.'),
    I('Was 2PL garantiert', '<b>2PL ⇒ konfliktserialisierbar.</b> Umgekehrt gilt es nicht. Und: Mit Commit-Reihenfolgen hat 2PL nichts zu tun, nur mit Sperren.'),
    Q('Ein Schedule ist nicht konfliktserialisierbar. Durch 2PL erzeugbar?', ['Nein, sicher nicht', 'Ja, mit Glück', 'Kommt auf die Commits an'], 'Umkehrschluss: nicht CSR ⇒ nicht 2PL.'),
    Q('T1 muss A vor Schritt 3 freigeben, braucht aber in Schritt 4 noch C. Geht das mit 2PL?', ['Ja, wenn T1 C schon vor der Freigabe sperrt', 'Nein, nie', 'Ja, T1 sperrt C einfach später'], 'Nach der Freigabe darf T1 nichts Neues sperren. Also vorher holen.', { s: 'w1A r2B r2A r1C' }) ] },
  { title: 'Striktes 2PL', steps: [
    I('Alles behalten bis zum Schluss', 'Beim <b>strikten 2PL</b> gibt eine Transaktion alle Sperren erst bei commit oder abort zurück. So kann niemand Unbestätigtes lesen oder überschreiben.'),
    Q('Was garantiert striktes 2PL zusätzlich zu 2PL?', ['ST, also auch ACA und RC', 'Deadlock-Freiheit', 'schnellere Transaktionen'], 'Deadlocks sind weiter möglich, und es wird eher länger gewartet.'),
    Q('Durch striktes 2PL erzeugbar?', ['Nein, T2 liest A vor c1', 'Ja, der Graph ist azyklisch', 'Ja, T1 committet zuerst'], 'Bei jedem Konflikt muss der Erste fertig sein, bevor der Zweite zugreift.', { s: 'w1A r2A c1 c2' }),
    Q('Warum nimmt man in der Praxis striktes 2PL?', ['Das DBS weiß vorher nicht, welche Sperren noch kommen', 'Weil es weniger Sperren braucht', 'Weil es ohne Warten auskommt'], 'Erst beim Commit ist sicher, dass keine Sperre mehr nötig ist.'),
    G('Setze die Kette zusammen.', 'striktes 2PL ⇒ ___ ⇒ konfliktserialisierbar\nstriktes 2PL ⇒ ___ ⇒ ACA ⇒ ___', ['2PL', 'ST', 'RC'], ['MVCC', 'WAL'], 'Diese beiden Ketten sparen dir viel Prüfarbeit.') ] },
  { title: 'Deadlock', steps: [
    I('Warten im Kreis', 'T1 wartet auf T2, T2 wartet auf T1. Keiner kommt weiter. Im <b>Wartegraphen</b> heißt der Pfeil „wartet auf“. Ein Zyklus darin ist ein <b>Deadlock</b>.', { g: [[1, 2], [2, 1]] }),
    Q('Beide haben A gelesen, beide wollen A schreiben. Was passiert?', ['Deadlock: Jeder wartet auf den S-Lock des anderen', 'T1 gewinnt, weil es zuerst kam', 'Beide schreiben gleichzeitig'], 'T1 braucht X, aber T2 hält S. T2 braucht X, aber T1 hält S.', { s: 'r1A r2A w1A w2A' }),
    Q('Wie löst das DBS einen erkannten Deadlock?', ['Es setzt eine beteiligte Transaktion zurück', 'Es wartet länger', 'Es gibt allen einen X-Lock'], 'Zum Beispiel die jüngste oder die mit den meisten Sperren.'),
    S('Wer macht was?', ['Wound-Wait', 'Wait-Die'], [['Alte bricht junge ab', 0], ['Junge wartet', 0], ['Alte wartet', 1], ['Junge bricht sich selbst ab', 1]], 'Der erste Teil des Namens sagt, was die ältere Transaktion tut: sie verwundet (wound) oder wartet (wait).'),
    Q('Nachteil der Timeout-Strategie?', ['Manchmal wird ohne echten Deadlock abgebrochen', 'Sie ist schwer zu programmieren', 'Sie braucht einen Wartegraphen'], 'Langes Warten sieht aus wie ein Deadlock. Dafür ist sie sehr einfach.') ] }
] });

topic({ id: 'tx4', d: 'tx', nr: '1.4', name: 'Anomalien und Isolation Level', house: 'Fähranleger', ref: 'Kap. 4, Folien 80–86 und 168–198', games: ['isolation'], parts: [
  { title: 'Vier Pannen', steps: [
    I('Lost Update', 'Zwei lesen 100. Einer schreibt 150, der andere 120. Die 150 sind weg.', { s: 'r1A r2A w1A w2A' }),
    I('Non-Repeatable Read und Phantom', '<b>Non-Repeatable Read:</b> dieselbe Zeile hat beim zweiten Lesen einen anderen Wert.<br><b>Phantom:</b> beim zweiten Lesen sind Zeilen dazugekommen oder weg.'),
    S('Welche Anomalie ist das?', ['Dirty Read', 'Non-Repeatable Read', 'Phantom'], [['T2 sieht einen Wert, T1 macht danach ROLLBACK', 0], ['Stand erst 100, dann 150', 1], ['COUNT(*) erst 7, dann 8', 2], ['Preis geändert und committet zwischen zwei SELECTs', 1], ['Neue Bestellung taucht in der zweiten Abfrage auf', 2]], 'Wert ändert sich: Non-Repeatable. Zeilen kommen oder gehen: Phantom.'),
    Q('Welcher Konflikt steckt hinter dem Dirty Read?', ['write vor read', 'read vor write', 'write vor write'], 'Beim Lost Update ist es write/write, beim Non-Repeatable Read read/write.') ] },
  { title: 'Die Treppe der Level', steps: [
    I('Jede Stufe verhindert eine Panne mehr', '', { t: [['Level', 'Dirty', 'Non-Rep.', 'Phantom'], ['READ UNCOMMITTED', 'möglich', 'möglich', 'möglich'], ['READ COMMITTED', '–', 'möglich', 'möglich'], ['REPEATABLE READ', '–', '–', 'möglich'], ['SERIALIZABLE', '–', '–', '–']] }),
    Q('Welches ist das schwächste Level ohne Dirty Reads?', ['READ COMMITTED', 'READ UNCOMMITTED', 'SERIALIZABLE'], 'Der Name verrät es: Gelesen wird nur Committetes.'),
    O('Von schwach nach stark:', ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'], 'Mehr Isolation kostet Durchsatz.'),
    Q('Welches Level ist in Oracle der Standard?', ['READ COMMITTED', 'SERIALIZABLE', 'REPEATABLE READ'], 'Im SQL-Standard ist es SERIALIZABLE, in den meisten Systemen aber READ COMMITTED.') ] },
  { title: 'Oracle: Foto oder Live-Bild', steps: [
    I('SERIALIZABLE ist ein Foto', 'T1 fotografiert die Datenbank beim <b>Start der Transaktion</b> und schaut nur noch auf dieses Foto. Eigene Änderungen sieht T1 trotzdem.'),
    I('READ COMMITTED ist ein Live-Bild', 'Jede <b>Anweisung</b> sieht, was vor ihrem Beginn committet war. Zwei SELECTs können also Verschiedenes liefern.'),
    Q('Stand 100. T2 setzt auf 150 und committet. T1 (SERIALIZABLE, vorher gestartet) liest erneut.', ['100', '150', 'Fehler ORA-08177'], 'Auf dem Foto steht 100. Lesen allein gibt nie einen Fehler.'),
    Q('Dasselbe mit READ COMMITTED?', ['150', '100', 'Fehler ORA-08177'], 'T2 hat vor dem zweiten SELECT committet.'),
    Q('T1 (SERIALIZABLE) will jetzt genau diese Zeile ändern.', ['Fehler ORA-08177', 'Es klappt, neuer Wert zählt', 'T1 wartet ewig'], 'Die Zeile wurde nach dem Foto geändert. Oracle verhindert, dass T1 auf altem Stand aufbaut.') ] },
  { title: 'MVCC', steps: [
    I('Mehrere Versionen statt Warten', '<b>MVCC</b> hebt alte Versionen auf. Leser nehmen die passende alte Version, statt auf den Schreiber zu warten.'),
    S('Wer blockiert wen in Oracle?', ['blockiert', 'blockiert nicht'], [['Schreiber gegen Schreiber, gleiche Zeile', 0], ['Leser gegen Schreiber', 1], ['Schreiber gegen Leser', 1], ['Leser gegen Leser', 1]], 'Nur zwei Schreiber auf derselben Zeile kommen sich in die Quere.'),
    Q('Woher nimmt Oracle die alten Werte?', ['aus den Undo-Daten', 'aus dem Archiv-Backup', 'aus dem Wartegraphen'], 'Dort liegen die Before-Images.'),
    Q('Was passiert bei striktem 2PL statt MVCC, wenn T1 gelesen hat und T2 schreiben will?', ['T2 wartet bis zum Commit von T1', 'T2 schreibt sofort', 'T1 wird abgebrochen'], 'T1 hält den S-Lock bis zum Commit, T2 braucht X.'),
    Q('Welchen Preis hat MVCC?', ['Platz und Aufwand für mehrere Versionen', 'Leser müssen warten', 'Dirty Reads'], 'Alte Versionen müssen gespeichert und wieder aufgeräumt werden.') ] }
] });

topic({ id: 'tx5', d: 'tx', nr: '1.5', name: 'ACID und Recovery', house: 'Werft', ref: 'Kap. 4, Folien 19–70', games: ['crash'], parts: [
  { title: 'ACID', steps: [
    I('Ganz oder gar nicht', 'Eine Transaktion ist eine Folge von DB-Operationen, die <b>als Einheit</b> läuft und die Datenbank von einem konsistenten Zustand in den nächsten bringt.'),
    S('Welcher Buchstabe?', ['A', 'C', 'I', 'D'], [['Alles oder nichts', 0], ['Alle Constraints erfüllt am Ende', 1], ['Laufende Transaktionen sehen sich nicht', 2], ['Nach dem Commit für immer da', 3]], 'Atomicity, Consistency, Isolation, Durability.'),
    S('Wer kümmert sich darum?', ['Recovery', 'Concurrency Control'], [['Atomicity', 0], ['Durability', 0], ['Isolation', 1]], 'Consistency brauchen beide, dazu saubere Anwendungen.'),
    Q('Was macht ROLLBACK TO sp1?', ['Es geht zurück zum Savepoint, die Transaktion läuft weiter', 'Es beendet die Transaktion', 'Es macht andere Transaktionen rückgängig'], 'Savepoints schwächen die Atomarität bewusst ab.'),
    Q('Wann wird ein DEFERRED Constraint geprüft?', ['beim Commit', 'nach jeder Anweisung', 'nie automatisch'], 'So sind Verletzungen zwischendurch erlaubt. IMMEDIATE prüft nach jeder Anweisung.') ] },
  { title: 'Was kaputtgehen kann', steps: [
    I('Vier Fehlerklassen', '', { t: [['Fehler', 'Beispiel', 'Reichweite'], ['Transaktionsfehler', 'ROLLBACK, Deadlock', 'lokal'], ['Hauptspeicher weg', 'Stromausfall', 'global'], ['Platte weg', 'Headcrash', 'global'], ['Katastrophe', 'Feuer im Rechenzentrum', 'global']] }),
    I('Undo und Redo', '<b>Undo</b> nimmt Änderungen zurück. <b>Redo</b> wiederholt sie. Committete sollen bleiben, unfertige sollen verschwinden.'),
    S('Undo oder Redo?', ['Redo', 'Undo'], [['Committet, aber noch nicht auf der Platte', 0], ['Nicht fertig, aber schon auf der Platte', 1], ['R2-Recovery', 0], ['R3-Recovery', 1]], 'R1 ist das lokale Undo, R4 das Redo aus dem Archiv.'),
    Q('Womit fängt man nach einem Plattenverlust an?', ['mit der Archivkopie, dann Redo aus den Logs', 'mit dem Undo aller Transaktionen', 'mit dem Puffer'], 'Das ist die R4-Recovery.') ] },
  { title: 'steal und force', steps: [
    I('steal: Darf Unfertiges auf die Platte?', '<b>steal:</b> ja, der Puffer darf jede Seite auslagern.<br><b>no steal:</b> nein, Seiten aktiver Transaktionen bleiben im Speicher.'),
    I('force: Muss Fertiges sofort auf die Platte?', '<b>force:</b> ja, spätestens beim Commit.<br><b>no force:</b> nein, das kann später passieren.'),
    Q('steal ist erlaubt. Was kann nach dem Absturz nötig sein?', ['Undo', 'Redo', 'nichts'], 'Unfertiges kann schon auf der Platte stehen und muss weg.'),
    Q('no force gilt. Was kann nötig sein?', ['Redo', 'Undo', 'nichts'], 'Committetes war vielleicht nur im Speicher.'),
    S('Was braucht das Recovery?', ['nur Undo', 'nur Redo', 'beides', 'nichts'], [['steal, force', 0], ['no steal, no force', 1], ['steal, no force', 2], ['no steal, force', 3]], 'steal bringt Undo, no force bringt Redo.'),
    Q('Warum nehmen fast alle Systeme steal und no force?', ['Der Puffer ist flexibel und das Commit schnell', 'Weil dann kein Log nötig ist', 'Weil es kein Undo braucht'], 'Der Preis ist ein aufwendigeres Recovery.') ] },
  { title: 'Log und Neustart', steps: [
    I('WAL: erst ins Log', '<b>Write-Ahead-Logging:</b><br>1. Log-Eintrag auf die Platte, <b>bevor</b> die Seite ausgelagert wird (fürs Undo).<br>2. Log-Einträge auf die Platte, <b>bevor</b> das Commit fertig ist (fürs Redo).'),
    O('Der Wiederanlauf nach dem Absturz:', ['Analyse: Gewinner und Verlierer finden', 'Redo: Log vorwärts wiederholen', 'Undo: Verlierer rückwärts zurücknehmen', 'Neuer Sicherungspunkt'], 'Gewinner haben ein Commit im Log, Verlierer nicht.'),
    Q('Physisches Log: A geht von 200 auf 150. Was ist das After-Image?', ['150', '200', '-50'], 'After-Image fürs Redo, Before-Image (200) fürs Undo.'),
    Q('Wozu dienen Sicherungspunkte?', ['Weniger Redo-Arbeit und kürzere Logs', 'Sie ersetzen das Backup', 'Sie verhindern Deadlocks'], 'Beim Neustart muss man nicht das ganze Log durchgehen.') ] }
] });

topic({ id: 'tx6', d: 'tx', nr: '1.6', name: 'Verteilte Transaktionen', house: 'Funkstation', ref: 'Kap. 4, Folien 223–240', games: [], parts: [
  { title: 'Zwei-Phasen-Commit', steps: [
    I('Alle oder keiner', 'Eine Überweisung läuft über zwei Datenbanken. <b>Globale Atomarität</b> heißt: Beide committen oder beide brechen ab. Dafür sorgt das <b>2PC</b>.'),
    I('Wie eine Abstimmung', 'Der <b>Koordinator</b> fragt alle <b>Agenten</b>: „Könnt ihr?“ Nur wenn alle Ja sagen, heißt es COMMIT.'),
    O('Der Ablauf bei Erfolg:', ['Koordinator sendet PREPARE', 'Agenten antworten READY', 'Koordinator schreibt commit ins Log und sendet COMMIT', 'Agenten antworten ACK'], 'Phase 1 ist die Frage, Phase 2 die Entscheidung.'),
    Q('Drei Agenten sagen READY, einer sagt FAILED.', ['ABORT an alle', 'COMMIT an die drei', 'noch einmal fragen'], 'Es reicht ein einziges Nein. Auch keine Antwort zählt als Nein.'),
    Q('2PL und 2PC: Was ist der Unterschied?', ['2PL regelt Sperren, 2PC das gemeinsame Commit', 'Es ist dasselbe', '2PC ist die strikte Version von 2PL'], 'Nur die „zwei Phasen“ haben sie gemeinsam.') ] },
  { title: 'Wenn etwas ausfällt', steps: [
    I('PREPARED ist ein Versprechen', 'Wer READY gesagt hat, <b>muss</b> committen können und darf nicht mehr allein abbrechen.'),
    Q('Der Koordinator stürzt ab, nachdem alle READY gesagt haben. Was tun die Agenten?', ['Sie sind blockiert und warten', 'Sie committen', 'Sie brechen ab'], 'Sie wissen nicht, wie entschieden wurde. Das ist die große Schwäche von 2PC.'),
    Q('Ein Agent startet neu und findet READY, aber kein COMMIT im Log.', ['Er fragt den Koordinator', 'Er bricht ab', 'Er committet'], 'Ohne READY-Eintrag dürfte er abbrechen, mit COMMIT-Eintrag reicht ein Redo.'),
    Q('Ein Agent antwortet nicht auf PREPARE.', ['Nach dem Timeout sendet der Koordinator ABORT', 'Der Koordinator wartet ewig', 'Die anderen committen'], 'In Phase 1 ist Abbrechen noch problemlos möglich.') ] },
  { title: 'Global serialisierbar', steps: [
    I('Lokal gut reicht nicht', 'In DB 1 läuft T1 vor T2, in DB 2 läuft T2 vor T1. Jede für sich ist in Ordnung. Zusammen ist es ein <b>Zyklus</b>.', { g: [[1, 2], [2, 1]] }),
    T('Sind alle lokalen Schedules serialisierbar, ist es der globale automatisch auch.', false, 'Die lokalen Reihenfolgen können sich widersprechen.'),
    Q('Was genügt für globale Serialisierbarkeit?', ['striktes 2PL in allen lokalen Systemen', 'einfaches Logging', 'READ COMMITTED überall'], 'Voraussetzung: Es laufen keine unabhängigen lokalen Transaktionen daneben.'),
    Q('Welches neue Problem bringt das mit?', ['globale Deadlocks', 'Phantome', 'fehlende Undo-Daten'], 'Man erkennt sie mit einem globalen Wartegraphen oder per Timeout.') ] }
] });
}

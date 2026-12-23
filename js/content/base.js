/* Bausteine für die Lerninhalte.
   I = Idee · Q = Auswahl (erste Antwort ist IMMER richtig, wird gemischt) · T = stimmt/stimmt nicht
   G = Lücken füllen (___) · O = Reihenfolge · S = Zuordnen
   Bild v: {s:'w1A r2A c1'} Schedule · {c:'...'} Code · {t:[[Kopf],[Zeile]]} Tabelle · {g:[[1,2]]} Graph */
window.TOPICS = [];
window.DSL = {
  I: (h, p, v) => ({ k: 'idea', h, p, v }),
  Q: (q, a, ex, v) => ({ k: 'mc', q, a, ex, v }),
  T: (q, sol, ex, v) => ({ k: 'tf', q, sol, ex, v }),
  G: (q, code, sol, extra, ex, v) => ({ k: 'gap', q, code, sol, extra, ex, v }),
  O: (q, items, ex) => ({ k: 'order', q, items, ex }),
  S: (q, bins, items, ex) => ({ k: 'sort', q, bins, items, ex }),
  topic(o) { o.parts.forEach((p, pi) => p.steps.forEach((s, si) => { s.id = o.id + '.' + pi + '.' + si; s.topic = o.id; })); window.TOPICS.push(o); }
};
window.DISTRICTS = [
  { id: 'tx', name: 'Transaktionen', chap: 'Kapitel 4', points: 33, color: '#E4573D' },
  { id: 'an', name: 'Analytik', chap: 'Kapitel 3', points: 25, color: '#2F7DD1' },
  { id: 'no', name: 'NoSQL', chap: 'Kapitel 5', points: 26, color: '#8A4FC4' },
  { id: 'sq', name: 'Grundlagen und Advanced SQL', chap: 'Kapitel 1 und 2', points: 16, color: '#E59A1C' }
];

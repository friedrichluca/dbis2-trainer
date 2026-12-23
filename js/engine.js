/* SeeBase – Rechenkern
   Reine Funktionen ohne Oberfläche. Alle Lösungen der Spiele werden hier berechnet
   und in tests/engine.test.js geprüft.
   Aktion: { t: 1, k: 'r' | 'w' | 'c' | 'a', o: 'A' } */
(function (root) {
  'use strict';
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* 'r1A w2A c1' → Aktionen */
  const parse = s => s.trim().split(/\s+/).map(x => ({ k: x[0], t: +x[1], o: x[2] || null }));
  const label = a => a.k === 'c' ? 'commit' : a.k === 'a' ? 'abort' : (a.k === 'r' ? 'read' : 'write') + '(' + a.o + ')';
  const short = a => a.k === 'c' || a.k === 'a' ? a.k + a.t : (a.k === 'r' ? 'read' : 'write') + a.t + '(' + a.o + ')';
  const isData = a => a.k === 'r' || a.k === 'w';
  const txs = s => [...new Set(s.map(a => a.t))].sort();
  const endPos = (s, t) => s.findIndex(a => a.t === t && (a.k === 'c' || a.k === 'a'));
  const commitPos = (s, t) => { const i = s.findIndex(a => a.t === t && a.k === 'c'); return i < 0 ? Infinity : i; };

  const inConflict = (a, b) => isData(a) && isData(b) && a.t !== b.t && a.o === b.o && (a.k === 'w' || b.k === 'w');
  function conflicts(s) {
    const out = [];
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) if (inConflict(s[i], s[j])) out.push([i, j]);
    return out;
  }
  const edges = s => [...new Set(conflicts(s).map(([i, j]) => s[i].t + '>' + s[j].t))].map(e => e.split('>').map(Number));

  function orders(nodes, es) {           // alle topologischen Sortierungen
    const res = [];
    (function go(done, rest) {
      if (!rest.length) { res.push(done); return; }
      rest.forEach(n => { if (!es.some(([a, b]) => b === n && rest.includes(a))) go(done.concat(n), rest.filter(x => x !== n)); });
    })([], nodes);
    return res;
  }
  const serialOrders = s => orders(txs(s), edges(s));
  const isCSR = s => serialOrders(s).length > 0;

  /* Ti liest o von Tj (Kap. 4, Folie 120) */
  function readsFrom(s) {
    const out = [];
    s.forEach((a, i) => {
      if (a.k !== 'r') return;
      for (let j = i - 1; j >= 0; j--) {
        const b = s[j];
        if (b.k !== 'w' || b.o !== a.o) continue;
        const ab = s.findIndex(x => x.t === b.t && x.k === 'a');
        if (ab >= 0 && ab < i) continue;           // Schreiber vorher abgebrochen
        if (b.t !== a.t) out.push({ reader: a.t, writer: b.t, o: a.o, r: i, w: j });
        break;
      }
    });
    return out;
  }
  function recovery(s) {
    const rf = readsFrom(s);
    const rcBad = rf.find(x => commitPos(s, x.reader) !== Infinity && (endPos(s, x.writer) < 0 ? Infinity : endPos(s, x.writer)) > commitPos(s, x.reader)); // „beendet“, Folie 121
    const acaBad = rf.find(x => commitPos(s, x.writer) > x.r);
    let stBad = null;
    for (let i = 0; i < s.length && !stBad; i++) if (s[i].k === 'w') for (let j = i + 1; j < s.length; j++) {
      const b = s[j];
      if (isData(b) && b.o === s[i].o && b.t !== s[i].t) { const e = endPos(s, s[i].t); if (e < 0 || e > j) { stBad = { w: i, o: j }; break; } }
    }
    return { rf, rc: !rcBad, aca: !acaBad, st: !stBad, rcBad, acaBad, stBad };
  }

  /* Durch 2PL genau in dieser Reihenfolge erzeugbar?
     Für jeden Konflikt Ti→Tj auf o muss Ti freigeben, bevor Tj sperrt:
     max(Sperrpunkt i, letzte Nutzung i) < min(Sperrpunkt j, erste passende Nutzung j) */
  function is2PL(s) {
    const ord = serialOrders(s)[0];
    if (!ord) return false;
    const cs = conflicts(s), p = {}, eps = 0.001;
    const last = (t, o) => { let m = -1; s.forEach((a, i) => { if (a.t === t && a.o === o) m = i; }); return m; };
    for (const t of ord) {
      p[t] = -1;
      cs.filter(([, j]) => s[j].t === t).forEach(([i, j]) => { const u = Math.max(p[s[i].t], last(s[i].t, s[i].o)); p[t] = Math.max(p[t], u + eps); });
    }
    return cs.every(([i, j]) => {
      // Tj braucht für ein write den X-Lock erst beim ersten write, sonst zählt der erste Zugriff
      const wantsX = s[i].k === 'r';
      const first = s.findIndex(a => a.t === s[j].t && a.o === s[j].o && (!wantsX || a.k === 'w'));
      return Math.max(p[s[i].t], last(s[i].t, s[i].o)) < first;
    });
  }
  const isStrict2PL = s => conflicts(s).every(([i, j]) => { const e = endPos(s, s[i].t); return e >= 0 && e < j; });

  /* Zufälliger Schedule. n Transaktionen, je ops Aktionen */
  function genSchedule({ n = 3, ops = 2, objs = ['A', 'B', 'C'], commits = true } = {}) {
    const T = [];
    for (let t = 1; t <= n; t++) {
      const list = []; const k = ops + rnd(2);
      while (list.length < k) { const a = { t, k: Math.random() < .5 ? 'r' : 'w', o: pick(objs) }; if (!list.some(x => x.k === a.k && x.o === a.o)) list.push(a); }
      if (commits) list.push({ t, k: 'c', o: null });
      T.push(list);
    }
    const s = [];
    while (T.some(l => l.length)) { const l = pick(T.filter(x => x.length)); s.push(l.shift()); }
    return s;
  }
  function genWhere(opts, test, tries = 4000) { let s; for (let i = 0; i < tries; i++) { s = genSchedule(opts); if (test(s)) return s; } return s; }

  /* Striktes 2PL Schritt für Schritt simulieren.
     Rückgabe: Ereignisse mit Ergebnis S | X | has | wait | hang | commit */
  function simLocks(s) {
    const locks = {};                       // o → { t: 'S'|'X' }
    const waiting = {};                     // t → { o, mode, on: [..] }
    const queue = {};                       // t → aufgeschobene Aktionen
    const fifo = []; const ev = []; let deadlock = null;
    const holders = (o, t, mode) => Object.entries(locks[o] || {}).filter(([x, m]) => +x !== t && (mode === 'X' || m === 'X')).map(([x]) => +x);
    const snap = () => JSON.parse(JSON.stringify(locks));
    function cycle() {
      const es = Object.entries(waiting).flatMap(([t, w]) => holders(w.o, +t, w.mode).map(x => [+t, x]));
      for (const st of new Set(es.map(e => e[0]))) {
        const walk = path => { for (const [a, b] of es) if (a === path[path.length - 1]) { if (b === st) return path; if (!path.includes(b)) { const r = walk(path.concat(b)); if (r) return r; } } return null; };
        const r = walk([st]); if (r) return r;
      }
      return null;
    }
    function run(a, i, woken) {
      if (waiting[a.t]) { (queue[a.t] = queue[a.t] || []).push([a, i]); if (!woken) ev.push({ i, a, res: 'hang', locks: snap() }); return; }
      if (a.k === 'c') {
        const had = Object.keys(locks).filter(o => locks[o][a.t]);
        had.forEach(o => delete locks[o][a.t]);
        ev.push({ i, a, res: 'commit', freed: had, woken, locks: snap() });
        wake(); return;
      }
      const mode = a.k === 'w' ? 'X' : 'S';
      const mine = (locks[a.o] || {})[a.t];
      if (mine === 'X' || mine === mode) { ev.push({ i, a, res: 'has', woken, locks: snap() }); return; }
      const on = holders(a.o, a.t, mode);
      if (on.length) {
        waiting[a.t] = { o: a.o, mode, a, i }; fifo.push(a.t);
        ev.push({ i, a, res: 'wait', mode, on, woken, locks: snap() });
        if (!deadlock) { const c = cycle(); if (c) deadlock = c; }
        return;
      }
      (locks[a.o] = locks[a.o] || {})[a.t] = mode;
      ev.push({ i, a, res: mode, up: mine === 'S', woken, locks: snap() });
    }
    function wake() {
      for (const t of fifo.slice()) {
        const w = waiting[t]; if (!w || holders(w.o, t, w.mode).length) continue;
        delete waiting[t]; fifo.splice(fifo.indexOf(t), 1);
        run(w.a, w.i, true);
        const q = queue[t] || []; queue[t] = [];
        q.forEach(([a, i]) => run(a, i, true));
      }
    }
    for (let i = 0; i < s.length && !deadlock; i++) run(s[i], i, false);
    return { ev, deadlock };
  }

  /* Recovery nach Hauptspeicherverlust, Update-in-Place, ohne Sicherungspunkt */
  function recoverNeed(committed, steal, force) {
    if (committed) return force ? 'nichts' : 'redo';
    return steal ? 'undo' : 'nichts';
  }
  function genCrash() {
    const n = 4, len = 100, crash = 74 + rnd(10);
    const list = [];
    for (let t = 1; t <= n; t++) { const from = 4 + rnd(46), dur = 14 + rnd(50); const end = from + dur; list.push({ t, from, end: Math.abs(end - crash) < 4 ? crash - 8 : end }); }
    if (!list.some(x => x.end < crash)) list[0].end = crash - 12;
    if (!list.some(x => x.end > crash)) list[n - 1].end = crash + 10;
    list.forEach(x => { if (x.from > x.end - 8) x.from = x.end - 12; x.committed = x.end < crash; });
    return { list, crash, len, steal: Math.random() < .5, force: Math.random() < .5 };
  }

  /* Oracle: Was sieht T1? */
  function genIso() {
    const level = pick(['READ COMMITTED', 'SERIALIZABLE']);
    const start = 10 * (2 + rnd(9)), d = pick([-15, -10, -5, 5, 10, 20, 30]);
    const own = pick([1, 2, 3, -4]);
    const seq = pick([
      ['s', 'u2', 's', 'c2', 's', 'u1'], ['s', 'u2', 'c2', 's', 'u1'], ['s', 'u2', 's', 'c2', 's'],
      ['u2', 's', 'c2', 's', 'u1'], ['s', 'u2', 's', 'r2', 's', 'u1'], ['s', 'c0', 'u2', 'c2', 's']
    ].map(x => x.filter(y => y !== 'c0')));
    return { level, start, d, own, seq, steps: isoSteps(level, start, d, own, seq) };
  }
  function isoSteps(level, start, d, own, seq) {
    let committed = start, t2done = false, open = false;
    const snapshot = start;                // T1 beginnt vor Schritt 1
    return seq.map(k => {
      if (k === 's') return { t: 1, txt: 'SELECT stand', ask: 'value', ans: level === 'SERIALIZABLE' ? snapshot : committed, open, t2done };
      if (k === 'u2') { open = true; return { t: 2, txt: `UPDATE: stand = stand ${d < 0 ? '- ' + -d : '+ ' + d}` }; }
      if (k === 'c2') { open = false; t2done = true; committed = start + d; return { t: 2, txt: 'COMMIT' }; }
      if (k === 'r2') { open = false; return { t: 2, txt: 'ROLLBACK' }; }
      const err = level === 'SERIALIZABLE' && t2done;
      return { t: 1, txt: `UPDATE: stand = stand ${own < 0 ? '- ' + -own : '+ ' + own}`, ask: 'update', ans: err ? 'ORA-08177' : committed + own };
    });
  }

  root.ENGINE = { rnd, pick, shuffle, parse, label, short, isData, txs, conflicts, inConflict, edges, orders, serialOrders, isCSR, readsFrom, recovery, is2PL, isStrict2PL, genSchedule, genWhere, simLocks, recoverNeed, genCrash, genIso, isoSteps, commitPos, endPos };
  if (typeof module !== 'undefined') module.exports = root.ENGINE;
})(typeof window !== 'undefined' ? window : globalThis);

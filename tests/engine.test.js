const assert = require('assert'); const E = require('../js/engine.js'); const p = E.parse;
// Beispiele von den Folien und aus dem Kurs
assert(E.isCSR(p('r1A r2C w2A r3A w1B r3B c1 c3 c2')));              // Folie 92, S1
assert(!E.isCSR(p('r1A r2C w2A r3A r3B w1B c1 c3 c2')));             // Folie 92, S2
{ const r = E.recovery(p('w1A r2A w2B a1 c2')); assert(r.rc); }       // Folie 123: rücksetzbar
{ const r = E.recovery(p('w1A r2A w2B c2 a1')); assert(!r.rc && !r.aca && !r.st); } // Folie 110
assert(E.is2PL(p('w1A r2A w2B r3B w3C r4C w4D r5D')));               // Folie 111
assert(!E.is2PL(p('r1A w2A w3B w1B')));                              // CSR, aber nicht 2PL
assert(E.is2PL(p('r1A w1A r2B r2A r1C w2B c1 c2')) && !E.isStrict2PL(p('r1A w1A r2B r2A r1C w2B c1 c2')));
{ const s = p('r3A w1A c1 r2A w2B c2 r3B r4B w4C c4 c3'); const r = E.recovery(s); assert(r.aca && r.rc && !E.isCSR(s)); } // Folie 124
{ const s = p('w1A r4B w2A w4B c1 c4 w2B c2 r3B w3C c3'); const r = E.recovery(s); assert(E.isCSR(s) && r.aca && !r.st); } // Aufgabensammlung
assert(E.simLocks(p('r1A r2A w1A w2A c1 c2')).deadlock.length === 2);
{ const r = E.simLocks(p('r1A r2A w2B r1B c2 w1A c1')); assert(!r.deadlock); assert.deepEqual(r.ev.map(e => e.res), ['S', 'S', 'X', 'wait', 'commit', 'S', 'X', 'commit']); }
assert(E.simLocks(p('r1A r2A r2B w2A r3B r3C w3B r1C w1C c1 c2 c3')).deadlock.length === 3); // Folie 131
// Sätze, tausendfach zufällig: ST⇒ACA⇒RC, strikt⇒2PL⇒CSR, strikt⇒ST
let n = { csr: 0, two: 0, st2: 0, diff: 0 };
for (let i = 0; i < 40000; i++) {
  const s = E.genSchedule({ n: 2 + i % 2, ops: 2 }), r = E.recovery(s), csr = E.isCSR(s), two = E.is2PL(s), st2 = E.isStrict2PL(s);
  if (r.st) assert(r.aca); if (r.aca) assert(r.rc);
  if (st2) assert(two && r.st); if (two) assert(csr);
  n.csr += csr; n.two += two; n.st2 += st2; n.diff += csr && !two;
  const sim = E.simLocks(s);                                        // strikt erzeugbar ⇔ niemand muss warten
  assert.equal(st2, !sim.ev.some(e => e.res === 'wait'), s.map(E.short).join(' '));
  if (!csr) assert(!st2);
}
// 2PL gegen Brute Force: alle Belegungen der Sperrpunkte durchprobieren
function brute(s) {
  const T = E.txs(s), N = s.length, last = (t, o) => { let m = -1; s.forEach((a, i) => { if (a.t === t && a.o === o) m = i; }); return m; };
  const pts = []; for (let i = 0; i < N * 4; i++) pts.push(i / 4 - .9);
  const cs = E.conflicts(s);
  const go = (k, P) => { if (k === T.length) return cs.every(([i, j]) => { const a = s[i], b = s[j]; const f = s.findIndex(x => x.t === b.t && x.o === b.o && (a.k === 'w' || x.k === 'w')); return Math.max(P[a.t], last(a.t, a.o)) < Math.min(P[b.t], f); }); return pts.some(x => go(k + 1, { ...P, [T[k]]: x })); };
  return go(0, {});
}
for (let i = 0; i < 400; i++) { const s = E.genSchedule({ n: 2 + i % 2, ops: 2, commits: false }); assert.equal(brute(s), E.is2PL(s), s.map(E.short).join(' ')); }
// Isolation: Beispiel aus dem Chat
const v = (l, seq) => E.isoSteps(l, 100, 50, -30, seq).filter(x => x.ask).map(x => x.ans);
assert.deepEqual(v('READ COMMITTED', ['s', 'u2', 's', 'c2', 's', 'u1']), [100, 100, 150, 120]);
assert.deepEqual(v('SERIALIZABLE', ['s', 'u2', 's', 'c2', 's', 'u1']), [100, 100, 100, 'ORA-08177']);
for (let i = 0; i < 2000; i++) { const c = E.genCrash(); assert(c.list.some(x => x.committed) && c.list.some(x => !x.committed) && c.list.every(x => x.from >= 0 && x.end - x.from >= 8)); }
console.log('Engine ok', n);

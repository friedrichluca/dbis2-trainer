const assert = require('assert'), fs = require('fs'), path = require('path'); global.window = globalThis;
['base', 'tx', 'an', 'no', 'sq'].forEach(f => require('../js/content/' + f + '.js'));
let n = 0, ideas = 0; const ids = new Set();
for (const t of TOPICS) for (const p of t.parts) for (const s of p.steps) {
  assert(!ids.has(s.id)); ids.add(s.id);
  if (s.k === 'idea') { ideas++; assert(s.h); assert(s.p.replace(/<[^>]+>/g, '').length < 260, s.id + ' zu lang: ' + s.p.length); continue; }
  n++; assert(typeof s.ex === 'string', s.id);
  if (s.k === 'mc') { assert(s.a.length >= 2 && new Set(s.a).size === s.a.length, s.id); }
  if (s.k === 'tf') assert(typeof s.sol === 'boolean');
  if (s.k === 'gap') { assert.equal(s.code.split('___').length - 1, s.sol.length, s.id); assert(!s.extra.some(x => s.sol.includes(x)), s.id); }
  if (s.k === 'order') assert(s.items.length >= 3 && new Set(s.items).size === s.items.length, s.id);
  if (s.k === 'sort') { s.items.forEach(([, b]) => assert(s.bins[b] !== undefined, s.id)); s.bins.forEach((b, i) => assert(s.items.some(x => x[1] === i), s.id + ' leerer Topf ' + b)); }
}
console.log(TOPICS.length, 'Themen', ids.size - n, 'Ideen', n, 'Aufgaben', TOPICS.reduce((a, t) => a + t.parts.length, 0), 'Häppchen');
// Prüfungsaufgaben: Punkte und Schedules nachrechnen
const E = require('../js/engine.js'); ['sqltasks', 'exam'].forEach(f => require('../js/content/' + f + '.js'));
const T = new Set(TOPICS.map(t => t.id)); let sum = 0;
EXAM.forEach(v => { assert.equal(v.length, 2); assert.equal(v[0].p, v[1].p); sum += v[0].p; v.forEach(x => { assert(T.has(x.topic)); assert.equal(x.c.reduce((a, c) => a + c[1], 0), x.p, x.id); }); });
assert.equal(sum, 100);
const ex = id => EXAM.flat().find(x => x.id === id), S = id => E.parse(ex(id).sched), es = s => E.edges(s).map(e => e.join('>')).sort().join(' ');
{ const s = S('e8a'), r = E.recovery(s); assert.equal(E.conflicts(s).length, 3); assert.equal(es(s), '1>2 1>3 2>3'); assert(!r.rc && !r.aca); }
{ const s = S('e8b'), r = E.recovery(s); assert.equal(E.conflicts(s).length, 4); assert.equal(es(s), '1>2 1>3 2>3'); assert(r.rc && r.aca && !r.st); }
{ const s = S('e9a'); assert(E.is2PL(s) && !E.isStrict2PL(s)); }
BUILD.forEach(b => { assert(T.has(b.topic)); assert.equal(new Set([...b.a, ...b.x]).size, b.a.length + b.x.length); });
console.log('Prüfung 100 Punkte,', EXAM.length * 2, 'Aufgaben,', SQL_GROUPS.reduce((a, g) => a + g.tasks.length, 0), 'SQL-Aufgaben,', BUILD.length, 'Baukasten');

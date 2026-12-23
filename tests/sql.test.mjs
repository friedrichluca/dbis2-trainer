// Führt jede SQL-Musterlösung und jede Vorlage aus
import { PGlite } from '../vendor/pglite/index.js'; import { createRequire } from 'module';
global.window = globalThis; const r = createRequire(import.meta.url); r('../js/content/sqltasks.js'); delete global.window;
const db = new PGlite(); await db.exec(SQL_SETUP); let n = 0;
for (const g of SQL_GROUPS) for (const t of g.tasks) {
  const run = async q => { await db.exec('BEGIN'); try { const a = await db.exec(q); const b = t.check ? await db.exec(t.check) : a; return b[b.length - 1].rows.map(x => JSON.stringify(Object.values(x))); } finally { await db.exec('ROLLBACK'); } };
  const sol = await run(t.l); if (!sol.length) throw Error('leer ' + t.t);
  const filled = t.s.includes('???') ? null : t.s;
  if (filled) { const s = await run(filled).catch(() => []); if (s.length === sol.length && s.slice().sort().join() === sol.slice().sort().join() && !t.keys) throw Error('Vorlage löst schon: ' + t.t); }
  n++; console.log(g.id, sol.length, t.t);
}
console.log(n, 'SQL-Aufgaben ok'); process.exit(0);

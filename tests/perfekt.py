"""Spielt die Rechenspiele fehlerfrei und erwartet volle Wertung. Lösung wird unabhängig aus der Anzeige bestimmt."""
import sys
from playwright.sync_api import sync_playwright
JS = r"""(id) => { const $$ = (s) => [...document.querySelectorAll('#stage ' + s)], E = ENGINE, bad = []; 
 const sched = () => E.parse($$('.lanes .act').sort((a,b)=>parseInt(a.style.gridColumn)-parseInt(b.style.gridColumn)).map(e => { const t = e.textContent; return t[0]==='c' ? t : t.slice(0,2)+t[3]; }).join(' '));
 SB.go('#spiel-'+id); return new Promise(done => setTimeout(() => { let guard = 0, phase = 0, tr = null, step = 0, last = null;
  while (!document.querySelector('#stage .end') && guard++ < 400) {
   const nx = document.querySelector('#nx'); if (nx) { if (document.querySelector('.foot.no')) bad.push(document.querySelector('#card').innerText + ' >> ' + document.querySelector('.foot').innerText); nx.click(); phase = 0; tr = null; last = null; continue; }
   if (id === 'konflikt') { const s = sched(); if (!phase) { for (const [i,j] of E.conflicts(s)) { document.querySelector(`.act[data-i="${i}"]`).click(); document.querySelector(`.act[data-i="${j}"]`).click(); } document.querySelector('#all').click(); phase = 1; } else document.querySelector(`[data-a="${E.isCSR(s)?1:0}"]`).click(); }
   if (id === 'klassen') { const s = sched(), r = E.recovery(s), v = { csr: E.isCSR(s), rc: r.rc, aca: r.aca, st: r.st, pl: E.is2PL(s), spl: E.isStrict2PL(s) }; [...new Set($$('[data-u]').map(b => b.dataset.u))].forEach(u => document.querySelector(`[data-u="${u}"][data-x="${v[u]?1:0}"]`).click()); document.querySelector('#ck').click(); }
   if (id === 'sperren') { if (!tr) { const m = E.simLocks(sched()); tr = { ev: m.ev.filter(e => !['commit','hang'].includes(e.res)), d: m.deadlock }; step = 0; } const e = tr.ev[step++]; document.querySelector(`.opt[data-a="${e ? e.res : tr.d ? 1 : 0}"]`).click(); }
   if (id === 'crash') { const T = document.querySelector('.lead').textContent, steal = !/no steal/.test(T), force = !/no force/.test(T); $$('.ct').forEach(c => { const t = c.querySelector('b').textContent.slice(1), com = !!c.querySelector('em'); document.querySelector(`[data-t="${t}"][data-n="${com ? (force ? 'nichts' : 'redo') : (steal ? 'undo' : 'nichts')}"]`).click(); }); document.querySelector('#ck').click(); }
   if (id === 'isolation') { // eigene Mini-Simulation aus der Tabelle
     const lvl = /SERIALIZABLE/.test(document.querySelector('.lead').textContent), start = +document.querySelector('.lead').textContent.match(/stand = (\d+)/)[1]; let com = start, dirty = null, own = null, snap = null, ans = null, ch = false;
     $$('.time tbody tr').forEach(r => { const a = r.children[0].textContent, b = r.children[1].textContent; const d = x => { const m = x.match(/stand ([+-]) (\d+)/); return m ? (m[1] === '+' ? 1 : -1) * +m[2] : null; }; if (b) { if (/UPDATE/.test(b)) dirty = com + d(b); else if (/COMMIT/.test(b)) { com = dirty; dirty = null; if (snap !== null) ch = true; } else dirty = null; } if (a) { if (snap === null) snap = com; if (/SELECT/.test(a)) ans = lvl ? snap : com; else ans = dirty !== null ? 'wartet auf T2' : lvl ? (ch ? 'ORA-08177' : snap + d(a)) : com + d(a); } });
     const b = $$('.opt').find(o => o.dataset.a === String(ans)); if (!b) { bad.push('keine Option ' + ans + ' ' + document.querySelector('#card').innerText); break; } b.click(); if (/Nein/.test((document.querySelector('.msg') || {}).textContent)) bad.push('ISO ' + document.querySelector('#card').innerText); }
  } done([guard, bad.slice(0, 2)]); }, 30)); }"""
fail = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = b.new_context(reduced_motion='reduce', service_workers='block').new_page(); pg.goto('http://localhost:8124/index.html'); pg.evaluate("SB.S.sound=false")
    for g in ['konflikt', 'klassen', 'sperren', 'crash', 'isolation']:
        for _ in range(25):
            n, bad = pg.evaluate(JS, g)
            if bad or n >= 400: fail += 1; print(g, n, bad); break
        else: print(g, '25 Spiele fehlerfrei')
    b.close()
sys.exit(fail > 0)

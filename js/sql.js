/* SQL-Werkstatt: PostgreSQL (PGlite) direkt im Browser */
(function () {
  'use strict';
  const { $, $$, esc, icon, sound } = SB; let db = null, loading = null; const draft = {};
  async function open() {
    if (db) return db;
    loading = loading || (async () => { const m = await import(new URL('vendor/pglite/index.js', document.baseURI).href); const d = new m.PGlite(); await d.exec(SQL_SETUP); db = d; return d; })();
    try { return await loading; } catch (e) { loading = null; throw e; }
  }
  const cell = v => v === null || v === undefined ? null : v instanceof Date ? v.toISOString().slice(0, 10) : Array.isArray(v) ? v.join(' → ') : /^-?\d+(\.\d+)?$/.test(String(v)) ? String(Math.round(+v * 1000) / 1000) : String(v);
  const grid = r => ({ head: r.fields.map(f => f.name), rows: r.rows.map(x => x.map(cell)) });
  async function run(sql, after) {
    const d = await open(); await d.exec('BEGIN');
    try { const a = await d.exec(sql, { rowMode: 'array' }), last = a.filter(x => x.fields && x.fields.length).pop() || a[a.length - 1]; let c = null; if (after) { const b = await d.exec(after, { rowMode: 'array' }); c = grid(b[b.length - 1]); } return { show: last && last.fields.length ? grid(last) : null, cmp: c || (last ? grid(last) : null) }; } finally { await d.exec('ROLLBACK').catch(() => {}); }
  }
  const str = r => JSON.stringify(r);
  function compare(a, b, t) {
    if (!a || !a.head.length) return 'Deine Anweisung liefert keine Tabelle.';
    if (a.head.length !== b.head.length) return `Du gibst ${a.head.length} ${a.head.length === 1 ? 'Spalte' : 'Spalten'} aus, gefragt sind ${b.head.length}.`;
    if (a.rows.length !== b.rows.length) return `Du bekommst ${a.rows.length} ${a.rows.length === 1 ? 'Zeile' : 'Zeilen'}, es sollten ${b.rows.length} sein.`;
    if (a.rows.map(str).sort().join() !== b.rows.map(str).sort().join()) return 'Die Zeilenzahl passt, aber einzelne Werte sind anders. Vergleiche mit dem Ziel.';
    if (t.keys && a.rows.map(r => r[1]).join() !== b.rows.map(r => r[1]).join()) return 'Die richtigen Zeilen, nur die Reihenfolge stimmt noch nicht.'; return '';
  }
  function explain(e, sql) {
    const m = e.message || String(e), c = e.code;
    if (sql.includes('???')) return 'Da steht noch <code>???</code>. Ersetze es zuerst.';
    if (c === '42P20') return 'Eine Window Function darf nicht ins WHERE. Bau den Rang erst in eine Unterabfrage und filtere außen.';
    if (c === '42803') return 'Eine Spalte im SELECT ist weder im GROUP BY noch in einer Funktion wie SUM.';
    if (c === '42703') return `Diese Spalte gibt es hier nicht: <code>${esc((m.match(/"([^"]+)"/) || m.match(/column (\S+)/) || [])[1] || '')}</code>. Einen Spaltennamen aus dem SELECT kennt das WHERE noch nicht.`;
    if (c === '42P01') return `Diese Tabelle gibt es nicht: <code>${esc((m.match(/"([^"]+)"/) || [])[1] || '')}</code>. Hast du dich vertippt oder fehlt das WITH davor?`;
    if (c === '42601') { const n = (m.match(/near "([^"]+)"/) || [])[1]; return n ? `Tippfehler oder etwas fehlt kurz vor <code>${esc(n)}</code>. Oft ist es ein Komma oder eine Klammer.` : 'Die Anweisung hört zu früh auf. Fehlt eine Klammer oder ein Teil am Ende?'; }
    if (c === '42601' || c === '54001') return 'Die Rekursion hört nicht auf.'; return esc(m);
  }
  const total = () => SQL_GROUPS.reduce((a, g) => a + g.tasks.length, 0);
  const nextOf = g => { const i = g.tasks.findIndex((_, k) => !SB.S.sql[g.id + '.' + k]); return i < 0 ? 0 : i; };

  function view(el, gid, idx) {
    const g = SQL_GROUPS.find(x => x.id === gid) || SQL_GROUPS[0], i = idx !== undefined && g.tasks[idx] ? idx : nextOf(g), t = g.tasks[i], key = g.id + '.' + i;
    el.innerHTML = `<section class="wrap sqlview"><h1>SQL-Werkstatt</h1><p class="sub">Eine echte Datenbank in deinem Browser. Du kannst nichts kaputt machen.</p>
      <div class="chips" role="group" aria-label="Aufgabengruppen">${SQL_GROUPS.map(x => `<a class="chip" href="#sql-${x.id}" ${x === g ? 'aria-current="true"' : ''}>${x.name} <small>${x.tasks.filter((_, k) => SB.S.sql[x.id + '.' + k]).length}/${x.tasks.length}</small></a>`).join('')}</div>
      <ol class="steps">${g.tasks.map((_, k) => `<li><a href="#sql-${g.id}-${k}" class="${SB.S.sql[g.id + '.' + k] ? 'ok' : ''}" ${k === i ? 'aria-current="step"' : ''} aria-label="Aufgabe ${k + 1}">${k + 1}</a></li>`).join('')}</ol>
      <div class="bench"><div class="left"><h2>${t.t}</h2><textarea id="ed" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Deine Abfrage" rows="${Math.min(11, Math.max(4, t.s.split('\n').length + 1))}">${esc(draft[key] !== undefined ? draft[key] : t.s)}</textarea>
        <div class="btns"><button class="btn" id="run">Ausführen</button><button class="btn ghost" id="hint">Tipp</button><button class="btn ghost" id="sol">Lösung</button><span class="kbd">Strg + Enter</span></div>
        <div id="out" aria-live="polite"></div></div>
      <aside class="right"><h3>Tabelle ${g.table}</h3><div id="data" class="muted">Datenbank startet …</div><details><summary>So soll das Ergebnis aussehen</summary><div id="goal"></div></details><details><summary>Alle Tabellen</summary><ul class="schema">${Object.entries(SQL_TABLES).map(([n, c]) => `<li><b>${n}</b> (${c})</li>`).join('')}</ul></details>${g.note ? `<p class="note">${g.note}</p>` : ''}</aside></div></section>`;
    const ch = $('.chip[aria-current]'); ch.parentNode.scrollLeft = ch.offsetLeft - 40; const ed = $('#ed'), out = $('#out'); let sol = null, busy = false; const alive = () => document.contains(ed);
    const nx = i + 1 < g.tasks.length ? `#sql-${g.id}-${i + 1}` : `#sql-${(SQL_GROUPS[SQL_GROUPS.indexOf(g) + 1] || SQL_GROUPS[0]).id}`;
    ed.addEventListener('input', () => { draft[key] = ed.value; });
    open().then(async () => { if (!alive()) return; const x = (await run('SELECT * FROM ' + g.table)).show; sol = (await run(t.l, t.check)).cmp; if (!alive()) return; $('#data').className = ''; $('#data').innerHTML = SB.table([x.head, ...x.rows]); $('#goal').innerHTML = SB.table([sol.head, ...sol.rows.slice(0, 8)]) + (sol.rows.length > 8 ? `<p class="muted">und ${sol.rows.length - 8} weitere Zeilen</p>` : ''); })
      .catch(() => { if (alive()) { $('#data').innerHTML = 'Die Datenbank lässt sich hier nicht starten. Öffne SeeBase über einen Webserver und in einem aktuellen Browser. Tipp und Lösung funktionieren trotzdem.'; $('#run').disabled = true; } });
    async function exec() {
      const sql = ed.value.trim(); if (!sql || busy) return; busy = true; $('#run').textContent = 'Läuft …';
      try {
        if (!sol) sol = (await run(t.l, t.check)).cmp; const limited = await run(sql, t.check); if (!alive()) return; const w = compare(limited.cmp, sol, t), x = limited.show || limited.cmp, tb = x ? SB.table([x.head, ...x.rows.slice(0, 30)]) : '';
        let extra = ''; if (!w) { sound('ok'); if (!SB.S.sql[key]) { SB.S.sql[key] = SB.iso(); SB.earn(10, 5); extra = ' <span class="plus">+10 XP, +5 Taler</span>'; SB.popAch().forEach(a => SB.toast(`<b>${a[1]}</b> ${a[2]}`)); SB.confetti(50); window.dispatchEvent(new Event('sb-hud')); const a = $(`.steps a[aria-current]`); if (a) a.classList.add('ok'); $('.chip[aria-current] small').textContent = g.tasks.filter((_, k) => SB.S.sql[g.id + '.' + k]).length + '/' + g.tasks.length; } } else sound('no');
        out.innerHTML = `<div class="res ${w ? 'no' : 'yes'}"><p><b>${w ? 'Läuft, passt aber noch nicht.' : 'Stimmt.'}</b> ${w || ''}${extra}</p>${tb}${w ? '' : `<a class="btn" href="${nx}">Nächste Aufgabe</a>`}</div>`;
      } catch (e) { if (alive()) { sound('no'); out.innerHTML = `<div class="res no"><p><b>Das versteht die Datenbank nicht.</b> ${explain(e, sql)}</p></div>`; } }
      busy = false; if (alive()) $('#run').textContent = 'Ausführen';
    }
    $('#run').onclick = exec; ed.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); exec(); } });
    $('#hint').onclick = () => { out.innerHTML = `<div class="res tip">${icon('bulb')}<p>${esc(t.h)}</p></div>`; };
    $('#sol').onclick = () => { out.innerHTML = `<div class="res tip"><div><p>Eine mögliche Lösung. Tipp sie ruhig einmal selbst ab.</p>${SB.code(t.l.replace(/ (FROM|WHERE|GROUP BY|ORDER BY|FETCH|USING|WHEN|UNION ALL)\b/g, '\n$1'))}</div></div>`; };
  }
  window.SQLLAB = { view, total };
})();

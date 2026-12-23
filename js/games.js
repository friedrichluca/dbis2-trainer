/* Spielhalle: neun Spiele, die ihre Aufgaben selbst erzeugen */
(function () {
  'use strict';
  const { $, $$, icon, lanes, graph, table, sound, esc } = SB, E = ENGINE, { shuffle, pick, rnd } = E;
  const yn = b => b ? 'ja' : 'nein';

  const G = {
    konflikt: { name: 'Konflikt-Detektiv', topic: 'tx1', text: 'Tippe Konfliktpaare an und schau dem Graphen beim Wachsen zu.', rounds: 4, col: '#E4573D' },
    klassen: { name: 'Klassen-Check', topic: 'tx2', text: 'CSR, RC, ACA, ST oder 2PL? Sortiere Schedules ein.', rounds: 4, col: '#E4573D' },
    sperren: { name: 'Lock-Manager', topic: 'tx3', text: 'Du vergibst die Sperren. Wer darf, wer wartet?', rounds: 2, col: '#E4573D' },
    isolation: { name: 'Foto oder Live-Bild', topic: 'tx4', text: 'Sag voraus, was Oracle liest.', rounds: 3, col: '#E4573D' },
    crash: { name: 'Stromausfall', topic: 'tx5', text: 'Redo, Undo oder nichts? Rette die Datenbank.', rounds: 4, col: '#E4573D' },
    cube: { name: 'Würfelhaus', topic: 'an2', text: 'Zeilen zählen und die richtigen Zellen finden.', rounds: 6, col: '#2F7DD1' },
    baukasten: { name: 'Abfrage-Baukasten', topic: 'an3', text: 'Setz SQL, PL/SQL und Cypher aus Teilen zusammen.', rounds: 5, col: '#F2B632' },
    cap: { name: 'Leitung gekappt', topic: 'no1', text: 'Konsistenz oder Verfügbarkeit? Entscheide schnell.', rounds: 8, col: '#8A4FC4' },
    blitz: { name: 'Blitzrunde', topic: null, text: '60 Sekunden, so viele Fragen wie möglich.', rounds: 0, col: '#12323F' }
  };

  /* Rahmen: play(el, api) baut eine Runde, api.done(ok, html) beendet sie */
  function start(id) {
    const g = G[id]; if (!g) return SB.go('#spiele'); if (id === 'blitz') return blitz();
    let r = 0, good = 0, keys = () => {}, nextFn = null; const res = [], used = [];
    SB.stage(`<div class="top"><button class="iconbtn" id="quit" aria-label="Schließen">${icon('x')}</button><h1 class="gname">${g.name}</h1><ol class="dots" aria-label="Runden">${Array.from({ length: g.rounds }, () => '<li></li>').join('')}</ol></div><div class="card game" id="card"></div><div class="foot" id="foot"></div>`, { color: g.col, back: '#spiele', cls: 'play', key: e => { if (e.key === 'Enter' && nextFn && e.target.tagName !== 'BUTTON') { e.preventDefault(); nextFn(); } else keys(e); } });
    $('#quit').onclick = SB.leave;
    function round() {
      nextFn = null; keys = () => {}; $('#stage').scrollTop = 0; $$('.dots li').forEach((d, i) => d.className = i === r ? 'now' : res[i] === undefined ? '' : res[i] ? 'ok' : 'no');
      if (r >= g.rounds) return end(); const el = $('#card'); el.innerHTML = ''; el.classList.remove('locked'); $('#foot').className = 'foot'; $('#foot').innerHTML = ''; let over = false;
      PLAY[id](el, { r, used, keys: f => { keys = f; }, done(ok, html) {
        if (over) return; over = true; res[r] = ok; if (ok) good++; sound(ok ? 'ok' : 'no'); el.classList.add('locked'); $$('.dots li')[r].className = ok ? 'ok' : 'no';
        const f = $('#foot'); f.className = 'foot ' + (ok ? 'yes' : 'no'); f.innerHTML = `<div class="fb"><b>${ok ? 'Richtig.' : 'Noch nicht ganz.'}</b><div class="why">${html}</div></div><button class="btn" id="nx">${r + 1 < g.rounds ? 'Nächste Runde' : 'Auswertung'}</button>`; nextFn = () => { r++; round(); }; $('#nx').onclick = nextFn; if (!SB.calm()) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } });
    }
    function end() {
      const st = SB.S.games[id] = SB.S.games[id] || { n: 0, best: 0 }; st.n++; st.best = Math.max(st.best, good / g.rounds); if (good === g.rounds) st.perfect = true;
      SB.finish({ title: good === g.rounds ? 'Fehlerfrei' : good >= g.rounds / 2 ? 'Gute Runde' : 'Dranbleiben', ok: good > 0, text: `${good} von ${g.rounds} richtig.`, xp: 4 + good * 5, coins: 2 + good * 2, color: g.col, pic: g.topic ? ISLAND.single(g.topic, Math.max(1, SB.level(g.topic))) : '', btns: [['Noch mal', '#spiel-' + id], ['Zur Spielhalle', '#spiele'], ...(good < g.rounds / 2 && g.topic ? [['Thema auffrischen', '#thema-' + g.topic]] : [])] });
    }
    round();
  }

  const PLAY = {
    konflikt(el, api) {
      const n = api.r < 1 ? 2 : 3, wantCycle = Math.random() < .5;
      const s = E.genWhere({ n, ops: n === 2 ? 3 : 2, objs: ['A', 'B', 'C'], commits: false }, s => { const c = E.conflicts(s).length; return c >= 2 && c <= 5 && E.isCSR(s) !== wantCycle; });
      const all = E.conflicts(s), found = []; let sel = -1, slips = 0, msg = 'Tippe zwei Aktionen an, die in Konflikt stehen.', phase = 0; const ts = E.txs(s);
      const es = () => { const m = new Map(); found.forEach(([i, j]) => m.set(s[i].t + '>' + s[j].t, [s[i].t, s[j].t])); return [...m.values()]; };
      const list = () => found.map(([i, j]) => `<li>${E.short(s[i])} vor ${E.short(s[j])}: T${s[i].t} → T${s[j].t}</li>`).join('');
      const draw = () => {
        el.innerHTML = `<h2>${phase ? 'Ist S konfliktserialisierbar?' : 'Finde alle Konflikte'}</h2>${lanes(s, { tap: !phase, cls: i => (i === sel ? 'sel ' : '') + (found.some(f => f.includes(i)) ? 'hit' : '') })}<p class="msg" role="status">${msg}</p><div class="duo"><div>${graph(es(), ts)}</div><ul class="found">${list()}</ul></div>${phase ? '<div class="opts tf"><button class="opt" data-a="1">ja, azyklisch</button><button class="opt" data-a="0">nein, Zyklus</button></div>' : '<button class="btn ghost" id="all">Das sind alle</button>'}`;
        $$('.act[data-i]', el).forEach(b => b.onclick = () => tap(+b.dataset.i));
        if (phase) $$('[data-a]', el).forEach(b => b.onclick = () => { const csr = E.isCSR(s), ok = (b.dataset.a === '1') === csr; b.classList.add(ok ? 'good' : 'bad'); api.done(ok && slips < 2 && complete, `${!complete ? 'Beim Suchen fehlten noch Konflikte. ' : slips >= 2 ? 'Beim Antippen waren ein paar falsche Paare dabei. ' : ''}${csr ? `K(S) ist azyklisch. Nach dem Fundamentalsatz ist S konfliktserialisierbar, zum Beispiel äquivalent zu ${E.serialOrders(s)[0].map(t => 'T' + t).join(', ')}.` : 'K(S) enthält einen Zyklus. Nach dem Fundamentalsatz ist S nicht konfliktserialisierbar.'}`); });
        else $('#all', el).onclick = () => { complete = found.length === all.length; if (!complete) { const miss = all.filter(([i, j]) => !found.some(f => f[0] === i && f[1] === j)); msg = `Es ${miss.length === 1 ? 'fehlte noch 1 Paar' : `fehlten noch ${miss.length} Paare`}: ${miss.map(([i, j]) => E.short(s[i]) + ' und ' + E.short(s[j])).join('; ')}. Ich habe sie ergänzt.`; found.push(...miss); sound('no'); } else { msg = 'Alle gefunden. Folge jetzt den Pfeilen im Graphen.'; sound('ok'); } phase = 1; draw(); };
      }; let complete = false;
      const tap = i => {
        if (phase) return; if (sel < 0) { sel = i; msg = `${E.short(s[i])} gewählt. Welche Aktion steht damit in Konflikt?`; sound('tap'); return draw(); } if (sel === i) { sel = -1; msg = 'Auswahl aufgehoben.'; return draw(); }
        const [a, b] = [Math.min(sel, i), Math.max(sel, i)], x = s[a], y = s[b]; sel = -1;
        if (found.some(f => f[0] === a && f[1] === b)) msg = 'Dieses Paar hast du schon.';
        else if (E.inConflict(x, y)) { found.push([a, b]); msg = `Ja. T${x.t} war zuerst dran, also T${x.t} → T${y.t}.`; sound('ok'); }
        else { slips++; sound('no'); msg = 'Kein Konflikt: ' + (x.t === y.t ? 'Beide gehören zur gleichen Transaktion.' : x.o !== y.o ? 'Sie benutzen verschiedene Objekte.' : 'Beide lesen nur.'); } draw();
      }; draw();
    },
    klassen(el, api) {
      const K = [['csr', 'konfliktserialisierbar'], ['rc', 'RC, rücksetzbar'], ['aca', 'ACA, ohne kaskadierende Abbrüche'], ['st', 'ST, strikt']], P = [['pl', 'durch 2PL erzeugbar'], ['spl', 'durch striktes 2PL erzeugbar']];
      const use = api.r < 2 ? K.slice(1) : api.r === 2 ? [K[0], ...P] : [K[0], K[1], K[2], K[3]];
      const val = s => { const r = E.recovery(s); return { csr: E.isCSR(s), rc: r.rc, aca: r.aca, st: r.st, pl: E.is2PL(s), spl: E.isStrict2PL(s), r }; };
      const want = api.r < 2 ? pick(['', 'rc', 'rc aca', 'rc aca st']) : api.r === 2 ? pick(['', 'csr', 'csr pl', 'csr pl spl']) : null;
      const s = E.genWhere({ n: api.r === 3 ? 3 : 2, ops: 2, objs: ['A', 'B'], commits: true }, s => { const v = val(s); return E.conflicts(s).length >= 1 && E.conflicts(s).length <= 5 && (want === null || use.every(u => v[u[0]] === want.split(' ').includes(u[0]))) && (api.r === 2 || v.r.rf.length > 0 || Math.random() < .1); }), v = val(s), a = {};
      const why = () => { const o = [], L = v.r, w = x => `T${x.reader} liest ${x.o} von T${x.writer}`;
        if (use.some(u => u[0] === 'csr')) o.push(v.csr ? 'CSR: K(S) ist azyklisch.' : 'CSR: K(S) hat einen Zyklus.');
        if (use.some(u => u[0] === 'rc')) { o.push(!v.rc ? `RC: ${w(L.rcBad)}, aber c${L.rcBad.reader} kommt vor c${L.rcBad.writer}.` : L.rf.length ? `RC: ${w(L.rf[0])}, und der Schreiber committet vor dem Leser.` : 'RC: Niemand liest von einer anderen Transaktion.'); if (v.rc) o.push(!v.aca ? `ACA: ${w(L.acaBad)}, aber c${L.acaBad.writer} kommt erst nach dem Lesen.` : 'ACA: Gelesen wird nur, was schon committet ist.'); if (v.aca) o.push(!v.st ? `ST: ${E.short(s[L.stBad.o])} überschreibt ${E.short(s[L.stBad.w])} vor c${s[L.stBad.w].t}.` : 'ST: Auch überschrieben wird nur Bestätigtes.'); else o.push(v.rc ? 'Nicht ACA, also auch nicht ST.' : 'Nicht RC, also auch nicht ACA und nicht ST.'); }
        if (use.some(u => u[0] === 'pl')) { o.push(v.pl ? '2PL: Alle Sperren lassen sich holen, bevor eine Transaktion die erste freigibt.' : v.csr ? '2PL: Eine Transaktion müsste nach dem Freigeben noch einmal sperren.' : '2PL erzeugt nur konfliktserialisierbare Schedules.'); const wait = E.simLocks(s).ev.find(e => e.res === 'wait'); o.push(v.spl ? 'Striktes 2PL: Niemand muss auf ein Commit warten.' : wait ? `Striktes 2PL: ${E.short(wait.a)} müsste auf c${wait.on[0]} warten.` : 'Striktes 2PL: geht nicht.'); } return `<ul><li>${o.join('</li><li>')}</li></ul>`; };
      const draw = () => { el.innerHTML = `<h2>Was trifft auf S zu?</h2>${lanes(s)}<div class="togs">${use.map(u => `<div class="tog"><span>${u[1]}</span><span class="seg">${[1, 0].map(x => `<button data-u="${u[0]}" data-x="${x}" aria-pressed="${a[u[0]] === !!x}">${yn(x)}</button>`).join('')}</span></div>`).join('')}</div><button class="btn" id="ck" ${use.every(u => a[u[0]] !== undefined) ? '' : 'disabled'}>Prüfen</button>`;
        $$('[data-u]', el).forEach(b => b.onclick = () => { a[b.dataset.u] = b.dataset.x === '1'; sound('tap'); draw(); });
        $('#ck', el).onclick = () => { $$('.tog', el).forEach((t, i) => t.classList.add(a[use[i][0]] === v[use[i][0]] ? 'good' : 'bad')); api.done(use.every(u => a[u[0]] === v[u[0]]), why()); }; }; draw();
    },
    sperren(el, api) {
      const wantDead = api.r === 1 && Math.random() < .6;
      const s = E.genWhere({ n: 2, ops: 2, objs: ['A', 'B'], commits: true }, s => { const m = E.simLocks(s); return m.ev.some(e => e.res === 'wait') && !!m.deadlock === wantDead && m.ev.length <= 9; }), sim = E.simLocks(s);
      let k = 0, bad = 0, locks = {}, msg = 'Striktes 2PL: Sperren bleiben bis zum Commit.'; const st = {};
      const A = [['S', 'bekommt Lesesperre (S)'], ['X', 'bekommt Schreibsperre (X)'], ['has', 'hat die Sperre schon'], ['wait', 'muss warten']];
      const lockT = () => table([['Objekt', 'T1', 'T2'], ...['A', 'B'].map(o => [o, (locks[o] || {})[1] || '–', (locks[o] || {})[2] || '–'])], 'locks');
      const auto = () => { while (k < sim.ev.length && (sim.ev[k].res === 'commit' || sim.ev[k].res === 'hang')) { const e = sim.ev[k]; if (e.res === 'commit') { st[e.i] = 'done'; msg += ` <b>c${e.a.t}</b>: T${e.a.t} gibt alles frei.`; } else { st[e.i] = 'hang'; msg += ` ${E.short(e.a)} muss auch warten, T${e.a.t} steht ja schon.`; } locks = e.locks; k++; } };
      const draw = () => {
        auto(); const e = sim.ev[k];
        el.innerHTML = `<h2>${e ? `Was passiert bei ${E.short(e.a)}${e.woken ? ', jetzt wo die Sperre frei ist' : ''}?` : 'Endet das in einem Deadlock?'}</h2>${lanes(s, { cls: i => (e && e.i === i ? 'sel ' : '') + (st[i] || '') })}<p class="msg" role="status">${msg}</p>${lockT()}<div class="opts">${(e ? A : [['1', 'ja, sie warten im Kreis'], ['0', 'nein, alle werden fertig']]).map(o => `<button class="opt" data-a="${o[0]}">${o[1]}</button>`).join('')}</div>`;
        $$('.opt', el).forEach(b => b.onclick = () => {
          if (!e) { const d = !!sim.deadlock, ok = (b.dataset.a === '1') === d; b.classList.add(ok ? 'good' : 'bad'); return api.done(ok && bad <= 1, `${d ? 'T1 wartet auf T2 und T2 auf T1. Der Wait-For-Graph hat einen Zyklus, eine Transaktion muss abgebrochen werden.' : 'Der Wait-For-Graph hat keinen Zyklus. Wer wartet, kommt nach dem Commit des anderen dran.'}${bad ? ` ${bad}-mal lagst du unterwegs daneben.` : ''}`); }
          const ok = b.dataset.a === e.res; if (!ok) bad++; sound(ok ? 'ok' : 'no');
          const why = { S: `Lesen braucht S. Niemand hält X auf ${e.a.o}.`, X: e.up ? `T${e.a.t} hatte schon S und wandelt sie in X um.` : `Schreiben braucht X. Niemand sonst hält ${e.a.o}.`, has: `T${e.a.t} hält auf ${e.a.o} schon eine Sperre, die reicht.`, wait: `T${(e.on || [])[0]} hält ${e.a.o}, das verträgt sich nicht mit ${e.mode}.` }[e.res];
          msg = `<b>${ok ? 'Ja.' : 'Nein, ' + A.find(x => x[0] === e.res)[1] + '.'}</b> ${why}`; locks = e.locks; st[e.i] = e.res === 'wait' ? 'hang' : 'done'; k++; draw();
        });
      }; draw();
    },
    isolation(el, api) {
      let q = E.genIso(), i = 0; while (!q.steps.some(x => x.ask)) q = E.genIso(); let bad = 0, msg = '', cur = {}; const seen = [];
      const cand = x => { const c = new Set([x.ans]); [q.start, q.start + q.d, q.start + q.own, q.start + q.d + q.own].forEach(n => c.add(n)); return x.ask === 'update' ? [...new Set([q.start + q.own, q.start + q.d + q.own, 'ORA-08177', 'wartet auf T2'])].concat([x.ans].filter(a => ![q.start + q.own, q.start + q.d + q.own, 'ORA-08177', 'wartet auf T2'].includes(a))) : [...new Set([x.ans, q.start, q.start + q.d, q.start + q.own])]; };
      const draw = () => {
        while (q.steps[i] && !q.steps[i].ask) { seen.push([q.steps[i], '']); i++; } cur = q.steps[i];
        el.innerHTML = `<h2>${cur ? (cur.ask === 'update' ? 'Was kommt beim UPDATE von T1 heraus?' : 'Was liest T1?') : 'Geschafft'}</h2><p class="lead">Oracle, T1 läuft mit <b>${q.level}</b>. Zu Beginn: stand = ${q.start}</p><div class="tw"><table class="tbl time"><thead><tr><th>T1</th><th>T2</th></tr></thead><tbody>${[...seen, ...(cur ? [[cur, '?']] : [])].map(([x, r]) => `<tr class="${r === '?' ? 'now' : ''}"><td>${x.t === 1 ? esc(x.txt) + (r !== '' ? ` <b class="val">${r}</b>` : '') : ''}</td><td>${x.t === 2 ? esc(x.txt) : ''}</td></tr>`).join('')}</tbody></table></div><p class="msg" role="status">${msg}</p>${cur ? `<div class="opts nums">${cand(cur).sort((a, b) => (typeof a === 'string') - (typeof b === 'string') || a - b).map(a => `<button class="opt" data-a="${a}">${a}</button>`).join('')}</div>` : ''}`;
        if (!cur) return api.done(!bad, q.level === 'SERIALIZABLE' ? 'SERIALIZABLE ist wie ein Foto: T1 sieht immer den Stand vom Beginn seiner Transaktion. Hat T2 die Zeile seitdem geändert und committet, scheitert das UPDATE mit ORA-08177.' : 'READ COMMITTED ist wie ein Live-Bild: Jede Anweisung sieht, was vor ihrem Beginn committet war.');
        $$('.opt', el).forEach(b => b.onclick = () => { const ok = b.dataset.a === String(cur.ans); if (!ok) bad++; sound(ok ? 'ok' : 'no'); msg = `<b>${ok ? 'Ja.' : 'Nein, ' + cur.ans + '.'}</b>`; seen.push([cur, cur.ans]); i++; draw(); });
      }; draw();
    },
    crash(el, api) {
      const q = E.genCrash(), a = {}, need = t => E.recoverNeed(t.committed, q.steal, q.force), N = ['redo', 'undo', 'nichts'];
      const draw = () => { el.innerHTML = `<h2>Was muss die Recovery tun?</h2><p class="lead">Das DBS arbeitet mit <b>${q.steal ? 'steal' : 'no steal'}</b> und <b>${q.force ? 'force' : 'no force'}</b>.</p><div class="crash"><i class="bolt" style="left:${q.crash}%"><span>Stromausfall</span></i>${q.list.map(t => `<div class="ct"><b>T${t.t}</b><span class="track"><span class="barr t${t.t}" style="left:${t.from}%;width:${t.end - t.from}%">${t.committed ? '<em>commit</em>' : ''}</span></span></div>`).join('')}</div><div class="togs">${q.list.map(t => `<div class="tog"><span>T${t.t}</span><span class="seg">${N.map(n => `<button data-t="${t.t}" data-n="${n}" aria-pressed="${a[t.t] === n}">${n === 'redo' ? 'Redo' : n === 'undo' ? 'Undo' : 'nichts'}</button>`).join('')}</span></div>`).join('')}</div><button class="btn" id="ck" ${q.list.every(t => a[t.t]) ? '' : 'disabled'}>Prüfen</button>`;
        $$('[data-t]', el).forEach(b => b.onclick = () => { a[b.dataset.t] = b.dataset.n; sound('tap'); draw(); });
        $('#ck', el).onclick = () => { $$('.tog', el).forEach((x, i) => x.classList.add(a[q.list[i].t] === need(q.list[i]) ? 'good' : 'bad')); const f = c => q.list.filter(t => t.committed === c).map(t => 'T' + t.t).join(', '); api.done(q.list.every(t => a[t.t] === need(t)), `<ul><li>${f(true) || 'Keine'} committet: ${q.force ? 'force schreibt beim Commit alles auf die Platte, also nichts zu tun.' : 'no force heißt, die Änderungen waren vielleicht nur im Speicher, also Redo.'}</li><li>${f(false) || 'Keine'} noch offen: ${q.steal ? 'steal erlaubt, dass Unfertiges schon auf der Platte steht, also Undo.' : 'no steal lässt nichts Unfertiges auf die Platte, also nichts zu tun.'}</li></ul>`); }; }; draw();
    },
    cube(el, api) {
      const mode = api.r % 3, R = ['Nord', 'Süd', 'West'].slice(0, 2 + rnd(2)), J = ['2025', '2026'], v = R.map(() => J.map(() => 10 * (1 + rnd(9))));
      if (mode === 0) {
        const D = shuffle([['Region', 2 + rnd(3)], ['Jahr', 2 + rnd(3)], ['Produkt', 2 + rnd(4)]]).slice(0, api.r ? 3 : 2), op = pick(['CUBE', 'ROLLUP']), n = D.map(d => d[1]); let ans, how;
        if (op === 'CUBE') { ans = n.reduce((a, x) => a * (x + 1), 1); how = n.map(x => `(${x}+1)`).join(' · ') + ' = ' + ans + '. Das +1 ist jeweils die Zeile „alle“.'; } else { const s = n.map((_, i) => n.slice(0, n.length - i).reduce((a, x) => a * x, 1)); ans = s.reduce((a, x) => a + x, 1); how = s.join(' + ') + ' + 1 = ' + ans + '. ROLLUP streicht von rechts eine Spalte nach der anderen.'; }
        const o = new Set([ans]); [n.reduce((a, x) => a * x, 1), n.reduce((a, x) => a + x, 0), 2 ** n.length, n.reduce((a, x) => a * (x + 1), 1), ans + 1, ans - 2, ans + 3].forEach(x => { if (o.size < 4) o.add(x); });
        el.innerHTML = `<h2>Wie viele Zeilen liefert das?</h2>${SB.code(`GROUP BY ${op} (${D.map(d => d[0].toLowerCase()).join(', ')})`)}<p class="lead">${D.map(d => `${d[0]}: ${d[1]} Werte`).join(', ')}. Jede Kombination kommt vor.</p><div class="opts nums">${shuffle([...o]).map(x => `<button class="opt" data-a="${x}">${x}</button>`).join('')}</div>`;
        $$('.opt', el).forEach(b => b.onclick = () => { const ok = +b.dataset.a === ans; b.classList.add(ok ? 'good' : 'bad'); api.done(ok, how); });
      } else {
        const row = v.map(x => x[0] + x[1]), col = J.map((_, j) => v.reduce((a, x) => a + x[j], 0)), Q = [['Umsatz je Region über alle Jahre', (r, j) => r < R.length && j === 2, 'region IS NOT NULL AND jahr IS NULL'], ['Umsatz je Jahr über alle Regionen', (r, j) => r === R.length && j < 2, 'region IS NULL AND jahr IS NOT NULL'], ['Gesamtumsatz', (r, j) => r === R.length && j === 2, 'region IS NULL AND jahr IS NULL'], ['Umsatz je Region und Jahr, ohne Summen', (r, j) => r < R.length && j < 2, 'region IS NOT NULL AND jahr IS NOT NULL']], q = pick(Q), sel = new Set();
        const cell = (r, j) => r < R.length ? (j < 2 ? v[r][j] : row[r]) : j < 2 ? col[j] : row.reduce((a, x) => a + x, 0);
        const grid = hot => `<div class="tw"><table class="tbl xt"><thead><tr><th></th>${J.map(j => `<th>${j}</th>`).join('')}<th>alle</th></tr></thead><tbody>${[...R, 'alle'].map((r, i) => `<tr><th>${r}</th>${[0, 1, 2].map(j => `<td>${mode === 1 ? `<button data-c="${i},${j}" aria-pressed="${sel.has(i + ',' + j)}">${cell(i, j)}</button>` : `<span class="${hot(i, j) ? 'hot' : ''}">${cell(i, j)}</span>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        if (mode === 1) { const draw = () => { el.innerHTML = `<h2>Tippe an: ${q[0]}</h2>${grid(() => false)}<button class="btn" id="ck" ${sel.size ? '' : 'disabled'}>Prüfen</button>`; $$('[data-c]', el).forEach(b => b.onclick = () => { const c = b.dataset.c; sel.has(c) ? sel.delete(c) : sel.add(c); sound('tap'); draw(); }); $('#ck', el).onclick = () => { let ok = true; for (let r = 0; r <= R.length; r++) for (let j = 0; j < 3; j++) { const w = q[1](r, j), h = sel.has(r + ',' + j); if (w !== h) ok = false; const b = $(`[data-c="${r},${j}"]`, el); if (w) b.classList.add('good'); else if (h) b.classList.add('bad'); } api.done(ok, `Im Cube holst du das mit <code>WHERE ${q[2]}</code>.`); }; }; draw(); }
        else { el.innerHTML = `<h2>Welche Bedingung holt die markierten Zellen?</h2>${grid(q[1])}<div class="opts">${shuffle(Q).map(x => `<button class="opt mono" data-a="${x === q ? 1 : 0}">WHERE ${x[2]}</button>`).join('')}</div>`; $$('.opt', el).forEach(b => b.onclick = () => { const ok = b.dataset.a === '1'; b.classList.add(ok ? 'good' : 'bad'); api.done(ok, `Markiert ist: ${q[0]}. Wo „alle“ steht, ist die Spalte NULL.`); }); }
      }
    },
    baukasten(el, api) {
      const f = BUILD.filter(b => !api.used.includes(b.id)), b = pick(f); api.used.push(b.id); const pool = shuffle([...b.a, ...b.x]), sel = [];
      const draw = v => { el.innerHTML = `<h2>${b.q}</h2><div class="build" aria-label="Deine Abfrage">${sel.map((i, k) => `<button class="tok mono ${v ? (pool[i] === b.a[k] ? 'good' : 'bad') : ''}" data-r="${k}">${esc(pool[i])}</button>`).join('') || '<span>Tippe die Teile in der richtigen Reihenfolge an.</span>'}</div><div class="pool">${pool.map((p, i) => `<button class="tok mono" data-i="${i}" ${sel.includes(i) ? 'disabled' : ''}>${esc(p)}</button>`).join('')}</div><button class="btn" id="ck" ${sel.length ? '' : 'disabled'}>Prüfen</button>`; if (v) return;
        $$('.pool .tok', el).forEach(x => x.onclick = () => { sel.push(+x.dataset.i); sound('tap'); draw(); }); $$('.build .tok', el).forEach(x => x.onclick = () => { sel.splice(+x.dataset.r, 1); draw(); });
        $('#ck', el).onclick = () => { const ok = sel.length === b.a.length && sel.every((i, k) => pool[i] === b.a[k]); draw(true); api.done(ok, (ok ? 'Zwei Teile waren nur zur Ablenkung da.'.replace('Zwei Teile waren', b.x.length === 1 ? 'Ein Teil war' : 'Zwei Teile waren') : 'So geht es:') + SB.code(b.a.join('\n'))); }; }; draw();
    },
    cap(el, api) {
      const f = CAPS.filter(c => !api.used.includes(c[0])), c = pick(f); api.used.push(c[0]);
      el.innerHTML = `<h2>Die Leitung zwischen den Rechenzentren ist weg.</h2><svg class="cable" viewBox="0 0 320 90" aria-hidden="true"><g fill="#CDB4E6" stroke="#12323F" stroke-width="2.500"><path d="M14 22v46c0 7 14 12 32 12s32-5 32-12V22"/><ellipse cx="46" cy="22" rx="32" ry="11"/><path d="M242 22v46c0 7 14 12 32 12s32-5 32-12V22"/><ellipse cx="274" cy="22" rx="32" ry="11"/></g><path d="M78 50h52l8-8M242 50h-52l-8 9" fill="none" stroke="#12323F" stroke-width="4" stroke-linecap="round"/><path d="M165 24l-12 24h13l-9 22 24-30h-14l9-16z" fill="#F2B632" stroke="#12323F" stroke-width="2"/></svg><p class="lead">Es geht um: <b>${c[0]}</b></p><div class="opts"><button class="opt" data-a="C">Konsistenz: lieber ablehnen als falsch</button><button class="opt" data-a="A">Verfügbarkeit: lieber antworten, auch ungenau</button></div>`;
      const press = b => { const ok = b.dataset.a === c[1]; b.classList.add(ok ? 'good' : 'bad'); api.done(ok, `<b>${c[1] === 'C' ? 'CP' : 'AP'}.</b> ${c[2]}`); }; $$('.opt', el).forEach(b => b.onclick = () => press(b)); api.keys(e => { const b = $$('.opt', el)[+e.key - 1]; if (b) press(b); });
    }
  };

  function blitz() {
    const all = Object.values(SB.STEPS).filter(s => s.k === 'tf' || (s.k === 'mc' && !(s.v && s.v.c && s.v.c.length > 160))), known = all.filter(s => SB.level(s.topic) > 0), pool = shuffle(known.length > 14 ? known : all); let left = 60, pts = 0, n = 0, timer, keys = () => {}, live = true;
    SB.stage(`<div class="top"><button class="iconbtn" id="quit" aria-label="Schließen">${icon('x')}</button><div class="fuse"><i></i></div><b id="sec">60</b><b class="score" id="pts">0</b></div><div class="card" id="card"></div><div class="foot" id="foot"></div>`, { color: '#F2B632', back: '#spiele', cls: 'play blitz', key: e => keys(e) });
    const stop = () => { live = false; clearInterval(timer); }; $('#quit').onclick = () => { stop(); SB.leave(); }; window.addEventListener('hashchange', stop, { once: true });
    const show = () => { if (!live) return; const s = pool[n++ % pool.length], el = $('#card'); el.classList.remove('locked'); $('#stage').scrollTop = 0; keys = PLAYER.render(el, s, ok => { if (!live) return; SB.card(s.id, ok); if (ok) pts++; sound(ok ? 'ok' : 'no'); $('#pts').textContent = pts; setTimeout(show, ok ? 320 : 1150); }); };
    timer = setInterval(() => { left--; $('#sec').textContent = left; $('.fuse').style.setProperty('--p', left / 60); if (left <= 0) { stop(); const g = SB.S.games.blitz = SB.S.games.blitz || { n: 0, best: 0 }, rec = pts > g.best; g.n++; g.best = Math.max(g.best, pts); SB.finish({ title: `${pts} Punkte`, ok: rec && pts > 0, text: rec ? 'Neuer Rekord.' : `Dein Rekord steht bei ${g.best}.`, xp: 4 + pts * 2, coins: 2 + Math.floor(pts / 2), color: '#F2B632', btns: [['Noch mal', '#spiel-blitz'], ['Zur Spielhalle', '#spiele']] }); } }, 1000);
    show();
  }
  window.GAMES = { G, start, PLAY };
})();

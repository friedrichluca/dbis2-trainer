/* Lektionsplayer: eine Idee, eine kleine Aufgabe, weiter. Falsches kommt am Ende noch mal. */
(function () {
  'use strict';
  const { $, $$, icon, visual, esc, sound } = SB, { shuffle } = ENGINE;
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  /* Baut eine Aufgabe in el. done(ok, Lösungstext) wird genau einmal gerufen. */
  function render(el, s, done) {
    let over = false; const end = (ok, sol) => { if (over) return; over = true; el.classList.add('locked'); done(ok, sol); };
    const pic = visual(s.v); let keys = () => {};
    if (s.k === 'mc' || s.k === 'tf') {
      const opt = s.k === 'tf' ? [['stimmt', s.sol === true], ['stimmt nicht', s.sol === false]] : shuffle(s.a.map((x, i) => [x, i === 0]));
      el.innerHTML = `<h2>${s.q}</h2>${pic}<div class="opts ${s.k}">${opt.map((o, i) => `<button class="opt" data-i="${i}">${o[0]}</button>`).join('')}</div>`;
      const press = i => { if (over || !opt[i]) return; const b = $$('.opt', el); b[i].classList.add(opt[i][1] ? 'good' : 'bad'); b[opt.findIndex(o => o[1])].classList.add('good'); end(opt[i][1], opt.find(o => o[1])[0]); };
      $$('.opt', el).forEach(b => b.onclick = () => press(+b.dataset.i)); keys = e => { if (/^[1-9]$/.test(e.key)) press(+e.key - 1); };
    } else if (s.k === 'gap') {
      const pool = shuffle([...s.sol, ...(s.extra || [])]), fill = Array(s.sol.length).fill(-1);
      const draw = () => {
        let n = 0; const parts = esc(s.code).split('___').map((x, i, a) => i < a.length - 1 ? x + `<button class="slot ${fill[i] < 0 ? '' : 'full'} ${over ? (pool[fill[i]] === s.sol[i] ? 'good' : 'bad') : ''}" data-s="${n++}" aria-label="Lücke ${i + 1}">${fill[i] < 0 ? '&nbsp;' : esc(pool[fill[i]])}</button>` : x).join('');
        el.innerHTML = `<h2>${s.q}</h2>${pic}<pre class="code gaps">${parts}</pre><div class="pool">${pool.map((p, i) => `<button class="tok" data-i="${i}" ${fill.includes(i) ? 'disabled' : ''}>${esc(p)}</button>`).join('')}</div><button class="btn check" ${fill.includes(-1) ? 'disabled' : ''}>Prüfen</button>`;
        if (over) return;
        $$('.tok', el).forEach(b => b.onclick = () => { const k = fill.indexOf(-1); if (k < 0) return; fill[k] = +b.dataset.i; sound('tap'); draw(); });
        $$('.slot', el).forEach(b => b.onclick = () => { fill[+b.dataset.s] = -1; draw(); });
        $('.check', el).onclick = () => { const ok = same(fill.map(i => pool[i]), s.sol); over = true; draw(); over = false; end(ok, s.sol.map(esc).join(', ')); };
      }; draw(); keys = e => { if (e.key === 'Enter' && !over && !fill.includes(-1)) $('.check', el).click(); };
    } else if (s.k === 'order') {
      let mix = shuffle(s.items); while (s.items.length > 1 && same(mix, s.items)) mix = shuffle(s.items); const sel = [];
      const draw = () => {
        el.innerHTML = `<h2>${s.q}</h2>${pic}<ol class="line">${s.items.map((_, i) => `<li>${sel[i] === undefined ? '' : `<button class="tok ${over ? (sel[i] === s.items[i] ? 'good' : 'bad') : ''}" data-r="${i}">${sel[i]}</button>`}</li>`).join('')}</ol><div class="pool">${mix.map((m, i) => `<button class="tok" data-i="${i}" ${sel.includes(m) ? 'disabled' : ''}>${m}</button>`).join('')}</div>`;
        if (over) return;
        $$('.pool .tok', el).forEach(b => b.onclick = () => { sel.push(mix[+b.dataset.i]); sound('tap'); if (sel.length === s.items.length) { const ok = same(sel, s.items); over = true; draw(); over = false; end(ok, s.items.join(', dann ')); } else draw(); });
        $$('.line .tok', el).forEach(b => b.onclick = () => { sel.splice(+b.dataset.r, 1); draw(); });
      }; draw();
    } else {
      const items = shuffle(s.items); let i = 0, bad = 0; const res = [];
      const draw = () => {
        el.innerHTML = `<h2>${s.q}</h2>${pic}<div class="sorter"><div class="now">${i < items.length ? items[i][0] : 'Fertig sortiert'}</div><div class="bins n${s.bins.length}">${s.bins.map((b, k) => `<div class="bin"><button class="opt" data-k="${k}">${b}</button><ul>${res.filter(r => r[1] === k).map(r => `<li class="${r[2] ? '' : 'moved'}">${r[0]}</li>`).join('')}</ul></div>`).join('')}</div></div>`;
        $$('.bin .opt', el).forEach(b => b.onclick = () => press(+b.dataset.k));
      };
      const press = k => { if (i >= items.length || !s.bins[k]) return; const ok = items[i][1] === k; if (!ok) bad++; res.push([items[i][0], items[i][1], ok]); sound(ok ? 'tap' : 'no'); i++; draw(); if (i === items.length) end(bad === 0, bad ? `${bad} ${bad === 1 ? 'Karte lag' : 'Karten lagen'} falsch, sie sind oben gestrichelt.` : ''); };
      draw(); keys = e => { if (/^[1-9]$/.test(e.key)) press(+e.key - 1); };
    }
    return keys;
  }
  const YES = ['Genau.', 'Stimmt.', 'Sitzt.', 'Richtig.', 'Sauber.'], NO = ['Noch nicht.', 'Knapp daneben.', 'Schau noch mal.'];

  /* steps: Liste. o: {title,color,back,end(res)} */
  function run(steps, o) {
    const q = steps.slice(), total = steps.filter(s => s.k !== 'idea').length, first = {}, tries = {}; let pos = 0, keys = () => {}, nextFn = null, combo = 0, good = 0;
    const shell = `<div class="top"><button class="iconbtn" id="quit" aria-label="Schließen">${icon('x')}</button><div class="sea" role="progressbar" aria-label="Fortschritt"><i></i><svg viewBox="0 0 34 40"><path d="M2 30h30l-6 9H8z" fill="var(--d)"/><path d="M16 28V2L30 26z" fill="#fff" stroke="#12323F" stroke-width="1.500"/><path d="M13 26V8L4 24z" fill="#FBE3B4" stroke="#12323F" stroke-width="1.500"/></svg></div><span class="combo" id="combo"></span></div><div class="card" id="card"></div><div class="foot" id="foot"></div>`;
    SB.stage(shell, { color: o.color, back: o.back, cls: 'play', key: e => { if ((e.key === 'Enter' || e.key === ' ') && nextFn && e.target.tagName !== 'BUTTON') { e.preventDefault(); nextFn(); } else keys(e); } });
    $('#quit').onclick = SB.leave;
    const goal = steps.length;
    const bar = () => { const p = Math.min(1, good / goal); $('.sea').style.setProperty('--p', p); $('.sea').setAttribute('aria-valuenow', Math.round(p * 100)); $('#combo').textContent = combo >= 3 ? combo + ' in Folge' : ''; };
    function show() {
      const s = q[pos]; nextFn = null; keys = () => {}; if (!s) return finish(); bar();
      const el = $('#card'), foot = $('#foot'); el.className = 'card ' + s.k; $('#stage').scrollTop = 0; foot.className = 'foot'; foot.innerHTML = '';
      if (s.k === 'idea') { el.innerHTML = `<h2 class="big">${s.h}</h2>${s.p ? `<p class="lead">${s.p}</p>` : ''}${visual(s.v)}`; foot.innerHTML = '<button class="btn" id="nx">Weiter</button>'; nextFn = () => { good++; pos++; show(); }; $('#nx').onclick = nextFn; return; }
      keys = render(el, s, (ok, sol) => {
        if (first[s.id] === undefined) { first[s.id] = ok; SB.card(s.id, ok); SB.save(); } tries[s.id] = (tries[s.id] || 0) + 1;
        sound(ok ? 'ok' : 'no'); if (ok) { combo++; good++; } else { combo = 0; if (tries[s.id] < 3) q.push(s); else good++; } bar();
        foot.className = 'foot ' + (ok ? 'yes' : 'no');
        foot.innerHTML = `<div class="fb"><b>${(ok ? YES : NO)[Math.random() * (ok ? 5 : 3) | 0]}</b>${!ok && sol ? `<span class="sol">${s.k === 'sort' ? sol : 'Richtig ist: ' + sol}</span>` : ''}<p>${s.ex || ''}</p></div><button class="btn" id="nx">Weiter</button>`;
        nextFn = () => { pos++; show(); }; $('#nx').onclick = nextFn; if (!SB.calm()) foot.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    }
    function finish() { const ok = Object.values(first).filter(Boolean).length; o.end({ ok, total }); }
    show();
  }
  const pct = r => r.total ? r.ok / r.total : 1;
  const praise = r => r.ok === r.total ? 'Alles auf Anhieb richtig.' : `${r.ok} von ${r.total} auf Anhieb richtig. Den Rest siehst du morgen wieder.`;

  function lesson(tid, i) {
    const t = SB.topic(tid), p = t && t.parts[i]; if (!p) return SB.go('#insel'); const d = SB.district(t.d);
    run(p.steps, { color: d.color, back: '#thema-' + tid, end: r => {
      const before = SB.level(tid), k = tid + '.' + i, isNew = !SB.S.parts[k]; SB.S.parts[k] = { n: ((SB.S.parts[k] || {}).n || 0) + 1, best: Math.max(pct(r), (SB.S.parts[k] || {}).best || 0) };
      const after = SB.level(tid), n = SB.next(), nx = t.parts[i + 1] && !SB.partDone(t, i + 1) ? { t, i: i + 1 } : n;
      const btns = []; if (nx) btns.push([nx.t === t ? 'Nächstes Häppchen' : 'Weiter mit ' + nx.t.house, `#lernen-${nx.t.id}-${nx.i}`]); if (after === 2 && t.games.length) btns.push(['Gleich im Spiel üben', '#spiel-' + t.games[0]]); btns.push(['Zur Insel', '#insel']);
      SB.finish({ title: after > before ? (after === 1 ? `${t.house} gegründet` : `${t.house} wächst auf Stufe ${after}`) : p.title + ' geschafft', text: praise(r), xp: (isNew ? 15 : 6) + r.ok * 2, coins: (isNew ? 8 : 3) + (r.ok === r.total ? 4 : 0), pic: ISLAND.single(tid, after), color: d.color, btns });
    } });
  }
  function review(only) {
    const ids = only ? SB.tasksOf(SB.topic(only)).map(s => s.id) : SB.due(); if (!ids.length) return SB.go('#insel');
    const list = shuffle(ids).slice(0, only ? 8 : 12).map(i => SB.STEPS[i]), t = only && SB.topic(only);
    run(list, { color: t ? SB.district(t.d).color : '#2F7DD1', back: t ? '#thema-' + only : '#insel', end: r => { const rest = SB.due().length; SB.finish({ title: 'Aufgefrischt', text: praise(r), xp: 5 + r.ok * 2, coins: 4 + (r.ok === r.total ? 4 : 0), color: '#2F7DD1', pic: t ? ISLAND.single(only, SB.level(only)) : '', btns: [...(rest && !only ? [['Noch eine Runde', '#wiederholen']] : []), [t ? 'Zum Thema' : 'Zur Insel', t ? '#thema-' + only : '#insel']] }); } });
  }
  /* „Kann ich schon“: 6 Aufgaben, höchstens ein Fehler, dann gelten alle Häppchen als erledigt */
  function skip(tid) {
    const t = SB.topic(tid), list = shuffle(SB.tasksOf(t)).slice(0, 6);
    run(list, { color: SB.district(t.d).color, back: '#thema-' + tid, end: r => { const ok = r.ok >= r.total - 1; if (ok) t.parts.forEach((_, i) => { const k = tid + '.' + i; SB.S.parts[k] = SB.S.parts[k] || { n: 1, best: 1 }; }); const n = SB.next();
      SB.finish({ ok, title: ok ? `${t.house} steht` : 'Fast', text: ok ? `${r.ok} von ${r.total}. Das Thema zählt als gelernt.` : `${r.ok} von ${r.total}. Geh die Häppchen kurz durch, dann sitzt es.`, xp: ok ? 25 : 6, coins: ok ? 12 : 2, pic: ISLAND.single(tid, SB.level(tid)), color: SB.district(t.d).color, btns: ok && n ? [['Weiter mit ' + n.t.house, `#lernen-${n.t.id}-${n.i}`], ['Zur Insel', '#insel']] : [['Zum Thema', '#thema-' + tid]] }); } });
  }
  window.PLAYER = { render, run, lesson, review, skip };
})();

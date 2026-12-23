/* Prüfungsburg: 12 Aufgaben, 80 Minuten, danach selbst bewerten */
(function () {
  'use strict';
  const { $, $$, esc, icon } = SB, MIN = 80; let tick = null;
  const ALL = EXAM.flat(), byId = id => ALL.find(x => x.id === id), mmss = s => Math.floor(s / 60) + ':' + String(Math.max(0, s % 60)).padStart(2, '0');
  const num = n => String(n).replace('.', ',');
  const task = x => `${x.sched ? `<div class="vis">${SB.lanes(ENGINE.parse(x.sched))}</div>` : ''}<p class="q">${x.q.split('\n').map(esc).join('<br>')}</p>`;
  const leftOf = r => Math.max(0, Math.round((r.end - Date.now()) / 1000));

  function home(el) {
    const S = SB.S, last = S.exams.slice(-6), r = S.run, days = SB.diff(SB.iso(), SB.EXAM_DAY);
    el.innerHTML = `<section class="wrap"><h1>Prüfungsburg</h1><p class="sub">${days > 0 ? `Noch ${days} ${days === 1 ? 'Tag' : 'Tage'} bis zum 19. Januar.` : days === 0 ? 'Heute ist der Tag. Du schaffst das.' : 'Die Prüfung ist vorbei. Üben geht trotzdem.'}</p>
      <div class="examhero"><div><h2>${r ? 'Deine Probeklausur läuft noch' : 'Probeklausur'}</h2><p>12 Aufgaben, 100 Punkte, 80 Minuten, keine Hilfsmittel. Schreib auf Papier oder tippe. Danach vergleichst du mit der Musterlösung und gibst dir selbst Punkte.</p><div class="btns"><button class="btn" id="st">${r ? 'Weitermachen' : 'Klausur starten'}</button>${r ? '<button class="btn ghost" id="dr">Verwerfen</button>' : ''}</div></div>
      <dl class="mix">${DISTRICTS.map(d => `<div style="--d:${d.color}"><dt>${d.name}</dt><dd><i style="width:${d.points * 2.6}%"></i>${d.points}</dd></div>`).join('')}</dl></div>
      ${last.length ? `<h2>Bisher</h2><ol class="past">${last.map(e => `<li><b>${num(e.pts)}</b> von 100 <small>${e.day.split('-').reverse().join('.')}</small></li>`).join('')}</ol>` : ''}
      <h2>Einzelne Aufgabe üben</h2><p class="sub">Ohne Uhr, mit Musterlösung und Punkteliste.</p>
      ${DISTRICTS.map(d => `<h3 class="dh" style="--d:${d.color}">${d.name}</h3><div class="singles">${ALL.filter(x => SB.topic(x.topic).d === d.id).map(x => `<a href="#aufgabe-${x.id}"><b>${SB.topic(x.topic).name}</b><span>${x.p} Punkte, etwa ${Math.round(x.p * .8)} min</span></a>`).join('')}</div>`).join('')}</section>`;
    $('#st').onclick = () => { if (!S.run) { const n = S.exams.length; S.run = { ids: EXAM.map((v, i) => v[n === 0 ? 0 : n === 1 ? 1 : ENGINE.rnd(2)].id), ans: {}, end: Date.now() + MIN * 6e4, pos: 0 }; SB.save(); } SB.go('#klausur'); };
    if ($('#dr')) $('#dr').onclick = e => { if (e.target.dataset.sure) { S.run = null; SB.save(); home(el); } else { e.target.dataset.sure = 1; e.target.textContent = 'Wirklich verwerfen?'; } };
  }

  function run() {
    const S = SB.S, r = S.run; if (!r) return SB.go('#pruefung'); if (r.grade) return grade(r.ids, r.ans, r); clearInterval(tick);
    SB.stage(`<div class="top"><button class="iconbtn" id="quit" aria-label="Schließen, die Uhr läuft weiter">${icon('x')}</button><ol class="nums">${r.ids.map((_, i) => `<li><button data-g="${i}" aria-label="Aufgabe ${i + 1}">${i + 1}</button></li>`).join('')}</ol><b class="clock">${icon('clock')}<span id="clk"></span></b></div><div class="card examcard" id="card"></div><div class="foot"><div class="btns"><button class="btn ghost" id="pv">Zurück</button><button class="btn" id="nx">Weiter</button></div></div>`, { color: '#F2B632', back: '#pruefung', cls: 'play' });
    $('#quit').onclick = SB.leave; const time = () => { const c = $('#clk'); if (!c) return clearInterval(tick); const l = leftOf(r); c.textContent = mmss(l); c.parentNode.classList.toggle('low', l < 600); if (!l) toGrade(); }; const toGrade = () => { clearInterval(tick); r.grade = true; SB.save(); grade(r.ids, r.ans, r); };
    const show = () => { const x = byId(r.ids[r.pos]); $('#card').innerHTML = `<h2>Aufgabe ${r.pos + 1} <small>${x.p} Punkte, etwa ${Math.round(x.p * .8)} min</small></h2>${task(x)}<textarea id="an" rows="10" aria-label="Deine Antwort" placeholder="Tippen oder auf Papier schreiben">${esc(r.ans[x.id] || '')}</textarea>`; $('#an').oninput = e => { r.ans[x.id] = e.target.value; SB.save(); mark(); }; $('#pv').disabled = !r.pos; $('#nx').textContent = r.pos === r.ids.length - 1 ? 'Abgeben' : 'Weiter'; mark(); $('#stage').scrollTop = 0; };
    const mark = () => $$('.nums button').forEach((b, i) => { b.className = (r.ans[r.ids[i]] ? 'ok ' : '') + (i === r.pos ? 'now' : ''); });
    const goTo = i => { r.pos = i; SB.save(); show(); }; $$('[data-g]').forEach(b => b.onclick = () => goTo(+b.dataset.g)); $('#pv').onclick = () => goTo(r.pos - 1);
    $('#nx').onclick = e => { if (r.pos < r.ids.length - 1) return goTo(r.pos + 1); if (e.target.dataset.sure) toGrade(); else { e.target.dataset.sure = 1; e.target.textContent = 'Wirklich abgeben?'; } };
    show(); time(); tick = setInterval(time, 1000);
  }
  /* Selbstbewertung: Checkliste je Aufgabe */
  function grade(ids, ans, r) {
    let i = 0; const got = r && r.got || {}; if (r) r.got = got;
    const pts = id => (got[id] || []).reduce((a, k) => a + byId(id).c[k][1], 0);
    const show = () => {
      const x = byId(ids[i]), set = new Set(got[x.id] || []);
      SB.stage(`<div class="top"><button class="iconbtn" id="quit" aria-label="Schließen">${icon('x')}</button><h1 class="gname">${r ? `Bewerten: Aufgabe ${i + 1} von ${ids.length}` : 'Vergleichen'}</h1><b class="score" id="pp"></b></div><div class="card examcard"><details ${r ? '' : 'open'}><summary>Aufgabe</summary>${task(x)}</details><h2>Deine Antwort</h2><div class="mine">${ans[x.id] ? esc(ans[x.id]).replace(/\n/g, '<br>') : 'Auf Papier'}</div><h2>Musterlösung</h2><div class="model">${x.m}</div><h2>Was davon hattest du?</h2><div class="checks">${x.c.map((c, k) => `<label><input type="checkbox" data-k="${k}" ${set.has(k) ? 'checked' : ''}><span>${esc(c[0])}</span><b>${num(c[1])}</b></label>`).join('')}</div></div><div class="foot"><div class="btns">${i ? '<button class="btn ghost" id="pv">Zurück</button>' : ''}<button class="btn" id="nx">${i < ids.length - 1 ? 'Nächste' : 'Ergebnis'}</button></div></div>`, { color: '#F2B632', back: '#pruefung', cls: 'play' });
      const upd = () => { got[x.id] = $$('[data-k]').filter(c => c.checked).map(c => +c.dataset.k); $('#pp').textContent = num(pts(x.id)) + ' / ' + x.p; if (r) SB.save(); }; $$('[data-k]').forEach(c => c.onchange = upd); upd();
      $('#quit').onclick = SB.leave; if ($('#pv')) $('#pv').onclick = () => { i--; show(); }; $('#nx').onclick = () => { if (i < ids.length - 1) { i++; show(); } else end(); };
    };
    const end = () => {
      const sum = ids.reduce((a, id) => a + pts(id), 0), max = ids.reduce((a, id) => a + byId(id).p, 0);
      if (!r) { const x = byId(ids[0]); return SB.finish({ title: `${num(sum)} von ${max} Punkten`, text: sum === max ? 'Volle Punktzahl.' : 'Merk dir, was gefehlt hat: ' + x.c.filter((_, k) => !(got[x.id] || []).includes(k)).map(c => esc(c[0])).join('; ') + '.', xp: 6 + Math.round(sum * 2), coins: 3 + Math.round(sum / 2), color: SB.district(SB.topic(x.topic).d).color, pic: ISLAND.single(x.topic, Math.max(1, SB.level(x.topic))), btns: [['Zur Prüfungsburg', '#pruefung'], ['Thema auffrischen', '#thema-' + x.topic]] }); }
      const by = DISTRICTS.map(d => { const l = ids.filter(id => SB.topic(byId(id).topic).d === d.id), m = l.reduce((a, id) => a + byId(id).p, 0), g = l.reduce((a, id) => a + pts(id), 0); return { d, m, g }; }), weak = ids.slice().sort((a, b) => pts(a) / byId(a).p - pts(b) / byId(b).p)[0];
      SB.S.exams.push({ day: SB.iso(), pts: sum, by: Object.fromEntries(by.map(b => [b.d.id, b.g])) }); SB.S.run = null; SB.save();
      SB.finish({ title: `${num(sum)} von 100 Punkten`, ok: sum >= 50, text: by.map(b => `${b.d.name}: ${num(b.g)} von ${b.m}`).join('<br>'), xp: 60 + Math.round(sum), coins: 40, color: '#F2B632', btns: [[`Schwächste Aufgabe nachholen: ${SB.topic(byId(weak).topic).house}`, '#thema-' + byId(weak).topic], ['Zur Insel', '#insel']] });
    };
    show();
  }
  function single(id) {
    const x = byId(id); if (!x) return SB.go('#pruefung'); const ans = {};
    SB.stage(`<div class="top"><button class="iconbtn" id="quit" aria-label="Schließen">${icon('x')}</button><h1 class="gname">${SB.topic(x.topic).name}</h1><b class="score">${x.p} P</b></div><div class="card examcard">${task(x)}<textarea id="an" rows="10" aria-label="Deine Antwort" placeholder="Tippen oder auf Papier schreiben"></textarea></div><div class="foot"><button class="btn" id="nx">Mit Musterlösung vergleichen</button></div>`, { color: SB.district(SB.topic(x.topic).d).color, back: '#pruefung', cls: 'play' });
    $('#quit').onclick = SB.leave; $('#an').oninput = e => { ans[id] = e.target.value; }; $('#nx').onclick = () => grade([id], ans, null);
  }
  window.EXAMUI = { home, run, single };
})();

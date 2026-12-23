/* Spielstand, Darstellungshelfer, Ton, Konfetti */
(function () {
  'use strict';
  const KEY = 'seebase.v1', DAY = 864e5;
  const EXAM_DAY = '2027-01-19';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
  const diff = (a, b) => { const p = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / DAY); };

  const fresh = () => ({ v: 1, xp: 0, coins: 0, days: {}, parts: {}, cards: {}, games: {}, sql: {}, exams: [], run: null, own: [], ach: {}, sound: true, goal: 3 });
  let S = fresh();
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1) S = Object.assign(fresh(), x); } catch (e) { /* Speicher gesperrt: es geht trotzdem, nur ohne Merken */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } };

  const topic = id => window.TOPICS.find(t => t.id === id);
  const district = id => window.DISTRICTS.find(d => d.id === id);
  const STEPS = {}; window.TOPICS.forEach(t => t.parts.forEach(p => p.steps.forEach(s => { STEPS[s.id] = s; })));
  const tasksOf = t => t.parts.flatMap(p => p.steps.filter(s => s.k !== 'idea'));
  const partDone = (t, i) => !!S.parts[t.id + '.' + i];
  const doneCount = t => t.parts.filter((_, i) => partDone(t, i)).length;
  function strength(t) { const a = tasksOf(t); return a.reduce((n, s) => n + Math.min(3, (S.cards[s.id] || {}).b || 0), 0) / (a.length * 2); }
  function level(id) { const t = topic(id), n = doneCount(t); if (!n) return 0; if (n < t.parts.length) return 1; return strength(t) >= 1 ? 3 : 2; }
  function next() { for (const t of window.TOPICS) for (let i = 0; i < t.parts.length; i++) if (!partDone(t, i)) return { t, i }; return null; }
  const due = () => { const d = iso(); return Object.keys(S.cards).filter(id => STEPS[id] && S.cards[id].due <= d); };
  const ready = () => window.TOPICS.reduce((a, t) => a + district(t.d).points / window.TOPICS.filter(x => x.d === t.d).length * [0, .35, .7, 1][level(t.id)], 0) / 100;

  /* Wiederholen: richtig = eine Box weiter, falsch = morgen noch mal */
  const GAP = [1, 1, 3, 6, 10];
  function card(id, ok) {
    const c = S.cards[id] || { b: 0, due: '' }, d = iso(), first = !S.cards[id];
    if (ok) { if (first || c.due <= d) c.b = Math.min(4, c.b + 1); } else c.b = Math.max(0, c.b - 1);
    c.due = addDays(d, ok ? GAP[c.b] : 1); S.cards[id] = c;
  }
  const RANKS = ['Landratte', 'Stegläufer', 'Schiffsjunge', 'Matrose', 'Bootsmann', 'Steuerfrau', 'Lotse', 'Kapitän', 'Hafenmeister', 'Seekönig'];
  const need = l => 40 * l * (l + 1) / 2 * 1.5;       // XP bis Level l+1
  const lvl = () => { let l = 0; while (S.xp >= need(l + 1)) l++; return { n: l + 1, rank: RANKS[Math.min(l, RANKS.length - 1)], from: need(l), to: need(l + 1) }; };
  function streak() { let n = 0, d = iso(); if (!S.days[d]) d = addDays(d, -1); while (S.days[d]) { n++; d = addDays(d, -1); } return n; }
  function earn(xp, coins, round = true) {
    const a = lvl().n, d = iso(); S.xp += xp; S.coins += coins; if (round) S.days[d] = (S.days[d] || 0) + 1; else S.days[d] = S.days[d] || 0;
    const goal = round && S.days[d] === S.goal; if (goal) S.coins += 10;
    const b = lvl(); check(); save(); return { up: b.n > a ? b : null, goal };
  }
  const ACH = [
    ['first', 'Leinen los', 'Erstes Häppchen geschafft', () => Object.keys(S.parts).length >= 1],
    ['house', 'Richtfest', 'Ein Thema komplett', () => window.TOPICS.some(t => level(t.id) >= 2)],
    ['tx', 'Leuchtfeuer', 'Alle Transaktionsthemen komplett', () => window.TOPICS.filter(t => t.d === 'tx').every(t => level(t.id) >= 2)],
    ['an', 'Würfelglück', 'Alle Analytikthemen komplett', () => window.TOPICS.filter(t => t.d === 'an').every(t => level(t.id) >= 2)],
    ['no', 'Sternengucker', 'Alle NoSQL-Themen komplett', () => window.TOPICS.filter(t => t.d === 'no').every(t => level(t.id) >= 2)],
    ['sq', 'Müllermeister', 'Grundlagen und Advanced SQL komplett', () => window.TOPICS.filter(t => t.d === 'sq').every(t => level(t.id) >= 2)],
    ['solid', 'Steinhart', 'Ein Gebäude auf Stufe 3', () => window.TOPICS.some(t => level(t.id) === 3)],
    ['s3', 'Drei Tage Wind', '3 Tage in Folge gelernt', () => streak() >= 3],
    ['s7', 'Eine Woche auf See', '7 Tage in Folge gelernt', () => streak() >= 7],
    ['det', 'Spürnase', 'Konflikt-Detektiv ohne Fehler', () => (S.games.konflikt || {}).perfect],
    ['lock', 'Schleusenwärter', 'Lock-Manager ohne Fehler', () => (S.games.sperren || {}).perfect],
    ['blitz', 'Blitzmerker', '15 Punkte in der Blitzrunde', () => ((S.games.blitz || {}).best || 0) >= 15],
    ['sql5', 'Tabellenflüsterer', '5 SQL-Aufgaben gelöst', () => Object.keys(S.sql).length >= 5],
    ['sqlall', 'Abfragemeister', 'Alle SQL-Aufgaben gelöst', () => Object.keys(S.sql).length >= window.SQL_GROUPS.reduce((a, g) => a + g.tasks.length, 0)],
    ['exam', 'Generalprobe', 'Eine Probeklausur beendet', () => S.exams.length >= 1],
    ['exam70', 'Klar zur Prüfung', '70 Punkte in einer Probeklausur', () => S.exams.some(e => e.pts >= 70)],
    ['isle', 'Inselkönig', 'Alle Gebäude stehen', () => window.TOPICS.every(t => level(t.id) >= 1)]
  ];
  let fresh2 = [];
  function check() { ACH.forEach(a => { if (!S.ach[a[0]] && a[3]()) { S.ach[a[0]] = iso(); S.coins += 15; fresh2.push(a); } }); }
  const popAch = () => { const x = fresh2; fresh2 = []; return x; };

  /* ---------- Darstellung ---------- */
  const ICON = {
    isle: '<path d="M3 17c3-5 6-7 9-7s6 2 9 7z"/><path d="M12 10V4l5 2-5 2"/><path d="M2 20.500q2.500-1.500 5 0t5 0 5 0 5 0"/>',
    play: '<rect x="2.500" y="7" width="19" height="11" rx="5.500"/><path d="M7 10.500v4M5 12.500h4"/><circle cx="15.500" cy="11.500" r=".8"/><circle cx="18" cy="13.800" r=".8"/>',
    sql: '<ellipse cx="12" cy="5.500" rx="8" ry="3"/><path d="M4 5.500v13c0 1.600 3.600 3 8 3s8-1.400 8-3v-13"/><path d="M4 12c0 1.600 3.600 3 8 3s8-1.400 8-3"/>',
    exam: '<path d="M6 3h9l4 4v14H6z"/><path d="M9.500 13.500l2 2 4-4.500"/>',
    log: '<path d="M4 5c3-1.500 6-1.500 8 0v15c-2-1.500-5-1.500-8 0zM20 5c-3-1.500-6-1.500-8 0v15c2-1.500 5-1.500 8 0z"/>',
    coin: '<circle cx="12" cy="12" r="9" fill="#F2B632" stroke="#B9821A"/><path d="M8 13q2-1.800 4 0t4 0M8 10q2-1.800 4 0t4 0" stroke="#8A5A10" stroke-width="1.800"/>',
    fire: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500.500 2 1.500 2.500 2.500 2.500C11 9 10 6 12 3z" fill="#F0624D" stroke="#B23A24"/>',
    x: '<path d="M5 5l14 14M19 5L5 19"/>', ok: '<path d="M4 12.500l5.500 5.500L20 6.500"/>', back: '<path d="M15 5l-7 7 7 7"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 3.500 10.900V15h-7v-1.100A6 6 0 0 1 12 3z"/>',
    snd: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 8.500q3 3.500 0 7"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 9.500l5 5M21.500 9.500l-5 5"/>', clock: '<circle cx="12" cy="13" r="8"/><path d="M12 8.500V13l3 2M9.500 2.500h5"/>'
  };
  const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
  const E = window.ENGINE;
  function lanes(s, o = {}) {                    // Schedule als Spuren, Zeit von links nach rechts
    const ts = [...new Set(s.map(a => a.t))].sort();
    const cell = (a, i) => { const c = o.cls ? o.cls(i) : ''; const txt = a.k === 'c' ? 'c' + a.t : a.k === 'a' ? 'a' + a.t : a.k + a.t + '(' + a.o + ')'; const st = `grid-column:${i + 2};grid-row:${ts.indexOf(a.t) + 1}`; const name = E.short(a); return o.tap && a.o ? `<button class="act t${a.t} ${a.k} ${c}" data-i="${i}" style="${st}" data-s="${a.k}${a.o || ''}" aria-label="${name}"><span>${txt}</span></button>` : `<span class="act t${a.t} ${a.k} ${c}" style="${st}" data-s="${a.k}${a.o || ''}"><span>${txt}</span></span>`; };
    return `<div class="lanes ${s.length > 6 ? 'long' : s.length < 6 ? 'brief' : ''}" role="group" aria-label="Schedule: ${s.map(E.short).join(', ')}" style="grid-template-columns:auto repeat(${s.length},minmax(var(--m,44px),${s.length < 6 ? '84px' : '1fr'}))">${ts.map((t, r) => `<b class="lane t${t}" style="grid-row:${r + 1}">T${t}</b><i class="rail" style="grid-row:${r + 1};grid-column:2/-1"></i>`).join('')}${s.map(cell).join('')}</div>`;
  }
  function graph(es, nodes) {
    const ns = nodes || [...new Set(es.flat())].sort(), pos = ns.length < 3 ? [[50, 50], [190, 50]] : ns.length === 3 ? [[45, 34], [195, 34], [120, 122]] : [[45, 34], [195, 34], [195, 126], [45, 126]];
    const at = n => pos[ns.indexOf(n)], h = ns.length < 3 ? 100 : 160, both = (a, b) => es.some(e => e[0] === b && e[1] === a);
    return `<svg class="graph" viewBox="0 0 240 ${h}" role="img" aria-label="Konfliktgraph: ${es.map(e => 'T' + e[0] + ' nach T' + e[1]).join(', ') || 'noch keine Kanten'}"><defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#12323F"/></marker></defs>${es.map(([a, b]) => { const p = at(a), q = at(b), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, k = both(a, b) ? 9 : 0, c = both(a, b) ? 16 : 0; const x1 = p[0] + ux * 23 - uy * k, y1 = p[1] + uy * 23 + ux * k, x2 = q[0] - ux * 26 - uy * k, y2 = q[1] - uy * 26 + ux * k; return `<path d="M${x1} ${y1}Q${(x1 + x2) / 2 - uy * c} ${(y1 + y2) / 2 + ux * c} ${x2} ${y2}" fill="none" stroke="#12323F" stroke-width="3" marker-end="url(#arr)"/>`; }).join('')}${ns.map(n => `<g class="gn t${n}"><circle cx="${at(n)[0]}" cy="${at(n)[1]}" r="21"/><text x="${at(n)[0]}" y="${at(n)[1] + 6}" text-anchor="middle">T${n}</text></g>`).join('')}</svg>`;
  }
  const KW = /\b(SELECT|DISTINCT|FROM|WHERE|GROUP BY|ORDER BY|HAVING|PARTITION BY|OVER|JOIN|ON|AS|AND|OR|NOT|EXISTS|IN|IS|NULL|UNION ALL|UNION|WITH TIES|WITH|RECURSIVE|FETCH FIRST|ROWS|ONLY|CUBE|ROLLUP|GROUPING SETS|GROUPING|CREATE|MATERIALIZED VIEW|VIEW|TABLE|TRIGGER|FUNCTION|PROCEDURE|ASSERTION|CHECK|AFTER|BEFORE|INSERT INTO|INSERT|UPDATE|DELETE|SET|VALUES|MERGE INTO|USING|WHEN|MATCHED|THEN|FOR EACH ROW|BEGIN|END|RETURN|DESC|ASC|MATCH|OPTIONAL|RANK|DENSE_RANK|ROW_NUMBER|SUM|COUNT|AVG|MAX|MIN|COMMIT|ABORT|ROLLBACK)\b/g;
  const code = c => `<pre class="code"><code>${esc(c).replace(KW, '<b>$1</b>')}</code></pre>`;
  const table = (rows, cls = '') => `<div class="tw"><table class="tbl ${cls}"><thead><tr>${rows[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => c === null || c === 'NULL' ? '<td class="nul">NULL</td>' : `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const visual = v => !v ? '' : `<div class="vis">${v.s ? lanes(E.parse(v.s)) : ''}${v.g ? graph(v.g) : ''}${v.t ? table(v.t) : ''}${v.c ? code(v.c) : ''}</div>`;

  /* ---------- Ton und Konfetti ---------- */
  let ac; const NOTE = { ok: [[660, 0], [880, .07]], no: [[230, 0]], done: [[523, 0], [659, .09], [784, .18], [1047, .27]], tap: [[520, 0]] };
  function sound(n) { if (!S.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); NOTE[n].forEach(([f, t]) => { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(n === 'tap' ? .025 : .07, a); g.gain.exponentialRampToValueAtTime(.0001, a + .17); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + .18); }); } catch (e) { /* kein Ton */ } }
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function confetti(n = 90) {
    if (calm()) return; const c = $('#fx'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight; c.style.display = 'block';
    const col = ['#F0624D', '#F2B632', '#2F7DD1', '#8A4FC4', '#5DAE68'], p = Array.from({ length: n }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 160, y: innerHeight * .4, vx: (Math.random() - .5) * 13, vy: -5 - Math.random() * 10, r: Math.random() * 6, c: col[Math.random() * 5 | 0], w: 6 + Math.random() * 6 })); let f = 0;
    (function tick() { x.clearRect(0, 0, c.width, c.height); p.forEach(q => { q.x += q.vx; q.y += q.vy; q.vy += .38; q.vx *= .99; q.r += .15; x.save(); x.translate(q.x, q.y); x.rotate(q.r); x.fillStyle = q.c; x.fillRect(-q.w / 2, -q.w / 4, q.w, q.w / 2); x.restore(); }); if (++f < 110) requestAnimationFrame(tick); else c.style.display = 'none'; })();
  }
  let tt; function toast(h) { const t = $('#toast'); t.innerHTML = h; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3600); }

  /* ---------- Bühne: Vollbild für Lektion, Spiel, Prüfung ---------- */
  let onKey = null, leaveTo = '#insel';
  function stage(html, o = {}) { const s = $('#stage'); s.hidden = false; s.className = o.cls || ''; s.style.setProperty('--d', o.color || '#F0624D'); s.innerHTML = html; document.body.classList.add('staged'); leaveTo = o.back || '#insel'; s.scrollTop = 0; onKey = o.key || null; }
  function unstage() { const s = $('#stage'); s.hidden = true; s.innerHTML = ''; document.body.classList.remove('staged'); onKey = null; }
  document.addEventListener('keydown', e => { if (onKey && !/TEXTAREA|INPUT/.test(e.target.tagName)) onKey(e); });
  const go = h => { if (location.hash === h) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = h; };

  /* Abschluss einer Runde: für Häppchen, Spiele und Wiederholung gleich */
  function finish(o) {
    const r = earn(o.xp, o.coins), ach = popAch(); sound('done'); if (o.ok !== false) confetti();
    const L = lvl();
    stage(`<div class="end"><div class="endpic">${o.pic || ''}</div><h1>${o.title}</h1><p>${o.text}</p>
      <div class="gain"><span><b>+${o.xp}</b> XP</span><span>${icon('coin')}<b>+${o.coins + (r.goal ? 10 : 0)}</b></span></div>
      ${r.goal ? '<p class="note">Tagesziel geschafft: 10 Taler extra.</p>' : ''}${r.up ? `<p class="note">Level ${L.n}: Du bist jetzt ${L.rank}.</p>` : ''}
      ${ach.map(a => `<p class="note"><b>${a[1]}</b>: ${a[2]}. 15 Taler.</p>`).join('')}
      <div class="btns">${o.btns.map((b, i) => `<a class="btn ${i ? 'ghost' : ''}" href="${b[1]}">${b[0]}</a>`).join('')}</div></div>`, { color: o.color, key: e => { if (e.key === 'Enter' && e.target.tagName !== 'A') { e.preventDefault(); go(o.btns[0][1]); } } });
    $$('#stage .btns a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(a.getAttribute('href')); }));
  }
  window.SB = { get S() { return S; }, set S(x) { S = Object.assign(fresh(), x); }, fresh, save, $, $$, esc, iso, addDays, diff, EXAM_DAY, topic, district, STEPS, tasksOf, partDone, doneCount, strength, level, next, due, ready, card, lvl, streak, earn, ACH, popAch, check, icon, lanes, graph, code, table, visual, sound, confetti, toast, stage, unstage, go, finish, calm, leave: () => go(leaveTo) };
})();

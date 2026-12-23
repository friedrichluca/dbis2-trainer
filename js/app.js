/* Navigation und Seiten */
(function () {
  'use strict';
  const { $, $$, icon } = SB, main = $('#main');
  const NAV = [['insel', 'Insel', 'isle'], ['spiele', 'Spiele', 'play'], ['sql', 'SQL', 'sql'], ['pruefung', 'Prüfung', 'exam'], ['logbuch', 'Logbuch', 'log']];
  let view = null;
  const mobile = () => window.innerWidth < 760;

  function hud(cur) {
    const L = SB.lvl(), p = (SB.S.xp - L.from) / (L.to - L.from), st = SB.streak();
    const nav = c => NAV.map(n => `<a href="#${n[0]}" ${n[0] === cur ? 'aria-current="page"' : ''} class="${c}">${icon(n[2])}<span>${n[1]}</span></a>`).join('');
    $('#bar').innerHTML = `<a class="logo" href="#insel" aria-label="SeeBase, zur Insel"><svg viewBox="0 0 30 34" aria-hidden="true"><path d="M3 8v14c0 3 5.400 5.500 12 5.500S27 25 27 22V8" fill="#F0624D"/><path d="M3 14.500c0 3 5.400 5.500 12 5.500s12-2.500 12-5.500" fill="none" stroke="#fff" stroke-width="2.500"/><ellipse cx="15" cy="8" rx="12" ry="5.500" fill="#fff" stroke="#F0624D" stroke-width="2"/><path d="M1 31q3.500-3 7 0t7 0 7 0 7 0" fill="none" stroke="#12323F" stroke-width="2.500" stroke-linecap="round"/></svg>SeeBase</a><div class="nav">${nav('')}</div><div class="hud"><a href="#logbuch" class="lv" aria-label="Level ${L.n}, ${L.rank}"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.500" fill="#fff" stroke="#CFE3E8" stroke-width="4"/><circle cx="18" cy="18" r="15.500" fill="none" stroke="#F0624D" stroke-width="4" stroke-linecap="round" stroke-dasharray="${p * 97.400} 97.400" transform="rotate(-90 18 18)"/></svg><b>${L.n}</b></a><span title="Tage in Folge" aria-label="${st} Tage in Folge">${icon('fire')}<b>${st}</b></span><a href="#logbuch" aria-label="${SB.S.coins} Taler">${icon('coin')}<b>${SB.S.coins}</b></a></div>`;
    $('#tabs').innerHTML = nav('');
  }
  const VB = { all: '0 0 1200 800', tx: '18 40 484 372', an: '738 70 404 330', no: '724 450 420 300', sq: '78 470 420 306' };

  function isle() {
    const n = SB.next(), due = SB.due().length, today = SB.S.days[SB.iso()] || 0, goal = SB.S.goal, days = SB.diff(SB.iso(), SB.EXAM_DAY);
    view = view || (n ? n.t.d : 'all');
    main.innerHTML = `<section class="water"><div class="sea-map" id="map">${ISLAND.draw({ level: SB.level, next: n && n.t.id, owned: new Set(SB.S.own), ready: SB.ready() })}</div>
      <div class="views" role="group" aria-label="Inselteil">${[['tx', 'Transaktionen'], ['an', 'Analytik'], ['no', 'NoSQL'], ['sq', 'SQL'], ['all', 'Alles']].map(v => `<button data-v="${v[0]}" aria-pressed="${v[0] === view}">${v[1]}</button>`).join('')}</div>
      <div class="dock"><div class="nextcard" style="--d:${n ? SB.district(n.t.d).color : '#F0624D'}">${n ? `<div><h1>${n.t.parts[n.i].title}</h1><p>${n.t.nr} ${n.t.name}, Häppchen ${n.i + 1} von ${n.t.parts.length}</p></div><a class="btn" href="#lernen-${n.t.id}-${n.i}">${Object.keys(SB.S.parts).length ? 'Weiter' : 'Los geht’s'}</a>` : '<div><h1>Alle Häppchen geschafft</h1><p>Jetzt zählt Wiederholen und die Probeklausur.</p></div><a class="btn" href="#pruefung">Zur Prüfung</a>'}</div>
      <div class="mini"><a href="${due ? '#wiederholen' : '#spiele'}" class="${due ? 'hot' : ''}"><b>${due || 'Nichts'}</b><span>${due ? 'heute wiederholen' : 'fällig, spiel eine Runde'}</span></a><div><b>${Math.min(today, goal)} / ${goal}</b><span>Runden heute</span><i class="pips">${Array.from({ length: goal }, (_, i) => `<i class="${i < today ? 'on' : ''}"></i>`).join('')}</i></div><a href="#pruefung"><b>${Math.max(0, days)}</b><span>${days === 1 ? 'Tag' : 'Tage'} bis zur Prüfung</span></a></div></div></section>
      <svg class="shore" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22Q75 2 150 20T300 20 450 20 600 20 750 20 900 20 1050 20 1200 20V40H0z"/></svg>
      <section class="wrap path"><h2 class="ph">Dein Weg</h2>${window.DISTRICTS.map(d => `<div class="dist" style="--d:${d.color}"><header><h3>${d.name}</h3><p>${d.chap}, etwa ${d.points} von 100 Punkten</p></header><ol>${window.TOPICS.filter(t => t.d === d.id).map(t => { const L = SB.level(t.id), k = SB.doneCount(t); return `<li><a href="#thema-${t.id}" class="${n && n.t === t ? 'cur' : ''}">${ISLAND.single(t.id, L)}<span><b>${t.nr} ${t.name}</b><small>${L === 3 ? 'sitzt' : k === t.parts.length ? 'gelernt, noch auffrischen' : k ? `${k} von ${t.parts.length} Häppchen` : `${t.parts.length} Häppchen, etwa ${t.parts.length * 3} min`}</small><i class="meter"><i style="width:${k / t.parts.length * 100}%"></i></i></span></a></li>`; }).join('')}</ol></div>`).join('')}</section>`;
    const fit = () => { const s = $('#map svg'); if (s) s.setAttribute('viewBox', mobile() ? VB[view] : VB.all); }; fit(); window.onresize = fit;
    $$('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; $$('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); fit(); });
  }

  function topicPage(id) {
    const t = SB.topic(id); if (!t) return SB.go('#insel'); const d = SB.district(t.d), L = SB.level(id), n = t.parts.findIndex((_, i) => !SB.partDone(t, i)), i = TOPICS.indexOf(t), nx = TOPICS[i + 1], ex = EXAM.flat().filter(x => x.topic === id), sq = t.sql && SQL_GROUPS.find(g => g.id === t.sql);
    const st = ['Bauplatz. Das erste Häppchen legt den Grundstein.', 'Stufe 1. Mit allen Häppchen kommt Stufe 2.', 'Stufe 2. Wiederhole an anderen Tagen, dann kommt Stufe 3.', 'Stufe 3. Dieses Thema sitzt.'][L];
    main.innerHTML = `<section class="thero" style="--d:${d.color}"><div class="wrap"><a class="back" href="#insel">${icon('back')}Insel</a><div class="th"><div><h1>${t.name}</h1><p>${st}</p>${n >= 0 ? `<a class="btn" href="#lernen-${id}-${n}">${n ? 'Weiterlernen' : 'Anfangen'}</a>${SB.doneCount(t) === 0 ? ` <a class="btn ghost" href="#test-${id}">Kann ich schon</a>` : ''}` : `<a class="btn" href="#auffrischen-${id}">Auffrischen</a>`}</div>${ISLAND.single(id, L)}</div></div></section>
      <section class="wrap" style="--d:${d.color}"><h2>Häppchen</h2><ol class="parts">${t.parts.map((p, k) => { const dn = SB.S.parts[id + '.' + k]; return `<li><a href="#lernen-${id}-${k}" class="${dn ? 'done' : k === n ? 'cur' : ''}"><i>${dn ? icon('ok') : k + 1}</i><span><b>${p.title}</b><small>${p.steps.filter(s => s.k !== 'idea').length} kleine Aufgaben${dn ? `, beste Runde ${Math.round(dn.best * 100)} %` : ''}</small></span></a></li>`; }).join('')}</ol>
      <h2>Mehr zu diesem Thema</h2><div class="more">${t.games.map(g => `<a href="#spiel-${g}">${icon('play')}<b>${GAMES.G[g].name}</b><span>${GAMES.G[g].text}</span></a>`).join('')}${sq ? `<a href="#sql-${sq.id}">${icon('sql')}<b>SQL-Werkstatt</b><span>${sq.tasks.length} Aufgaben zu ${sq.name}</span></a>` : ''}${ex.map((x, k) => `<a href="#aufgabe-${x.id}">${icon('exam')}<b>Prüfungsaufgabe${ex.length > 1 ? ' ' + (k + 1) : ''}</b><span>${x.p} Punkte, etwa ${Math.round(x.p * .8)} min</span></a>`).join('')}</div>
      <p class="ref">In den Folien: ${t.ref}</p>${nx ? `<p><a class="lnk" href="#thema-${nx.id}">Nächstes Thema: ${nx.nr} ${nx.name}</a></p>` : ''}</section>`;
  }
  function games() {
    main.innerHTML = `<section class="wrap"><h1>Spielhalle</h1><p class="sub">Jede Runde ist neu. Eine dauert zwei bis fünf Minuten.</p><a class="blitzcard" href="#spiel-blitz"><svg viewBox="0 0 60 80" aria-hidden="true"><path d="M36 2L6 46h20l-6 32 34-46H32z" fill="#F2B632" stroke="#12323F" stroke-width="3" stroke-linejoin="round"/></svg><span><b>Blitzrunde</b><small>60 Sekunden, so viele Fragen wie möglich.</small></span><em>${(SB.S.games.blitz || {}).best ? 'Rekord ' + SB.S.games.blitz.best : 'Noch kein Rekord'}</em></a>
      <div class="gamegrid">${Object.entries(GAMES.G).filter(g => g[0] !== 'blitz').map(([id, g]) => { const s = SB.S.games[id]; return `<a href="#spiel-${id}" style="--d:${g.col}">${ISLAND.single(g.topic, Math.max(2, SB.level(g.topic)))}<b>${g.name}</b><span>${g.text}</span><small>${s ? (s.perfect ? 'Schon fehlerfrei geschafft' : `Beste Runde ${Math.round(s.best * 100)} %`) : 'Noch nicht gespielt'}</small></a>`; }).join('')}</div></section>`;
  }
  function log() {
    const S = SB.S, L = SB.lvl(), d = SB.iso(), wk = Array.from({ length: 14 }, (_, i) => SB.addDays(d, i - 13)), mx = Math.max(3, ...wk.map(x => S.days[x] || 0)), learned = Object.values(S.cards).filter(c => c.b >= 2).length;
    main.innerHTML = `<section class="wrap logb"><h1>Logbuch</h1><p class="sub">Level ${L.n}, ${L.rank}. Noch ${Math.ceil(L.to - S.xp)} XP bis zum nächsten Rang.</p>
      <div class="facts"><p><b>${Object.keys(S.parts).length}</b> von ${TOPICS.reduce((a, t) => a + t.parts.length, 0)} Häppchen</p><p><b>${learned}</b> von ${TOPICS.reduce((a, t) => a + SB.tasksOf(t).length, 0)} Aufgaben sitzen</p><p><b>${Object.keys(S.sql).length}</b> von ${SQLLAB.total()} SQL-Aufgaben</p><p><b>${S.exams.length}</b> ${S.exams.length === 1 ? 'Probeklausur' : 'Probeklausuren'}</p></div>
      <h2>Letzte zwei Wochen</h2><div class="weeks" role="img" aria-label="Runden pro Tag">${wk.map(x => `<span class="${x === d ? 'today' : ''}"><i style="height:${Math.round((S.days[x] || 0) / mx * 100)}px"></i><small>${+x.slice(8)}.</small></span>`).join('')}</div>
      <h2>Tagesziel</h2><div class="seg goal">${[2, 3, 5, 8].map(g => `<button data-goal="${g}" aria-pressed="${S.goal === g}">${g} Runden</button>`).join('')}</div>
      <h2>Inselmarkt</h2><p class="sub">Du hast ${S.coins} Taler.</p><div class="shop">${ISLAND.DECO.map(x => { const own = S.own.includes(x.id); return `<div class="${own ? 'own' : ''}"><svg viewBox="${shopBox[x.id]}" aria-hidden="true">${x.svg()}</svg><b>${x.name}</b>${own ? '<small>steht auf deiner Insel</small>' : `<button class="btn small" data-buy="${x.id}" ${S.coins < x.p ? 'disabled' : ''}>${icon('coin')}${x.p}</button>`}</div>`; }).join('')}</div>
      <h2>Erfolge</h2><ul class="ach">${SB.ACH.map(a => `<li class="${S.ach[a[0]] ? 'got' : ''}"><i>${S.ach[a[0]] ? icon('ok') : ''}</i><span><b>${a[1]}</b><small>${a[2]}</small></span></li>`).join('')}</ul>
      <h2>Einstellungen</h2><div class="btns"><button class="btn ghost" id="snd">${icon(S.sound ? 'snd' : 'mute')}${S.sound ? 'Ton ist an' : 'Ton ist aus'}</button></div>
      <details class="tr"><summary>Spielstand auf ein anderes Gerät mitnehmen</summary><p>Kopiere den Text hier und füge ihn auf dem anderen Gerät ein.</p><textarea id="ex" rows="3" aria-label="Spielstand" spellcheck="false">${btoa(unescape(encodeURIComponent(JSON.stringify(S))))}</textarea><div class="btns"><button class="btn small" id="cp">Kopieren</button><button class="btn small ghost" id="im">Eingefügten Stand laden</button></div></details>
      <details class="tr"><summary>Von vorn anfangen</summary><p>Löscht Fortschritt, Taler und Gebäude auf diesem Gerät.</p><button class="btn small danger" id="rs">Alles löschen</button></details></section>`;
    $$('[data-goal]').forEach(b => b.onclick = () => { S.goal = +b.dataset.goal; SB.save(); log(); });
    $$('[data-buy]').forEach(b => b.onclick = () => { const x = ISLAND.DECO.find(y => y.id === b.dataset.buy); if (S.coins < x.p || S.own.includes(x.id)) return; S.coins -= x.p; S.own.push(x.id); SB.save(); SB.sound('done'); SB.confetti(60); hud('logbuch'); const y = scrollY; log(); scrollTo(0, y); SB.toast(`<b>${x.name}</b> ${/en$|er$|bojen$/i.test(x.name) ? 'sind' : 'ist'} jetzt auf deiner Insel. <a href="#insel">Ansehen</a>`); });
    $('#snd').onclick = () => { S.sound = !S.sound; SB.save(); SB.sound('ok'); $('#snd').innerHTML = icon(S.sound ? 'snd' : 'mute') + (S.sound ? 'Ton ist an' : 'Ton ist aus'); };
    $('#cp').onclick = async () => { const x = $('#ex'); x.select(); try { await navigator.clipboard.writeText(x.value); SB.toast('Spielstand kopiert.'); } catch (e) { SB.toast('Der Text ist markiert. Kopiere ihn mit Strg + C.'); } };
    $('#im').onclick = () => { try { const x = JSON.parse(decodeURIComponent(escape(atob($('#ex').value.trim())))); if (x.v !== 1 || typeof x.parts !== 'object') throw 0; SB.S = x; SB.save(); hud('logbuch'); log(); SB.toast('Spielstand geladen.'); } catch (e) { SB.toast('Das ist kein vollständiger Spielstand. Kopiere den Text noch einmal ganz.'); } };
    $('#rs').onclick = e => { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Wirklich alles löschen?'; return; } SB.S = SB.fresh(); SB.save(); view = null; SB.go('#insel'); };
  }
  const shopBox = { baum: '40 215 68 58', enten: '528 222 108 48', segel: '520 615 210 118', bojen: '520 140 40 40', strand: '425 556 76 56', rad: '1030 330 140 136', zeppelin: '475 22 176 74', bogen: '370 95 470 250' };

  const TITLE = { insel: 'Insel', spiele: 'Spielhalle', sql: 'SQL-Werkstatt', pruefung: 'Prüfung', logbuch: 'Logbuch' };
  function route() {
    const h = decodeURIComponent(location.hash.slice(1)) || 'insel', p = h.split('-'), a = p[0]; if (a === 'main') return;
    $('#toast').classList.remove('on'); window.onresize = null; const full = { lernen: () => PLAYER.lesson(p[1], +p[2]), wiederholen: () => PLAYER.review(), auffrischen: () => PLAYER.review(p[1]), test: () => SB.topic(p[1]) ? PLAYER.skip(p[1]) : SB.go('#insel'), spiel: () => GAMES.start(p[1]), klausur: () => EXAMUI.run(), aufgabe: () => EXAMUI.single(p[1]) };
    if (full[a]) { full[a](); return; }
    SB.unstage(); const cur = a === 'thema' ? 'insel' : TITLE[a] ? a : 'insel'; hud(cur); document.title = (a === 'thema' && SB.topic(p[1]) ? SB.topic(p[1]).name : TITLE[cur]) + ' – SeeBase';
    if (a === 'thema') topicPage(p[1]); else if (a === 'spiele') games(); else if (a === 'sql') SQLLAB.view(main, p[1], p[2] === undefined ? undefined : +p[2]); else if (a === 'pruefung') EXAMUI.home(main); else if (a === 'logbuch') log(); else isle();
    if (a !== 'sql' || !p[1]) scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route); window.addEventListener('sb-hud', () => hud('sql')); route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

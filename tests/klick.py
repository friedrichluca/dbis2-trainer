"""Spielt alles einmal durch: jedes Häppchen, jedes Spiel, jede SQL-Aufgabe, eine Klausur. Bricht bei Konsolenfehlern oder seitlichem Überlauf ab.
Aufruf: python3 -m http.server 8124  und dann  python3 tests/klick.py"""
import sys, random
from playwright.sync_api import sync_playwright
W = int(sys.argv[1]) if len(sys.argv) > 1 else 375
errs = []
CLICK = """() => { const v = e => e && !e.disabled && e.offsetParent; const q = s => [...document.querySelectorAll('#stage ' + s)].filter(v); const R = a => a[Math.random()*a.length|0];
  if (document.querySelector('#stage .end')) return 'end'; const st=document.querySelector('#stage'); if (st.scrollWidth > st.clientWidth + 1) return 'OVER ' + location.hash + ' ' + st.scrollWidth;
  const card = document.querySelector('#stage .card'); if (!card) return 'none'; const n = q('#nx'); if (n.length) { n[0].click(); return 'nx'; }
  const pick = q('.act[data-i]:not(.sel)'); if (pick.length && Math.random() < .7) { R(pick).click(); return 'act'; }
  const seg = q('.tog').filter(t => !t.querySelector('[aria-pressed=true]')); if (seg.length) { R([...seg[0].querySelectorAll('button')]).click(); return 'seg'; }
  const c = q('.check,#ck,#all'); const o = q('.opt'); const t = q('.pool .tok'); const x = q('.xt button');
  if (x.length && (Math.random() < .6 || c.length === 0)) { R(x).click(); return 'x'; } if (t.length && (!c.length || Math.random() < .8)) { R(t).click(); return 't'; } if (c.length) { c[0].click(); return 'c'; } if (o.length) { R(o).click(); return 'o'; } return 'STUCK ' + location.hash + card.innerText.slice(0, 80); }"""
def play(pg, h, limit=400):
    pg.evaluate("h => SB.go(h)", h); pg.wait_for_timeout(15); r = ''
    for _ in range(limit):
        r = pg.evaluate(CLICK)
        if r == 'end': return
        if r.startswith(('OVER', 'STUCK', 'none')): break
    errs.append(f'{h}: {r}')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); c = b.new_context(viewport={'width': W, 'height': 780}, service_workers='block', reduced_motion='reduce'); pg = c.new_page()
    pg.on('console', lambda m: m.type == 'error' and 'favicon' not in m.text and errs.append('CON ' + m.text)); pg.on('pageerror', lambda m: errs.append('JS ' + str(m)))
    pg.goto('http://localhost:8124/index.html'); pg.wait_for_timeout(300); pg.evaluate("SB.S.sound=false")
    def pages(tag):
        for h in ['#insel', '#spiele', '#sql', '#pruefung', '#logbuch'] + ['#thema-' + t for t in pg.evaluate("TOPICS.map(t=>t.id)")]:
            pg.evaluate("h => SB.go(h)", h); pg.wait_for_timeout(25); w = pg.evaluate("document.documentElement.scrollWidth")
            if w > W: errs.append(f'{tag} {h} zu breit: {w}')
    pages('leer')
    for h in pg.evaluate("TOPICS.flatMap(t=>t.parts.map((_,i)=>`#lernen-${t.id}-${i}`))"): play(pg, h)
    pages('fertig')
    for g in pg.evaluate("Object.keys(GAMES.G).filter(x=>x!='blitz')"):
        for _ in range(4): play(pg, '#spiel-' + g)
    play(pg, '#test-tx3'); play(pg, '#auffrischen-an2')
    pg.evaluate("Object.values(SB.S.cards).forEach(c=>{c.due=SB.iso();c.b=3});SB.save()"); play(pg, '#wiederholen')
    # SQL: jede Musterlösung durch die Oberfläche
    for h in pg.evaluate("SQL_GROUPS.flatMap(g=>g.tasks.map((_,i)=>`#sql-${g.id}-${i}`))"):
        pg.evaluate("h => SB.go(h)", h); pg.wait_for_function("document.querySelector('#data table')", timeout=60000)
        pg.evaluate("h=>{const[,g,i]=h.split('-');document.querySelector('#ed').value=SQL_GROUPS.find(x=>x.id===g).tasks[i].l;document.querySelector('#run').click()}", h); pg.wait_for_selector('#out .res', timeout=20000)
        if not pg.query_selector('#out .res.yes'): errs.append(h + ' ' + pg.inner_text('#out')[:120])
    pg.evaluate("SB.go('#pruefung')"); pg.click('#st'); pg.wait_for_timeout(50)
    for i in range(12): pg.fill('#an', 'Antwort'); pg.click('#nx')
    pg.click('#nx')
    for i in range(12):
        for x in pg.query_selector_all('[data-k]')[:2]: x.check()
        pg.click('#nx')
    if 'von 100' not in pg.inner_text('.end h1'): errs.append('Klausurende fehlt')
    pages('nach Klausur'); print('Stufen', pg.evaluate("TOPICS.map(t=>SB.level(t.id)).join('')"), 'XP', pg.evaluate("SB.S.xp"), 'Taler', pg.evaluate("SB.S.coins"), 'Erfolge', pg.evaluate("Object.keys(SB.S.ach).length")); b.close()
print('\n'.join(dict.fromkeys(errs)) or 'Keine Fehler'); sys.exit(bool(errs))

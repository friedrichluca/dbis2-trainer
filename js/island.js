/* SeeBase – die Insel. Alles isometrisches SVG aus wenigen Grundkörpern. */
(function () {
  'use strict';
  const KX = .9, KY = .47;
  const f1 = n => Math.round(n * 10) / 10;
  function shade(hex, k) {                       // k>0 heller, k<0 dunkler
    const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  const P = (a, b, z) => f1((a - b) * KX) + ',' + f1((a + b) * KY - z);
  const poly = (pts, fill, x = '') => `<polygon points="${pts.join(' ')}" fill="${fill}" ${x}/>`;
  /* Quader: Mitte (a,b), Breite w, Tiefe d, Höhe h, Unterkante z */
  function box(a, b, w, d, h, z, col, win) {
    const A = a - w / 2, B = b - d / 2, A2 = a + w / 2, B2 = b + d / 2, t = z + h;
    let s = poly([P(A, B2, z), P(A2, B2, z), P(A2, B2, t), P(A, B2, t)], shade(col, -.08)) + poly([P(A2, B, z), P(A2, B2, z), P(A2, B2, t), P(A2, B, t)], shade(col, -.26)) + poly([P(A, B, t), P(A2, B, t), P(A2, B2, t), P(A, B2, t)], shade(col, .22));
    if (win) { const [nx, ny, wc] = win; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u = A + w * (i + .28) / nx, v = w * .44 / nx, zz = z + h * (j + .3) / ny, hh = h * .42 / ny; s += poly([P(u, B2, zz), P(u + v, B2, zz), P(u + v, B2, zz + hh), P(u, B2, zz + hh)], wc); const q = B + d * (i + .28) / nx, r = d * .44 / nx; s += poly([P(A2, q, zz), P(A2, q + r, zz), P(A2, q + r, zz + hh), P(A2, q, zz + hh)], shade(wc, -.2)); } }
    return s;
  }
  function gable(a, b, w, d, h, z, col) {         // Satteldach, First entlang a
    const A = a - w / 2, B = b - d / 2, A2 = a + w / 2, B2 = b + d / 2;
    return poly([P(A, B, z), P(A2, B, z), P(A2, b, z + h), P(A, b, z + h)], shade(col, .15)) + poly([P(A, B2, z), P(A2, B2, z), P(A2, b, z + h), P(A, b, z + h)], col) + poly([P(A2, B, z), P(A2, B2, z), P(A2, b, z + h)], '#F6EBD3');
  }
  function pyr(a, b, w, h, z, col) {
    const q = w / 2, T = P(a, b, z + h);
    return poly([P(a - q, b + q, z), P(a + q, b + q, z), T], col) + poly([P(a + q, b - q, z), P(a + q, b + q, z), T], shade(col, -.22));
  }
  function cyl(a, b, r, h, z, col, r2 = r) {
    const [x, y] = P(a, b, z).split(',').map(Number), rx = r * 1.27, ry = rx * .52, tx = r2 * 1.27, ty = tx * .52;
    const id = 'g' + col.slice(1);
    return `<path d="M${f1(x - rx)} ${y}A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(x + rx)} ${y}L${f1(x + tx)} ${f1(y - h)}A${f1(tx)} ${f1(ty)} 0 0 1 ${f1(x - tx)} ${f1(y - h)}Z" fill="${shade(col, -.1)}"/><path d="M${f1(x + rx * .15)} ${f1(y + ry)}A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(x + rx)} ${y}L${f1(x + tx)} ${f1(y - h)}L${f1(x + tx * .15)} ${f1(y - h + ty)}Z" fill="${shade(col, -.24)}" data-id="${id}"/><ellipse cx="${x}" cy="${f1(y - h)}" rx="${f1(tx)}" ry="${f1(ty)}" fill="${shade(col, .22)}"/>`;
  }
  function dome(a, b, r, z, col) {
    const [x, y] = P(a, b, z).split(',').map(Number), rx = r * 1.27;
    return `<path d="M${f1(x - rx)} ${y}A${f1(rx)} ${f1(rx * 1.02)} 0 0 1 ${f1(x + rx)} ${y}A${f1(rx)} ${f1(rx * .52)} 0 0 1 ${f1(x - rx)} ${y}Z" fill="${col}"/><path d="M${f1(x + rx * .25)} ${f1(y - rx * .98)}A${f1(rx)} ${f1(rx)} 0 0 1 ${f1(x + rx)} ${y}A${f1(rx)} ${f1(rx * .52)} 0 0 1 ${f1(x + rx * .3)} ${f1(y + rx * .49)}Q${f1(x + rx * .5)} ${f1(y - rx * .4)} ${f1(x + rx * .25)} ${f1(y - rx * .98)}Z" fill="${shade(col, -.16)}"/>`;
  }
  const ball = (a, b, r, z, col) => { const [x, y] = P(a, b, z).split(','); return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${f1(+x - r * .3)}" cy="${f1(+y - r * .35)}" r="${f1(r * .32)}" fill="#fff" opacity=".55"/>`; };
  const line = (a, b, z, a2, b2, z2, col, w = 2) => { const p = P(a, b, z).split(','), q = P(a2, b2, z2).split(','); return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
  const tree = (a, b, s = 1) => line(a, b, 0, a, b, 8 * s, '#7A5434', 2.5) + ball(a, b, 8 * s, 14 * s, '#4C9A5B') + ball(a - 3, b + 2, 5 * s, 10 * s, '#5DAE68');
  const flag = (a, b, z, col) => { const [x, y] = P(a, b, z).split(',').map(Number); return `<path d="M${x} ${y}v-16" stroke="#12323F" stroke-width="1.6"/><path class="flag" d="M${x} ${y - 16}l13 4-13 4z" fill="${col}"/>`; };
  const boat = (x, y, col, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-17 0h34l-6 9h-22z" fill="${col}"/><path d="M0-2V-32L15-4z" fill="#fff"/><path d="M-2-4V-26L-12-4z" fill="#FBE3B4"/></g>`;
  const W = '#FFFFFF', G = '#BFE3F0', INK = '#12323F';

  /* Gebäude: L = Ausbaustufe 1 bis 3 */
  const HOUSES = {
    tx1: L => { let s = cyl(0, 0, 17, 6, 0, '#D9CBB0'), z = 6; for (let i = 0; i < 2 + L * 2; i++) { s += cyl(0, 0, 11 - i * .55, 11, z, i % 2 ? '#E4573D' : '#FFFFFF', 10.5 - i * .55); z += 11; } return s + cyl(0, 0, 6, 9, z, '#FFD35C') + dome(0, 0, 7, z + 9, '#E4573D') + (L > 2 ? `<path class="beam" d="M0 ${-z - 5}L-120 ${-z - 26}V${-z + 14}Z" fill="#FFE79A" opacity=".55"/>` : ''); },
    tx2: L => box(-4, 0, 34, 26, 18 + L * 3, 0, '#FFFFFF', [3, 1, G]) + gable(-4, 0, 38, 30, 14, 18 + L * 3, '#F08A24') + (L > 1 ? box(18, -8, 11, 11, 38, 0, '#FFFFFF', [1, 3, G]) + pyr(18, -8, 14, 10, 38, '#F08A24') : '') + (L > 2 ? flag(18, -8, 48, '#E4573D') : ''),
    tx3: L => box(-14, 0, 9, 46, 13 + L * 2, 0, '#A9B7BE') + poly([P(-9, -23, 4), P(9, -23, 4), P(9, 23, 4), P(-9, 23, 4)], '#3E9DB8') + box(0, 4, 20, 4, 12 + L * 3, 0, '#8A5A34') + box(14, 0, 9, 46, 13 + L * 2, 0, '#A9B7BE') + (L > 1 ? box(14, -16, 11, 11, 18, 17, '#E4573D', [1, 1, '#FFE79A']) + pyr(14, -16, 14, 9, 35, INK) : '') + (L > 2 ? box(-14, -16, 11, 11, 18, 19, '#E4573D', [1, 1, '#FFE79A']) + pyr(-14, -16, 14, 9, 37, INK) : ''),
    tx4: L => box(-10, 0, 14, 46, 5, 0, '#B98B5B') + box(-10, -12, 13, 16, 15, 5, '#F6EBD3', [1, 1, G]) + gable(-10, -12, 17, 19, 8, 20, '#2F7DD1') + `<g class="bob">${box(14, 6, 18, 36, 8, 0, '#FFFFFF') + box(14, 6, 18, 36, 2.5, 3, '#2F7DD1')}${L > 1 ? box(14, 4, 12, 22, 8, 8, '#FFFFFF', [2, 1, G]) : ''}${L > 2 ? cyl(14, 0, 3.4, 11, 16, '#E4573D') : ''}</g>`,
    tx5: L => box(0, 0, 44, 30, 16 + L * 4, 0, '#C9D4D8', [4, 1, '#12323F']) + gable(0, 0, 48, 34, 14, 16 + L * 4, '#E4573D') + (L > 1 ? line(26, -16, 0, 26, -16, 62, '#F2B632', 4) + line(26, -16, 58, -4, -16, 62, '#F2B632', 3.4) + line(-2, -16, 62, -2, -16, 44, INK, 1.2) : '') + (L > 2 ? box(-2, -16, 8, 8, 7, 37, '#2F7DD1') : ''),
    tx6: L => box(0, 6, 26, 20, 14, 0, '#F6EBD3', [2, 1, G]) + box(0, 6, 28, 22, 3, 14, INK) + line(-7, -8, 0, 0, -8, 50 + L * 9, '#B23A24', 2.6) + line(7, -8, 0, 0, -8, 50 + L * 9, '#B23A24', 2.6) + [14, 26, 38].map(z => line(-5 + z / 11, -8, z, 5 - z / 11, -8, z, '#B23A24', 1.6)).join('') + ball(0, -8, 3.6, 52 + L * 9, '#FFD35C') + (L > 1 ? dome(7, 8, 6, 17, '#FFFFFF') : '') + (L > 2 ? `<g class="wave" fill="none" stroke="#E4573D" stroke-width="2.2"><path d="M-3 ${-88}a10 10 0 0 0 0 14M19 ${-88}a10 10 0 0 1 0 14"/></g>` : ''),
    an1: L => box(0, 0, 44, 32, 15 + L * 2, 0, '#F6EBD3', [4, 1, '#6B4A2F']) + [0, 1, 2, 3, 4, 5].map(i => { const u = -22 + i * 44 / 6, v = u + 44 / 6; return poly([P(u, 16, 17 + L * 2), P(v, 16, 17 + L * 2), P(v, 25, 10 + L * 2), P(u, 25, 10 + L * 2)], i % 2 ? '#fff' : '#2F7DD1'); }).join('') + (L > 1 ? box(0, 0, 26, 18, 10, 15 + L * 2, '#BFE3F0') + gable(0, 0, 28, 20, 9, 25 + L * 2, '#2F7DD1') : '') + (L > 2 ? flag(0, 0, 38, '#F2B632') : ''),
    an2: L => { const n = L + 1, u = 15, c = ['#2F7DD1', '#6FB2EA', '#F2B632', '#E9F4FA']; let s = ''; for (let z = 0; z < n; z++) for (let a = 0; a < Math.min(3, n); a++) for (let b = 0; b < Math.min(3, n); b++) { if (z === n - 1 && L > 1 && a + b < n - 1) continue; if (z === n - 1 && L > 1 && z > 0 && a + b > 2) continue; s += box((a - (Math.min(3, n) - 1) / 2) * u, (b - (Math.min(3, n) - 1) / 2) * u, u - 1, u - 1, 14, z * 14.6, c[(a * 2 + b + z) % 4]); } return s; },
    an3: L => { const h = 8 + L * 5; return cyl(0, 0, 30, h, 0, '#E9EEF0', 32) + `<ellipse cx="0" cy="${-h}" rx="34" ry="17" fill="#2F7DD1"/><ellipse cx="0" cy="${-h + 3}" rx="25" ry="12" fill="#5DAE68"/><ellipse cx="0" cy="${-h + 3}" rx="8" ry="4" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M0 ${-h - 9}v24" stroke="#fff" stroke-width="1.2"/>` + (L > 1 ? [[-30, 0], [30, 0]].map(([x]) => `<path d="M${x * 1.15} ${-h}v-30" stroke="${INK}" stroke-width="2.4"/><rect x="${x * 1.15 - 7}" y="${-h - 36}" width="14" height="8" rx="2" fill="#FFE79A"/>`).join('') : '') + (L > 2 ? flag(-26, 26, h, '#E4573D') + flag(26, -26, h, '#E4573D') : ''); },
    an4: L => [[-15, -10], [10, -15], [-6, 14], [17, 8]].slice(0, L + 1).map(([a, b], i) => [0, 1, 2].slice(0, 2 + (L > 1 && i % 2 === 0)).map(k => cyl(a, b, 11, 12, k * 13.5, ['#2F7DD1', '#F2B632', '#2F7DD1'][k])).join('')).join(''),
    no1: L => cyl(0, 0, 19, 12 + L * 5, 0, '#F1ECF8') + dome(0, 0, 19, 12 + L * 5, '#8A4FC4') + `<path d="M4 ${-32 - L * 5}l14-9 5 6-13 9z" fill="${INK}"/>` + (L > 1 ? box(22, 12, 14, 12, 12, 0, '#F1ECF8', [1, 1, '#FFE79A']) + pyr(22, 12, 17, 8, 12, '#8A4FC4') : '') + (L > 2 ? `<g fill="#F2B632"><path d="M-22 -66l2 5 5 .4-4 3.300 1.300 5-4.300-2.800-4.300 2.800 1.300-5-4-3.300 5-.4z"/><circle cx="26" cy="-70" r="2.500"/></g>` : ''),
    no2: L => box(0, 0, 32, 28, 22 + L * 13, 0, '#CDB4E6', [3, 1 + L, '#FFFFFF']) + box(0, 0, 36, 32, 4, 22 + L * 13, '#5F3391') + (L > 2 ? box(0, 0, 18, 14, 9, 26 + L * 13, '#CDB4E6', [2, 1, '#FFE79A']) : ''),
    no3: L => { const n = [[-20, 6, 20], [2, -16, 34], [20, 8, 22], [0, 20, 14], [-2, 0, 56]].slice(0, L + 2), e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 1], [4, 0], [4, 2]].filter(([a, b]) => a < n.length && b < n.length), c = ['#8A4FC4', '#E59A1C', '#2F7DD1', '#E4573D', '#8A4FC4']; return n.map(([a, b]) => cyl(a, b, 5, 3, 0, '#D9CBB0')).join('') + n.map(([a, b, z]) => line(a, b, 2, a, b, z, '#6E7F87', 3)).join('') + e.map(([x, y]) => line(...n[x], ...n[y], INK, 2.4)).join('') + n.map(([a, b, z], i) => ball(a, b, 8, z, c[i])).join(''); },
    sq1: L => box(0, 0, 42, 28, 18 + L * 3, 0, '#F9E3B0', [4, 1 + (L > 1), '#7A5434']) + gable(0, 0, 46, 32, 12, 18 + L * 3, '#C6603A') + box(0, 12, 12, 12, 34 + L * 5, 0, '#F9E3B0') + pyr(0, 12, 15, 14, 34 + L * 5, '#E59A1C') + `<circle cx="-6" cy="${-19 - L * 5}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.300"/>` + (L > 2 ? flag(0, 12, 60, '#E4573D') : ''),
    sq2: L => { const h = 30 + L * 6; return cyl(0, 0, 15, h, 0, '#FBF3E0', 10) + dome(0, 0, 11, h, '#C6603A') + `<rect x="-4" y="-6" width="9" height="13" rx="4" fill="#7A5434"/><g transform="translate(5,${-h - 2})"><g class="mill">${[0, 90, 180, 270].map(r => `<path transform="rotate(${r})" d="M-1.500 0h3V-${22 + L * 3}h7V-7H1.500" fill="#fff" stroke="${INK}" stroke-width="1.200"/>`).join('')}</g><circle r="3" fill="${INK}"/></g>` + (L > 1 ? box(24, 8, 12, 12, 9, 0, '#F9E3B0') + gable(24, 8, 14, 14, 7, 9, '#E59A1C') : ''); },
    sq3: L => box(0, -9, 48, 18, 17 + L * 2, 0, '#F9E3B0', [5, 1, '#7A5434']) + gable(0, -9, 52, 22, 11, 17 + L * 2, '#E59A1C') + poly([P(-30, 8, 1), P(30, 8, 1), P(30, 22, 1), P(-30, 22, 1)], '#9AA7AD') + `<g class="train">${[0, 1, 2].slice(0, L).map(i => box(14 - i * 17, 15, 15, 9, 10, 2, i ? '#FFFFFF' : '#E4573D', [2, 1, '#12323F'])).join('')}</g>`,
    sq4: L => box(0, 0, 18, 18, 26 + L * 9, 0, '#D8C3A0', [1, 1 + L, '#5A3E25']) + box(0, 0, 25, 25, 7, 26 + L * 9, '#B9905A') + pyr(0, 0, 27, 15, 33 + L * 9, '#C6603A') + (L > 1 ? flag(0, 0, 46 + L * 9, '#E59A1C') : '') + (L > 2 ? box(20, 10, 16, 3, 9, 0, '#D8C3A0') + box(-12, 20, 3, 16, 9, 0, '#D8C3A0') : '')
  };
  const plot = nr => poly([P(-24, -24, 0), P(24, -24, 0), P(24, 24, 0), P(-24, 24, 0)], '#E8CF97', `stroke="#B98B5B" stroke-width="2" stroke-dasharray="6 5"`) + `<path d="M0 2v-24" stroke="#7A5434" stroke-width="3"/><rect x="-17" y="-38" width="34" height="19" rx="4" fill="#fff" stroke="#7A5434" stroke-width="2"/><text y="-24" text-anchor="middle" class="plotnr">${nr}</text>`;

  /* Lage der Inseln: Mittelpunkt, Raster, Themen */
  const U = 88;
  const ISLES = {
    tx: { x: 262, y: 250, c: 3, r: 2 }, an: { x: 940, y: 222, c: 2, r: 2 },
    no: { x: 925, y: 588, c: 3, r: 1 }, sq: { x: 290, y: 622, c: 2, r: 2 }
  };
  function slab(x, y, c, r, top) {
    const w = c * U / 2 + 4, d = r * U / 2 + 4, pts = [P(-w, -d, 0), P(w, -d, 0), P(w, d, 0), P(-w, d, 0)];
    const j = (fill, dy, sw, extra = '') => `<polygon points="${pts.join(' ')}" transform="translate(${x},${y + dy})" fill="${fill}" stroke="${fill}" stroke-width="${sw}" stroke-linejoin="round" ${extra}/>`;
    return j('#FFFFFF', 24, 58, 'opacity=".28"') + j('#FFFFFF', 24, 44, 'opacity=".4"') + j('#B98B5B', 20, 26) + j('#E8CF97', 9, 34) + j(top, 0, 24);
  }
  const DECO = [
    { id: 'baum', name: 'Obstbäume', p: 30, svg: () => [[74, 262], [452, 262], [788, 236], [1092, 236], [140, 634], [440, 634]].map(([x, y]) => `<g transform="translate(${x},${y})">${tree(0, 0, 1.15)}</g>`).join('') },
    { id: 'enten', name: 'Entenfamilie', p: 40, svg: () => `<g class="bob" transform="translate(560,250)">${[0, 1, 2].map(i => `<g transform="translate(${i * 24},${i * 5}) scale(${i ? .6 : 1})"><path d="M-13 0q13 14 26 0l-4-7h-9z" fill="#fff"/><circle cx="-9" cy="-8" r="6" fill="#fff"/><path d="M-15-8l-7 2 7 2z" fill="#F08A24"/><circle cx="-10" cy="-9" r="1.300" fill="${INK}"/></g>`).join('')}</g>` },
    { id: 'segel', name: 'Segelregatta', p: 60, svg: () => `<g class="sail">${boat(620, 660, '#E4573D')}${boat(700, 700, '#2F7DD1', .8)}${boat(550, 720, '#F2B632', .8)}</g>` },
    { id: 'bojen', name: 'Leuchtbojen', p: 50, svg: () => [[540, 170], [690, 210], [1140, 330], [60, 440]].map(([x, y]) => `<g class="bob" transform="translate(${x},${y})"><path d="M-7 0h14l-4-16h-6z" fill="#E4573D"/><circle cy="-19" r="4" fill="#FFE79A"/></g>`).join('') },
    { id: 'strand', name: 'Strandbad', p: 80, svg: () => `<g transform="translate(462,600)"><path d="M0 0v-24" stroke="#7A5434" stroke-width="3"/><path d="M-22-20q22-26 44 0z" fill="#E4573D"/><path d="M-8-20q8-26 16 0z" fill="#fff"/></g><g transform="translate(120,720)">${box(0, 0, 14, 60, 4, 0, '#B98B5B')}</g>` },
    { id: 'rad', name: 'Riesenrad', p: 160, svg: () => `<g transform="translate(1100,440)"><ellipse cy="4" rx="52" ry="18" fill="#E8CF97"/><path d="M-18 2L0-52 18 2" fill="none" stroke="${INK}" stroke-width="4"/><g transform="translate(0,-52)"><g class="wheel"><circle r="42" fill="none" stroke="#8A4FC4" stroke-width="4"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4, x = f1(Math.cos(a) * 42), y = f1(Math.sin(a) * 42); return `<path d="M0 0L${x} ${y}" stroke="#CDB4E6" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6.500" fill="${['#E4573D', '#F2B632', '#2F7DD1', '#5DAE68'][i % 4]}"/>`; }).join('')}</g></g></g>` },
    { id: 'zeppelin', name: 'Zeppelin', p: 220, svg: () => `<g class="zep"><g transform="translate(560,58)"><ellipse rx="74" ry="21" fill="#F4F7F8"/><path d="M-74 0a74 21 0 0 0 148 0z" fill="#CBD8DD"/><path d="M58-14l24-13v54l-24-13z" fill="#E4573D"/><rect x="-18" y="19" width="34" height="10" rx="4" fill="${INK}"/><text y="4" text-anchor="middle" class="zeptext">SELECT</text></g></g>` },
    { id: 'bogen', name: 'Regenbogen', p: 120, svg: () => `<g fill="none" stroke-width="9" opacity=".5">${['#E4573D', '#F2B632', '#5DAE68', '#2F7DD1', '#8A4FC4'].map((c, i) => `<path d="M${385 + i * 9} 330A${220 - i * 9} ${220 - i * 9} 0 0 1 ${825 - i * 9} 330" stroke="${c}"/>`).join('')}</g>`, back: true }
  ];
  function castle(ready) {
    const c = ready > .75 ? '#F2B632' : '#D7DEE1';
    return box(0, 0, 58, 58, 16, 0, '#C9D4D8') + [[-24, -24], [24, -24], [-24, 24]].map(([a, b]) => box(a, b, 14, 14, 30, 0, '#DDE5E8', [1, 1, INK]) + pyr(a, b, 18, 13, 30, c)).join('') + box(0, 0, 26, 26, 42, 0, '#E9EEF0', [2, 2, ready > .4 ? '#FFE79A' : INK]) + pyr(0, 0, 31, 20, 42, c) + box(24, 24, 14, 14, 30, 0, '#DDE5E8', [1, 1, INK]) + pyr(24, 24, 18, 13, 30, c) + flag(0, 0, 61, '#E4573D');
  }
  /* o: { level(id), next, owned:Set, ready:0..1 } */
  function draw(o) {
    const D = window.DISTRICTS, slots = [], labels = [];
    D.forEach(d => { const g = ISLES[d.id]; window.TOPICS.filter(t => t.d === d.id).forEach((t, i) => { const c = i % g.c, r = Math.floor(i / g.c), a = (c - (g.c - 1) / 2) * U, b = (r - (g.r - 1) / 2) * U; const [x, y] = P(a, b, 0).split(',').map(Number); slots.push({ t, x: g.x + x, y: g.y + y, col: d.color }); }); });
    const waves = [[70, 120], [420, 60], [1000, 70], [1130, 300], [620, 480], [60, 640], [760, 420], [470, 420], [1100, 660], [690, 90], [40, 360]].map(([x, y]) => `<path d="M${x} ${y}q8-6 16 0t16 0" class="ripple"/>`).join('');
    const bridge = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#7A5434" stroke-width="17"/><path d="M${x1} ${y1 - 3}L${x2} ${y2 - 3}" stroke="#D9B27C" stroke-width="13"/><path d="M${x1} ${y1 - 3}L${x2} ${y2 - 3}" stroke="#B98B5B" stroke-width="13" stroke-dasharray="2 8"/>`;
    const deco = back => DECO.filter(d => o.owned.has(d.id) && !!d.back === back).map(d => d.svg()).join('');
    return `<svg viewBox="0 0 1200 800" class="isle" role="group" aria-label="Deine Insel. Jedes Gebäude ist ein Thema.">
      ${waves}${deco(true)}
      ${bridge(420, 320, 580, 405)}${bridge(830, 285, 630, 405)}${bridge(790, 520, 640, 435)}${bridge(385, 585, 575, 435)}
      ${slab(262, 250, 3, 2, '#8CC47A')}${slab(940, 222, 2, 2, '#8CC47A')}${slab(605, 418, .85, .85, '#A9B7BE')}${slab(925, 588, 3, 1, '#8CC47A')}${slab(290, 622, 2, 2, '#8CC47A')}
      <a href="#pruefung" class="house castle" aria-label="Prüfungsburg"><g transform="translate(605,418)">${castle(o.ready)}<g class="lbl" transform="translate(0,52)"><rect x="-52" y="-13" width="104" height="25" rx="12"/><text y="5" text-anchor="middle">Prüfung</text></g></g></a>
      ${[[42, 236, .8], [330, 356, .9], [500, 236, .7], [940, 142, .8], [1110, 210, .7], [822, 534, .7], [1040, 668, .8], [290, 540, .8], [306, 706, .9], [112, 612, .7]].map(([x, y, k]) => `<g transform="translate(${x},${y})">${tree(0, 0, k)}</g>`).join('')}
      ${slots.sort((a, b) => a.y - b.y).map(s => { const L = o.level(s.t.id), nx = o.next === s.t.id; const short = s.t.house; const w = short.length * 7.6 + 20;
        const lab = `<g class="lbl" transform="translate(${f1(s.x)},${f1(s.y + 32)})">${L ? `<rect x="${-w / 2}" y="-11" width="${w}" height="21" rx="10"/><text y="4" text-anchor="middle">${short}</text>${[0, 1, 2].map(i => `<circle cx="${(i - 1) * 10}" cy="11" r="3.8" fill="${i < L ? s.col : '#D3E2E7'}" stroke="#fff" stroke-width="1.4"/>`).join('')}` : ''}</g>${nx ? `<g transform="translate(${f1(s.x)},${f1(s.y)})"><g class="pin"><path d="M0 ${L ? -78 : -42}l-13-17a16 16 0 1 1 26 0z" fill="#E4573D"/><circle cy="${L ? -104 : -68}" r="6" fill="#fff"/></g></g>` : ''}`; labels.push(lab);
        return `<a href="#thema-${s.t.id}" class="house ${nx ? 'next' : ''}" aria-label="${s.t.nr} ${s.t.name}, Stufe ${L} von 3"><g transform="translate(${f1(s.x)},${f1(s.y)})"><ellipse cy="-8" rx="42" ry="44" fill="transparent"/>${L ? HOUSES[s.t.id](L) : plot(s.t.nr)}</g></a>`; }).join('')}
      <g pointer-events="none">${labels.join('')}</g>${deco(false)}</svg>`;
  }
  const single = (id, L) => `<svg viewBox="-60 -110 120 155" class="one" aria-hidden="true">${L ? HOUSES[id](L) : plot(window.TOPICS.find(t => t.id === id).nr)}</svg>`;
  window.ISLAND = { draw, single, DECO, HOUSES };
})();

// Structure: walls, slabs, stairs, lift, doors, parking level and surroundings.
const OPEN = []; // every opening in feet, used by skirting and tile linings
function panel(m, x0, z0, x1, z1, y0, y1, ops, hit) { // a wall with holes in it
  const along = x1 - x0 > z1 - z0, a0 = along ? x0 : z0, a1 = along ? x1 : z1;
  const seg = (a, b, lo, hi) => { if (b - a < .01 || hi - lo < .01) return; const r = along ? [a, z0, b, z1] : [x0, a, x1, b]; box(m, r[0], lo, r[1], r[2], hi, r[3]); if (hit) solid(...r, lo, hi); };
  let p = a0;
  for (const [a, b, lo, hi] of [...ops].sort((q, w) => q[0] - w[0])) { const A = Math.max(a, a0), B = Math.min(b, a1); if (B <= A) continue; seg(p, A, y0, y1); seg(A, B, y0, Math.min(y1, lo)); seg(A, B, Math.max(y0, hi), y1); p = B; }
  seg(p, a1, y0, y1);
}
const lift3 = (ops, y) => ops.map(o => [o[0], o[1], o[2] + y, o[3] + y, o[4]]);
function lining(r, side, y0, y1, m, t = .05, out = false, trim = 0) { // thin skin on one side of a room, cut around openings
  const [x0, z0, x1, z1] = r, s = out ? -1 : 1, v = side === 'l' || side === 'r', line = { l: x0, r: x1, t: z0, b: z1 }[side], dir = (side === 'l' || side === 't' ? 1 : -1) * s;
  const ops = OPEN.filter(o => o.v === v && line > o.c0 - .3 && line < o.c1 + .3).map(o => [o.a - trim, o.b + trim, o.lo, o.hi]);
  const p = Math.min(line, line + dir * t), q = Math.max(line, line + dir * t);
  v ? panel(m, p, z0, q, z1, y0, y1, ops) : panel(m, x0, p, x1, q, y0, y1, ops);
}
function windowUnit(v, c0, c1, a, b, lo, hi, vent, front) {
  const c = (c0 + c1) / 2, B = (m, p, q, y0, y1, w = .12) => v ? box(m, c - w, y0, p, c + w, y1, q) : box(m, p, y0, c - w, q, y1, c + w);
  B('teak', a, a + .14, lo, hi); B('teak', b - .14, b, lo, hi); B('teak', a, b, lo, lo + .14); B('teak', a, b, hi - .14, hi);
  const n = Math.max(1, Math.round((b - a) / 1.55)); for (let i = 1; i < n; i++) B('teak', a + (b - a) * i / n - .05, a + (b - a) * i / n + .05, lo, hi, .08);
  B('glass', a, b, lo, hi, .015);
  const o = front * (Math.abs(c1 - c0) / 2 - .1); if (!o) return; // safety grill on the outer face
  for (let y = lo + .4; y < hi - .2; y += .42) v ? rod('dark', [c + o, y, a], [c + o, y, b], .022) : rod('dark', [a, y, c + o], [b, y, c + o], .022);
}
const RAILC = 'steel';
function rail(x0, z0, x1, z1, y, glass) { // hand rail, glass or bars
  rod(RAILC, [x0, y + 3.5, z0], [x1, y + 3.5, z1], .09); const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / (glass ? 4 : .42)));
  for (let i = 0; i <= n; i++) { const t = i / n; rod(glass ? RAILC : 'dark', [x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t], [x0 + (x1 - x0) * t, y + 3.5, z0 + (z1 - z0) * t], glass ? .06 : .028); }
  if (glass) box('glass', Math.min(x0, x1) - .02, y + .25, Math.min(z0, z1) - .02, Math.max(x0, x1) + .02, y + 3.3, Math.max(z0, z1) + .02);
  solid(Math.min(x0, x1) - .05, Math.min(z0, z1) - .05, Math.max(x0, x1) + .05, Math.max(z0, z1) + .05, y, y + 3.6);
}
const SLAB = [[1, 1, 23.5, 18.5], [23.5, 13.05, 25.9, 18.5], [25.9, 13.97, 28.5, 18.5], [1, 18.5, 18.35, 22.5], [23.4, 18.5, 28.5, 22.5], [1, 22.5, 28.5, END]];
const RUN = 11 / 12, LZ = 4.8, SX = 25.9; // tread depth, landing edge, line between the two flights
const movers = []; // doors
{
  // ---------- first floor walls ----------
  cur = 'F';
  for (const [x0, z0, x1, z1, ops] of WALLS) {
    const v = z1 - z0 > x1 - x0; panel('wall', x0, z0, x1, z1, FF, TF - .5, lift3(ops, FF), true);
    for (const [a, b, lo, hi, kind] of ops) {
      const c0 = v ? x0 : z0, c1 = v ? x1 : z1; OPEN.push({ v, c0, c1, a, b, lo: lo + FF, hi: hi + FF, kind });
      if (kind === 'win') { windowUnit(v, c0, c1, a, b, lo + FF, hi + FF, lo > 4, x0 === 1 ? -1 : z0 === 1 ? -1 : x0 === 23.4 ? 1 : 0); solid(...(v ? [c0, a, c1, b] : [a, c0, b, c1]), FF, FF + 8);
        if (x0 === 1) box('ext', .35, hi + FF, a - .4, 1, hi + FF + .3, b + .4); else if (z0 === 1) box('ext', a - .4, hi + FF, .35, b + .4, hi + FF + .3, 1); // chajja
      } else if (kind === 'door') { const m = x0 === 23.4 ? 'walnut' : 'teak', e = .04, f = (p, q, y0, y1) => v ? box(m, c0 - e, y0, p, c1 + e, y1, q) : box(m, p, y0, c0 - e, q, y1, c1 + e); f(a - .02, a + .1, FF, FF + HEAD); f(b - .1, b + .02, FF, FF + HEAD); f(a, b, FF + HEAD - .1, FF + HEAD + .06); }
    }
  }
  for (const c of COLUMNS) { box('wall', c[0], FF, c[1], c[2], TF - .5, c[3]); solid(...c, FF, TF); }
  // ---------- lift shaft on both levels ----------
  for (const [g, y] of [['G', 0], ['F', FF]]) { cur = g; for (const [x0, z0, x1, z1, ops] of SHAFT) panel(g === 'G' ? 'ext' : 'wall', x0, z0, x1, z1, y, y + 10 + (g === 'G' ? .5 : 0), lift3(ops, y), true);
    box('steel', 24.08, y, 18.75, 24.14, y + 7.15, 18.92); box('steel', 24.08, y, 22.08, 24.14, y + 7.15, 22.25); box('steel', 24.08, y + 7, 18.75, 24.14, y + 7.2, 22.25); box('dark', 24.1, y + 3.4, 22.5, 24.15, y + 4.2, 22.8); ball('red', 24.15, y + 3.95, 22.65, .06); }
  cur = 'F';
  for (const o of OPEN.concat()) void o;
  OPEN.push({ v: true, c0: 23.4, c1: 24.1, a: 18.9, b: 22.1, lo: FF, hi: FF + HEAD });
  // ---------- slabs ----------
  for (const s of SLAB) { cur = 'F'; box('ceil', s[0], FF - .5, s[1], s[2], FF - .02, s[3]); box('vit', s[0], FF - .02, s[1], s[2], FF, s[3]); cur = 'C'; box('ceil', s[0], TF - .5, s[1], s[2], TF - .02, s[3]); cur = 'T'; box('deck', s[0], TF - .02, s[1], s[2], TF, s[3]); }
  // edge band and perimeter beams, both on the boundary only
  cur = 'F'; for (const b of [[.94, 1, 1.02, END], [28.48, 14, 28.56, END], [1, .94, 23.5, 1.02], [1, END - .02, 28.5, END + .06]]) box('terra', b[0], FF - .55, b[1], b[2], FF + .05, b[3]);
  cur = 'G'; for (const b of [[1, 1, 1.75, END], [1.75, 1, 23.5, 1.75], [1.75, 41.25, 28.5, 42], [1.75, END - .75, 28.5, END], [27.72, 42, 28.5, END - .75]]) box('ceil', b[0], FF - 1.75, b[1], b[2], FF - .5, b[3]);
  // ---------- floor finishes ----------
  cur = 'F'; const fl = (m, id, y = .03) => { const r = ROOMS.find(q => q.id === id).r; box(m, r[0], FF, r[1], r[2], FF + y, r[3]); };
  box('wood', 1.75, FF, 1.75, 12.25, FF + .03, 14.4); box('wood', 1.75, FF, 14.4, 8.87, FF + .03, 17.75); fl('wood', 'bed2');
  for (const i of ['toi1', 'toi2', 'ctoi']) fl('slate', i, .02); for (const i of ['util', 'balc', 'bal2']) fl('deck', i); box('stone', 24.1, FF, 23.25, 28.5, FF + .02, 46); box('stone', 23.5, FF, 13.97, 28.5, FF + .02, 17.75); box('stone', 24.1, FF, 17.75, 28.5, FF + .02, 23.25);
  // ---------- skirting, tiled toilets, colour walls ----------
  const R = id => ROOMS.find(q => q.id === id).r;
  for (const s of 'lrtb') lining(R('bed2'), s, FF, FF + .32, 'white', .06); lining([10.4, 32.25, 23.4, 42.24], 'l', FF, FF + .32, 'white', .06); lining([10.4, 28.65, 23.4, 42.24], 'b', FF, FF + .32, 'white', .06); for (const s of 'rt') lining([13.6, 23.25, 23.4, 42.24], s, FF, FF + .32, 'white', .06);
  for (const s of 'lt') lining(R('bed1'), s, FF, FF + .32, 'white', .06); lining([1.75, 1.75, 12.25, 14.4], 'r', FF, FF + .32, 'white', .06);
  for (const [id, m, acc] of [['toi1', 'tileB', 'l'], ['toi2', 'tileT', 'l'], ['ctoi', 'tileB', 'r']]) for (const s of 'lrtb') lining(R(id), s, FF, FF + 7.5, s === acc ? m : 'tile', .04);
  lining([1.75, 3.75, 12.25, 17.75], 'l', FF + .32, TF - .5, 'sage', .03); lining(R('bed2'), 'l', FF + .32, TF - .5, 'blue', .03); lining([13.6, 23.25, 23.4, 42.24], 't', FF + .32, TF - .5, 'ochre', .03);
  lining([1.75, 32.25, 9.97, 41.26], 'l', FF + 2.85, FF + 7, 'tile', .04); lining([1.75, 32.25, 7, 41.26], 'b', FF + 2.85, FF + 5, 'tile', .04); lining([1.75, 23.25, 8.87, 32], 't', FF + 2.75, FF + 6.5, 'tileT', .04);
  // outside paint
  lining([1, 1, 28.5, 42], 'l', FF, TF - .5, 'ext', .04, true); lining([1, 1, 19.1, 42], 't', FF, TF - .5, 'ext', .04, true); lining([1, 23.25, 24.1, 42.65], 'r', FF, TF - .5, 'ext', .04, true); lining([10.4, 1, 24.1, 42.65], 'b', FF, TF - .5, 'terra', .04, true);
  // ---------- balconies, utility, corridor edges ----------
  rail(19.1, 1.15, 22, 1.15, FF, true); rail(10.45, 45.75, 23.8, 45.75, FF, true);
  box('ext', 23.75, FF, 42.65, 24.1, FF + 3.5, 46); solid(23.75, 42.65, 24.1, 46, FF, FF + 3.5);
  const para = (x0, z0, x1, z1, y = FF, h = 3.4) => { box('ext', x0, y, z0, x1, y + h, z1); box('stone', x0 - .06, y + h, z0 - .06, x1 + .06, y + h + .14, z1 + .06); solid(x0, z0, x1, z1, y, y + h + .2); };
  para(1, 42, 1.35, 46); para(1.35, 45.65, 9.97, 46); para(28.15, 23.25, 28.5, END - .35);
  // open space beyond the utility and balcony: paved, low walls round it, reached from the end of the corridor
  box('deck', 1, FF, 46, 28.5, FF + .03, END); para(1, 47.5, 1.35, 56, FF, 3); para(1.75, END - .35, 27.72, END);
  cur = 'C'; for (const x of [6, 15, 24]) { cyl('lamp', x, TF - .54, 52, .22, .03); cyl('white', x, TF - .52, 52, .3, .02); } cur = 'F'; para(28.15, 14, 28.5, 23.25);
  for (let x = 1.5; x < 9.8; x += .38) rod('dark', [x, FF + 3.5, 45.83], [x, TF - .5, 45.83], .025); // utility grill
  for (let y = 5; y < 10; y += 1.6) rod('dark', [1.2, FF + y, 45.83], [9.97, FF + y, 45.83], .035);
  // ---------- stairs, one pair of flights per level ----------
  for (const [g, b] of [['G', 0], ['F', FF]]) {
    cur = g;
    for (let i = 0; i < 9; i++) { const y = b + .5 * (i + 1), z = 13.05 - i * RUN; box('stone', 23.55, y - .95, z - RUN, SX - .12, y - .1, z); box('granite', 23.55, y - .1, z - RUN, SX - .12, y, z + .08); }
    box('stone', 23.55, b + 4.5, 1, 28.45, b + 4.9, LZ); box('granite', 23.55, b + 4.9, 1, 28.45, b + 5, LZ);
    for (let i = 0; i < 10; i++) { const y = b + 5.5 + .5 * i, z = LZ + i * RUN; box('stone', SX + .12, y - .95, z, 28.45, y - .1, z + RUN); box('granite', SX + .12, y - .1, z - .08, 28.45, y, z + RUN); }
    rod('steel', [SX - .1, b + 3.6, 13.05], [SX - .1, b + 8.1, LZ], .07); rod('steel', [SX + .1, b + 8.3, LZ], [SX + .1, b + 13.8, 13.97], .07);
    for (let i = 0; i < 9; i++) { const z = 13.05 - (i + .5) * RUN; rod('dark', [SX - .1, b + .5 * (i + 1), z], [SX - .1, b + 3.85 + .5 * i, z], .035); }
    for (let i = 0; i < 10; i++) { const z = LZ + (i + .5) * RUN; rod('dark', [SX + .1, b + 5.5 + .5 * i, z], [SX + .1, b + 8.55 + .55 * i, z], .035); }
    for (let z = 1.2; z < 13.95; z += .55) box('teak', 28.42, b, z, 28.52, b + 10.5, z + .22); for (let x = 23.6; x < 28.4; x += .55) box('teak', x, b, .98, x + .22, b + 10.5, 1.08);
  }
  cur = 'G'; for (let z = 1.2; z < 12.8; z += .55) box('teak', 23.4, 0, z, 23.5, FF - .5, z + .22);
  solid(SX - .12, LZ, SX + .12, 13.2, -1, TF + 3.5); solid(28.4, 1, 28.5, 14, -1, TF + 4); solid(23.5, .9, 28.5, 1.05, -1, TF + 4); solid(23.35, 1, 23.52, 12.9, -1, TF + 4);
  box('ext', SX + .1, 0, 9.3, 28.45, 6.5, 9.5); box('teak', 26.4, 0, 9.5, 28, 6, 9.56); solid(SX, 1, 28.5, 9.55, -1, 3); // under-stair store
  // ---------- terrace ----------
  cur = 'T'; para(1, 1, 1.35, END, TF); para(1.35, 1, 23.5, 1.35, TF); para(1.35, END - .35, 28.5, END, TF); para(28.15, 14, 28.5, END - .35, TF); rail(23.45, 1.2, 23.45, 13.1, TF); rail(23.45, 13.12, SX, 13.12, TF);
  for (const c of [[23.5, 1], [28.1, 1], [23.5, 13.9], [28.1, 13.9]]) { box('ext', c[0], TF, c[1], c[0] + .4, TF + 8.6, c[1] + .4); solid(c[0], c[1], c[0] + .4, c[1] + .4, TF, TF + 8); } box('ceil', 23.42, TF + 8.6, .3, 29, TF + 9, 15);
  box('ext', 17.6, TF, 17.75, 24.1, TF + 8.7, 23.25); box('stone', 17.3, TF + 8.7, 17.45, 24.4, TF + 9, 23.55); solid(17.6, 17.75, 24.1, 23.25, TF, TF + 9); // lift room, stair roof and sit-out all finish 9 ft up
  cyl('dark', 6, TF + 1.5, 6, 2.2, 4.5); cyl('dark', 6, TF + 6, 6, 2.2, .5, 1.1); for (const [x, z] of [[4.7, 4.7], [7.3, 4.7], [4.7, 7.3], [7.3, 7.3]]) box('conc', x - .3, TF, z - .3, x + .3, TF + 1.5, z + .3); solid(3.8, 3.8, 8.2, 8.2, TF, TF + 6);
  // evening sit-out: L-shaped tin shed along the stair railing and the back parapet, granite bench following the same L
  { const top = x => TF + 8 + (x - 12.8) * .087, tilt = Math.atan(.087), ARMS = [[17.4, 23.35, .7, 13.5], [12.5, 17.4, .7, 7.0]]; // one plane, falling away from the stairs
    for (const [a, b, c, d] of ARMS) { const L = (b - a) / Math.cos(tilt), x = (a + b) / 2, y = top(x); put(new T.BoxGeometry(L, .05, d - c), 'tin', x, y + .16, (c + d) / 2, 0, 0, tilt); for (let z = c + .12; z < d; z += .42) put(new T.CylinderGeometry(.09, .09, L, 6), 'tin', x, y + .2, z, 0, 0, tilt - Math.PI / 2); }
    const POSTS = [[23.15, 1.6], [23.15, 12.85], [17.6, 12.85], [17.6, 6.75], [12.95, 6.75], [12.95, 1.6]];
    for (const [x, z] of POSTS) { box('dark', x - .13, TF, z - .13, x + .13, top(x), z + .13); box('dark', x - .28, TF, z - .28, x + .28, TF + .06, z + .28); solid(x - .15, z - .15, x + .15, z + .15, TF, TF + 8); }
    POSTS.forEach(([x, z], i) => { const [u, w] = POSTS[(i + 1) % 6]; rod('dark', [x, top(x) + .04, z], [u, top(u) + .04, w], .11); }); rod('dark', [17.6, top(17.6) + .04, 1.6], [17.6, top(17.6) + .04, 6.75], .09); for (const z of [4.2, 9.8]) rod('dark', [17.6, top(17.6) + .04, z], [23.15, top(23.15) + .04, z], .07);
    // solar: four 5.65 x 3.72 ft panels (about 410 W each) on rails, flush with the roof, which falls to the south
    for (const [x, z, w, d] of [[20.4, 2.95, 5.65, 3.72], [20.4, 6.8, 5.65, 3.72], [20.4, 10.65, 5.65, 3.72], [15.05, 3.8, 3.72, 5.65]]) { const y = top(x) + .52; put(new T.BoxGeometry(w, .11, d), 'steel', x, y, z, 0, 0, tilt); put(new T.BoxGeometry(w - .14, .02, d - .14), 'solar', x, y + .062, z, 0, 0, tilt); }
    for (const [x, c, d] of [[18.7, .9, 12.7], [22.1, .9, 12.7], [14, .9, 6.7], [16.1, .9, 6.7]]) rod('steel', [x, top(x) + .38, c], [x, top(x) + .38, d], .06);
    box('white', 19.3, TF + 3.6, 17.42, 20.5, TF + 5.4, 17.75); box('dark', 19.6, TF + 4.7, 17.4, 20.2, TF + 5.1, 17.43); rod('dark', [17.6, top(17.6) + .1, 12.95], [19.9, TF + 8.2, 17.42], .04); rod('dark', [19.9, TF + 8.2, 17.4], [19.9, TF + 5.4, 17.4], .04); // inverter on the lift room wall
    for (const [a, b, c, d] of [[21.5, 23.2, 1.4, 8.4], [16.2, 21.5, 1.4, 3.1]]) { box('granite', a, TF + 1.45, c, b, TF + 1.62, d); solid(a, c, b, d, TF, TF + 1.7); }
    for (const [a, b, c, d] of [[21.75, 23.1, 1.5, 1.9], [21.75, 23.1, 4.7, 5.1], [21.75, 23.1, 7.8, 8.2], [16.4, 16.8, 1.5, 2.95], [19, 19.4, 1.5, 2.95]]) box('ext', a, TF, c, b, TF + 1.45, d);
    rod('dark', [20.3, top(20.3), 10.4], [20.3, TF + 7.75, 10.4], .025); cyl('brass', 20.3, TF + 7.6, 10.4, .1, .2, .07); ball('bulb', 20.3, TF + 7.42, 10.4, .22); }
  // small hand-wash area beside the sit-out, fed from the water tank
  box('slate', 9.2, TF, 1.35, 12.4, TF + .05, 4.4); for (const [a, b, c, d] of [[9.2, 12.4, 4.4, 4.55], [9.05, 9.2, 1.35, 4.55], [12.4, 12.55, 1.9, 4.55]]) box('stone', a, TF, c, b, TF + .22, d); cyl('steel', 11.9, TF + .05, 3.9, .18, .02);
  box('ext', 9.6, TF, 1.4, 9.95, TF + 2.55, 2.95); box('ext', 11.65, TF, 1.4, 12, TF + 2.55, 2.95); box('granite', 9.5, TF + 2.55, 1.36, 12.1, TF + 2.7, 3.05); box('tileB', 9.5, TF + 2.7, 1.36, 12.1, TF + 3.5, 1.4); solid(9.5, 1.35, 12.1, 3.05, TF, TF + 2.8);
  put(new T.CylinderGeometry(.66, .44, .42, 28), 'ceramic', 10.8, TF + 2.92, 2.3); cyl('steel', 10.8, TF + 3.09, 2.3, .1, .05); cyl('dark', 10.8, TF + 2.05, 2.3, .07, .5); cyl('dark', 10.8, TF, 2.3, .07, 2.05);
  rod('steel', [10.8, TF + 2.7, 1.55], [10.8, TF + 3.75, 1.55], .06); rod('steel', [10.8, TF + 3.73, 1.55], [10.8, TF + 3.6, 2.15], .05); rod('steel', [10.62, TF + 3.45, 1.55], [10.98, TF + 3.45, 1.55], .045); box('white', 11.6, TF + 2.7, 1.6, 11.95, TF + 2.85, 1.85);
  rod('white', [7.6, TF + 1.75, 4.8], [8.7, TF + 1.75, 4.8], .06); rod('white', [8.7, TF + 1.75, 4.8], [8.7, TF + .12, 4.8], .06); rod('white', [8.7, TF + .12, 4.8], [8.7, TF + .12, 1.5], .06); rod('white', [8.7, TF + .12, 1.5], [9.75, TF + .3, 1.5], .06); // pipe from the tank
  rod('steel', [12.08, TF + 2.35, 1.7], [12.08, TF + 2.35, 2.7], .035); box('linen', 12.05, TF + 1.2, 1.85, 12.13, TF + 2.37, 2.55); // towel
  // floor-level wash area in the north-east corner: tiled wet floor with a kerb, low tap and drain, no basin
  box('slate', 23.6, TF, 52.3, 28.15, TF + .05, 57.15); box('stone', 23.3, TF, 52, 28.15, TF + .4, 52.3); box('stone', 23.3, TF, 52.3, 23.6, TF + .4, 57.15);
  box('tile', 28.11, TF + .05, 52, 28.15, TF + 3.1, 57.15); box('tile', 23.3, TF + .05, 57.11, 28.11, TF + 3.1, 57.15); box('tileB', 28.1, TF + 3.1, 52, 28.15, TF + 3.35, 57.15); box('tileB', 23.3, TF + 3.1, 57.1, 28.1, TF + 3.35, 57.15);
  rod('steel', [25.9, TF + 1.6, 57.12], [25.9, TF + 1.6, 56.6], .06); rod('steel', [25.9, TF + 1.6, 56.62], [25.9, TF + 1.38, 56.55], .055); rod('steel', [25.72, TF + 1.76, 56.8], [26.08, TF + 1.76, 56.8], .045); rod('steel', [25.9, TF + 1.6, 56.8], [25.9, TF + 1.76, 56.8], .035);
  cyl('steel', 27.5, TF + .05, 56.5, .22, .02); cyl('indigo', 25.9, TF + .05, 56.05, .42, 1, .52); rod('steel', [25.42, TF + 1.02, 56.05], [25.9, TF + 1.42, 56.05], .02); rod('steel', [26.38, TF + 1.02, 56.05], [25.9, TF + 1.42, 56.05], .02); cyl('rust', 26.9, TF + .05, 55.4, .17, .32, .2);
  for (const [a, b] of [[[4, 1.7, 6], [1.55, 1.7, 6]], [[1.55, 1.7, 6], [1.55, .25, 6]], [[1.55, .25, 6], [1.55, .25, 56.95]], [[1.55, .25, 56.95], [23.2, .25, 56.95]], [[23.2, .25, 56.95], [23.2, .6, 56.95]], [[23.2, .6, 56.95], [25.6, .6, 57.05]], [[25.6, .6, 57.05], [25.6, 1.6, 57.05]], [[25.6, 1.6, 57.05], [25.9, 1.6, 57.05]]]) rod('white', [a[0], TF + a[1], a[2]], [b[0], TF + b[1], b[2]], .055); // pipe from the tank, along the parapet
  // ---------- ground: open parking, columns on the boundary ----------
  cur = 'G'; box('paver', 0, -.3, 0, 30, 0, END); for (const c of COLUMNS) { box('ext', c[0], 0, c[1], c[2], FF - .5, c[3]); box('yellow', c[0] - .02, .6, c[1] - .02, c[2] + .02, 1.3, c[3] + .02); box('dark', c[0] - .02, 1.3, c[1] - .02, c[2] + .02, 2, c[3] + .02); solid(...c, -1, FF); blob(...c, .02); }
  for (const w of [[-.35, -.35, 0, END + .35], [0, END, GATE, END + .35], [0, -.35, 30, 0], [30, -.35, 30.35, END]]) { box('ext', w[0], 0, w[1], w[2], 4.6, w[3]); box('terra', w[0] - .08, 4.6, w[1] - .08, w[2] + .08, 4.85, w[3] + .08); solid(...w, -1, 8); }
  for (const [x, z] of [[-.45, END - .3], [GATE - .3, END - .2], [29.7, END - .8]]) { box('ext', x, 0, z, x + .75, 6, z + .8); box('terra', x - .1, 6, z - .1, x + .85, 6.25, z + .9); }
  for (const x of [1.9, 9.5, 18.3]) box('yellow', x, .005, 26, x + .15, .015, 40);
  for (const [x, z] of [[8, 10], [8, 30], [14, 38], [20, 30], [26, 32]]) { box('white', x - 1.6, 9.8, z - .18, x + 1.6, 9.95, z + .18); box('lamp', x - 1.5, 9.76, z - .1, x + 1.5, 9.8, z + .1); }
  // ---------- watchman's room: one room, cot at the back, L-shaped kitchen counter on the east side ----------
  cur = 'G'; const small = (list, m) => { for (const [x0, z0, x1, z1, ops] of list) { const v = z1 - z0 > x1 - x0; panel(m, x0, z0, x1, z1, 0, FF - .5, ops, true); for (const [a, b, lo, hi, kind] of ops) if (kind === 'win') { windowUnit(true, x0, x1, a, b, lo, hi, true, -1); solid(x0, a, x1, b, 0, 8); } else for (const [p, q, u, h] of [[a - .02, a + .1, 0, HEAD], [b - .1, b + .02, 0, HEAD], [a, b, HEAD - .1, HEAD + .06]]) v ? box('teak', x0 - .04, u, p, x1 + .04, h, q) : box('teak', p, u, z0 - .04, q, h, z1 + .04); } };
  const w0 = SOLIDS.length; at(WX, 0, 0, 0, () => { small(WATCH, 'wall');
  box('ext', .96, 0, 1, 1, FF - .5, 13); box('ext', 10.5, 0, 1, 10.54, FF - .5, 13); box('ext', 1, 0, 13, 7, FF - .5, 13.04); box('ext', 9.7, 0, 13, 10.54, FF - .5, 13.04); box('ext', 7, HEAD, 13, 9.7, FF - .5, 13.04);
  box('vit', 1.75, 0, 1.75, 10, .03, 12.5); box('white', 5, FF - .62, 6.8, 7, FF - .5, 7.2); box('lamp', 5.1, FF - .66, 6.88, 6.9, FF - .62, 7.12);
  // counter: long side on the east wall, short side turning along the south wall; tiles behind
  for (const [a, b, c, d] of [[1.8, 10.6, 6.6, 12.45], [1.8, 7.4, 3.6, 10.6]]) box('oak', a, .3, b, c, 2.65, d); box('granite', 1.75, 2.65, 10.45, 6.75, 2.8, 12.5); box('granite', 1.75, 2.65, 7.25, 3.75, 2.8, 10.45);
  box('tile', 1.75, 2.8, 12.46, 6.75, 4.8, 12.5); box('tile', 1.75, 2.8, 7.25, 1.79, 4.8, 12.5); for (const x of [4.9, 5.75]) box('dark', x - .015, .4, 10.585, x + .015, 2.6, 10.61); box('dark', 3.59, .4, 8.98, 3.615, 2.6, 9.01);
  solid(1.75, 10.45, 6.75, 12.5, 0, 2.9); solid(1.75, 7.25, 3.75, 10.45, 0, 2.9);
  box('black', 4.6, 2.8, 10.9, 6.3, 2.88, 12.1); for (const x of [5, 5.9]) { cyl('dark', x, 2.88, 11.5, .3, .07); } cyl('steel', 5, 2.95, 11.5, .4, .45); box('steel', 2.1, 2.79, 7.9, 3.4, 2.82, 9.3); box('dark', 2.25, 2.815, 8.05, 3.25, 2.825, 9.15); rod('steel', [1.95, 2.8, 8.6], [1.95, 3.6, 8.6], .05); rod('steel', [1.95, 3.58, 8.6], [2.5, 3.5, 8.6], .045);
  for (let i = 0; i < 4; i++) cyl(['ceramic', 'brass', 'rust', 'steel'][i], 2.3 + i * .42, 2.8, 12.1, .16, .45); box('oak', 2, 5.4, 11.7, 6.4, 5.52, 12.45); for (let i = 0; i < 7; i++) cyl(['steel', 'ceramic', 'brass'][i % 3], 2.4 + i * .58, 5.52, 12.1, .2, .4 + (i % 3) * .12);
  // cot along the back wall, trunk and stool
  box('walnut', 2, 1.1, 1.95, 8, 1.4, 4.7); for (const x of [2.15, 7.85]) for (const z of [2.1, 4.55]) rod('walnut', [x, 0, z], [x, 1.2, z], .11); soft('indigo', 2.05, 1.35, 2, 7.95, 1.85, 4.65, .15); soft('white', 2.15, 1.8, 2.3, 3.5, 2.2, 4.35, .18); solid(2, 1.9, 8, 4.75, 0, 1.9); blob(2 + WX, 1.9, 8 + WX, 4.75, .04);
  box('sage', 1.85, 0, 5.2, 3.3, 1.5, 6.9); solid(1.8, 5.2, 3.3, 6.9, 0, 1.5); cyl('teak', 6.2, 1.35, 8.2, .6, .12); for (const [a, b] of [[-.35, -.35], [.35, -.35], [-.35, .35], [.35, .35]]) rod('teak', [6.2 + a, 0, 8.2 + b], [6.2 + a * .8, 1.4, 8.2 + b * .8], .06); solid(5.6, 7.6, 6.8, 8.8, 0, 1.5);
  }); for (const q of SOLIDS.slice(w0)) { q[0] += WX; q[2] += WX; }
  // toilet against the west wall, beside the room: tiled, commode, wash basin, tap and bucket
  small(WTOI, 'ext'); box('slate', 8.85, 0, 1.75, 13.85, .03, 6); box('tileB', 8.85, 0, 1.75, 8.89, 6.4, 6); box('tile', 8.89, 0, 1.75, 13.85, 7, 1.79); box('tile', 13.81, 0, 1.79, 13.85, 7, 6); box('tile', 8.89, 0, 5.96, 10.6, 7, 6);
  at(8.92, .03, 3.1, 0, () => { box('ceramic', 0, 0, -.7, .35, 3.2, .7); soft('ceramic', .35, .5, -.55, 1.7, 1.25, .55, .4); put(new T.CylinderGeometry(.62, .5, .14, 28).scale(1.35, 1, 1), 'white', 1.12, 1.32, 0); }); solid(8.9, 2.4, 10.8, 3.8, 0, 1.5);
  put(new T.CylinderGeometry(.6, .35, .5, 28), 'ceramic', 13.1, 2.75, 2.45); cyl('steel', 13.1, 0, 2.45, .06, 2.5); rod('steel', [13.1, 3, 1.85], [13.1, 3.4, 1.85], .05); rod('steel', [13.1, 3.4, 1.85], [13.1, 3.3, 2.25], .045); solid(12.5, 1.8, 13.8, 3.05, 0, 3); box('mirror', 12.65, 4, 1.79, 13.55, 5.4, 1.81);
  rod('steel', [8.89, 2, 5.3], [9.25, 2, 5.3], .05); cyl('indigo', 9.4, .03, 5.3, .42, .95, .5); box('white', 10.9, FF - .62, 3.8, 11.9, FF - .5, 4.2); box('lamp', 11, FF - .66, 3.88, 11.8, FF - .62, 4.12);
  // ---------- surroundings, traced from the satellite view ----------
  // Traced points are map pixels from the owner's pin (px east, py south, 0.4672 ft each). The house keeps its own axes:
  // x runs north, z runs east, and the building sits 6.5 degrees off the map grid, so the neighbours are turned to suit it.
  cur = 'X'; const FT = .4672, TILT = .1134, tc = Math.cos(TILT), ts = Math.sin(TILT), A0 = TILT - Math.PI / 2;
  const site = (px, py) => { const a = px + 13, c = py - 10; return [15 + (a * ts - c * tc) * FT, 28.5 + (a * tc + c * ts) * FT]; };
  const slabAlong = (m, p, q, w, lo, hi) => { const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, -Math.atan2(dz, dx), () => box(m, -L / 2, lo, -w / 2, L / 2, hi, w / 2)); };
  const strip = (pts, w, top, m = 'road') => pts.map(p => site(...p)).forEach((p, i, all) => { if (i) slabAlong(m, all[i - 1], p, w, -.4, top); if (i && i < all.length - 1) cyl(m, p[0], -.4, p[1], w / 2, .4 + top - .004); });
  box('earth', -420, -.6, -420, 420, -.32, 420);
  // the dead end road: in from the south past the empty plot, along the whole front of the house, up to the villas' wall
  box('road', -330, -.4, 51, -20, -.06, 65); { const q = new T.Shape(); [[-20, 51], [-.4, 51], [-.4, 47], [0, 47], [0, END], [30, END], [30, 57.8], [20.6, 65], [-20, 65]].forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); q.closePath(); put(new T.ExtrudeGeometry(q, { depth: .3, bevelEnabled: false }), 'road', 0, -.06, 0, Math.PI / 2); } box('paver', -330, -.4, 65, -42, -.02, 68.5); box('paver', -330, -.4, 48.5, -42.5, -.02, 51);
  { // paved strip between the road and the walls across it
    const q = new T.Shape(); [[-42, 50.5], [30, 50.5], [30, 57.8], [15.3, 69.2], [-42, 69.2]].forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); q.closePath(); put(new T.ExtrudeGeometry(q, { depth: .3, bevelEnabled: false }), 'paver', 0, -.1, 0, Math.PI / 2);
    // the land facing the gate belongs to someone: its own ground, walled off from the road
    const o = new T.Shape(); [[-36, 69.2], [15.3, 69.2], [-22, 97.4], [-36, 107]].forEach((p, i) => i ? o.lineTo(...p) : o.moveTo(...p)); o.closePath(); put(new T.ExtrudeGeometry(o, { depth: .3, bevelEnabled: false }), 'soil', 0, -.1, 0, Math.PI / 2); }
  // the empty plot next door, south side
  box('soil', -42, -.5, 0, -.36, -.05, 50.5); for (const [x, z] of [[-41.6, .4], [-41.6, 50], [-41.6, 23], [-21, .4]]) box('stone', x - .3, -.3, z - .3, x + .3, 1.6, z + .3);
  for (let i = 0; i < 46; i++) { const x = -40 + rnd() * 37, z = 2 + rnd() * 42, k = .35 + rnd() * .6; ball(i % 3 ? 'weed' : 'leaf2', x, 0, z, k, 1.3, .7, 1.2); }
  // other roads
  strip([[-150, -460], [-12, -235], [344, 312], [600, 700]], 18, -.05); strip([[344, 160], [184, 242]], 13, -.045); strip([[-150, -210], [-124, -120], [-122, 30], [-140, 190], [-185, 420], [-240, 700]], 16, -.05);
  // boundary walls: villas on the east, apartments on the west
  const wall = (p, q, h) => { slabAlong('ext', site(...p), site(...q), .7, -.3, h); slabAlong('stone', site(...p), site(...q), .95, h, h + .22); };
  wall([1, -102], [161, 165], 6.4); for (const [p, q] of [[[70, -30], [46, -24]], [[46, -24], [31, -.75]], [[31, -.75], [-46, -.75]], [[-46, -.75], [-95, -13]], [[-95, -13], [-150, -24]]]) { slabAlong('conc', p, q, .7, -.3, 9.6); slabAlong('stone', p, q, .95, 9.6, 9.8); }
  // two-storey villas with tiled gable roofs
  const villa = (px, py, flip) => { const [x, z] = site(px + 26, py); at(x, -.3, z, A0 + .566 + (flip ? Math.PI : 0), () => {
    box('villaB', -24, 0, -12.5, 24, 10, 12.5); box('villa', -24, 10, -12.5, 24, 20, 12.5); box('ceil', 11, 20, -12.8, 24.3, 20.7, 12.8);
    const g = new T.Shape(); g.moveTo(-13.8, 0); g.lineTo(0, 6.2); g.lineTo(13.8, 0); g.closePath(); put(new T.ExtrudeGeometry(g, { depth: 35.5, bevelEnabled: false }), 'terra', -24.8, 20, 0, 0, Math.PI / 2);
    for (const y of [3, 13]) { for (const u of [-17, -4, 9]) for (const s of [-1, 1]) { box('white', u - .3, y - .3, s * 12.55 - .1, u + 4.3, y + 4.8, s * 12.55 + .1); box('dark', u, y, s * 12.6 - .12, u + 4, y + 4.5, s * 12.6 + .12); } for (const w of [-8, 4]) { box('white', -24.15, y - .3, w - .3, -23.95, y + 4.8, w + 4.3); box('dark', -24.22, y, w, -23.9, y + 4.5, w + 4); } } }); };
  for (const p of [[-55, -260], [-15, -197], [25, -129], [64, -64], [105, 4], [146, 65], [183, 135], [256, 280], [312, 345], [352, 410]]) villa(...p); for (const p of [[158, -300], [195, -237], [238, -190], [278, -119], [320, -56], [361, 5]]) villa(p[0] + 14, p[1], true);
  // flat-roofed blocks: w runs east to west, d north to south
  const flat = (px, py, w, d, n, r, m) => { const [x, z] = site(px, py), h = n * 10.2; at(x, -.3, z, A0 + r, () => { const a = w / 2, b = d / 2; box(m, -a, 0, -b, a, h, b); for (const s of [-1, 1]) { box('ext', -a - .4, h, s * b - .4, a + .4, h + 3, s * b + .4); box('ext', s * a - .4, h, -b - .4, s * a + .4, h + 3, b + .4); } box('ext', -a * .6, h, -6, -a * .6 + 11, h + 9, 5);
    for (let f = 0; f < n; f++) { const y = f * 10.2 + 3; for (let u = -a + 4; u < a - 6; u += 11) for (const s of [-1, 1]) box('dark', u, y, s * b - .1, u + 5, y + 4.6, s * b + .1); for (let u = -b + 4; u < b - 6; u += 11) for (const s of [-1, 1]) box('dark', s * a - .1, y, u, s * a + .1, y + 4.6, u + 5); if (f && m === 'apt') box('ext', -a - .15, f * 10.2 - .3, -b - .15, a + .15, f * 10.2 + .3, b + .15); } }); };
  for (const p of [[-262, -115, 79, 36], [-255, -20, 85, 36], [-258, 80, 89, 39], [-290, 235, 79, 46], [-320, 350, 85, 43]]) flat(...p, 9, .06, 'apt');
  for (const p of [[-65, 273, 52, 41, 4], [-85, 362, 52, 36, 3], [-110, 452, 52, 39, 4], [112, 318, 59, 39, 3], [82, 408, 49, 36, 4], [192, 455, 59, 56, 4], [104, 178, 31, 36, 2]]) flat(...p, -.12, p[4] % 2 ? 'neigh2' : 'neigh');
  // street light: on the verge across the road, clear of the gateway, arm turned along the road, away from the house (its beam is set up in app.js)
  box('conc', 5.3, -.4, 67.6, 6.7, .5, 68.95); cyl('pole', 6, .4, 68.3, .3, 21.6, .17, 12); rod('pole', [6, 21.6, 68.3], [5.1, 22.75, 67.5], .12); rod('pole', [5.1, 22.75, 67.5], [3.3, 22.95, 65.92], .11);
  at(2.6, 0, 65.3, -.72, () => { box('pole', -1.2, 22.76, -.45, 1.2, 23.08, .45); box('led', -1.05, 22.7, -.35, .7, 22.77, .35); }); box('pole', 5.65, 3.2, 67.85, 6.35, 5, 68.05);
  // low boundary wall round the neighbour across the road, with a gateway on the road side
  // and, in one line with it, the wall of the land facing the gate, up to the villas' wall
  for (const [x0, z0, x1, z1] of [[-78, 69, -52.5, 69.5], [-41, 69, 15.5, 69.5], [-36.5, 69.5, -36, 105], [-78, 69.5, -77.5, 110], [-77.5, 109.5, -40, 110]]) { box('ext', x0, -.3, z0, x1, 4.6, z1); box('terra', x0 - .08, 4.6, z0 - .08, x1 + .08, 4.85, z1 + .08); }
  for (const x of [-52.9, -41.4]) { box('ext', x, -.3, 68.85, x + .8, 6, 69.65); box('terra', x - .1, 6, 68.75, x + .9, 6.25, 69.75); }
  box('neigh', 30.5, -.3, 1, 58, 10, 31); box('ext', 30.4, 10, .6, 58.4, 12.6, 31.4); for (const z of [5, 14, 23]) box('dark', 57.9, 3, z, 58.1, 7.6, z + 5); box('dark', 36, 0, 30.95, 40, 7, 31.1); box('dark', 46, 3, 30.95, 51, 7.6, 31.1);
  // trees: the hedge line on the west, a few among the villas
  const tree = (px, py, s) => hedge(...site(px, py), s), hedge = (x, z, s) => { cyl('trunk', x, -.3, z, .55 * s, 11 * s, .35 * s, 9); for (let i = 0; i < 7; i++) { const a = i * 2.4; ball(i % 2 ? 'leaf' : 'leaf2', x + Math.cos(a) * 3 * s * (i > 0), (11 + i * .9) * s, z + Math.sin(a) * 3 * s * (i > 0), (3.6 - i * .22) * s, 1, .8, 1); } };
  for (const p of [[120, -190, 1], [158, -100, .9], [190, -30, 1], [226, 40, .9], [262, 125, 1.1], [310, 240, 1], [355, 300, .9], [212, -120, .8], [262, -20, 1]]) tree(...p);
  // south of the empty plot: knee-high planting only, so the view from the house's south windows stays open
  for (let i = 0; i < 34; i++) { const [x, z] = site(-86 + rnd() * 74, 138 + rnd() * 80), k = .8 + rnd() * .7; ball(i % 3 ? 'leaf2' : 'weed', x, .1, z, k, 1.3, .8, 1.3); }
  for (let i = 0; i < 10; i++) hedge(38 - i * 11, -6.5 - (i % 2) * 1.5, .62);
  // ---------- soft corner shading ----------
  for (const r of ROOMS) if (r.l === 1 && !['dining', 'kitchen', 'lobby', 'foyer', 'corr'].includes(r.id)) { if (r.id === 'living') { const b = [13.6, 23.25, 23.4, 28.65]; cur = 'F'; edgeShade(r.r, FF + .045, true, .3, [1, 1, 0, 1]); edgeShade(b, FF + .045, true, .3, [0, 1, 1, 0]); cur = 'C'; edgeShade(r.r, TF - .51, false, .22, [1, 1, 0, 1]); edgeShade(b, TF - .51, false, .22, [0, 1, 1, 0]); continue; } cur = 'F'; if (r.id !== 'bed1') edgeShade(r.r, FF + .045, true); cur = 'C'; if (!['util', 'balc', 'bal2', 'bed1'].includes(r.id)) edgeShade(r.r, TF - .51, false, .22); }
}
// ---------- moving parts ----------
for (const up of ['F', 'F2']) for (const [x, z, w, c, o, kind] of DOORS) {
  const g = new T.Group(), m = M[kind ? 'walnut' : 'teak'], leaf = new T.Mesh(new T.BoxGeometry(w - .12, HEAD - .15, .13), m); leaf.position.set(w / 2, HEAD / 2 - .02, 0); g.add(leaf);
  for (const s of [-1, 1]) { const h = new T.Mesh(new T.BoxGeometry(.35, .07, .07), M.brass); h.position.set(w - .4, 3.3, s * .13); g.add(h); for (const [y0, hh] of [[1.6, 2.2], [4.9, 2.6]]) { const p = new T.Mesh(new T.BoxGeometry(w - .8, hh, .03), M[kind ? 'teak' : 'oak']); p.position.set(w / 2, y0, s * .06); g.add(p); } }
  g.position.set(x, FF, z); const ang = d => Math.atan2(-d[1], d[0]); let a = ang(c), b = ang(o) - a; b = Math.atan2(Math.sin(b), Math.cos(b)); g.rotation.y = a; g.moving = true; GR[up].add(g);
  movers.push({ cx: x + c[0] * w / 2, cz: z + c[1] * w / 2, y: up === 'F' ? FF : TF, t: 0, set: t => g.rotation.y = a + b * .95 * t });
}
{ // watchman's door, opening inwards
  const g = new T.Group(), w = 2.7, leaf = new T.Mesh(new T.BoxGeometry(w - .12, HEAD - .15, .13), M.teak); leaf.position.set(-w / 2, HEAD / 2 - .02, 0); g.add(leaf);
  for (const s of [-1, 1]) { const h = new T.Mesh(new T.BoxGeometry(.35, .07, .07), M.brass); h.position.set(-w + .4, 3.3, s * .13); g.add(h); }
  g.position.set(9.7 + WX, 0, 12.75); GR.G.add(g); movers.push({ cx: 8.35 + WX, cz: 12.75, y: 0, t: 0, set: t => g.rotation.y = t * 1.5 });
}
{ // toilet door, opening outwards
  const g = new T.Group(), w = 2.4, leaf = new T.Mesh(new T.BoxGeometry(w - .12, HEAD - .15, .12), M.oak); leaf.position.set(-w / 2, HEAD / 2 - .02, 0); g.add(leaf);
  for (const s of [-1, 1]) { const h = new T.Mesh(new T.BoxGeometry(.35, .07, .07), M.steel); h.position.set(-w + .4, 3.3, s * .12); g.add(h); }
  g.position.set(13, 0, 6.25); GR.G.add(g); movers.push({ cx: 11.8, cz: 6.25, y: 0, t: 0, set: t => g.rotation.y = t * 1.5 });
}
for (const up of ['F', 'F2']) { // four-panel sliding door to the balcony: the middle two panels slide
  const w = 6.05 / 4, mk = x => { const g = new T.Group(); for (const [a, b, c, d] of [[0, w / 2, HEAD, .1], [w, w / 2, 0, 0]]) void 0; const bar = (sx, sy, px, py) => { const q = new T.Mesh(new T.BoxGeometry(sx, sy, .1), M.dark); q.position.set(px, py, 0); g.add(q); }; bar(.13, HEAD, .06, HEAD / 2); bar(.13, HEAD, w - .06, HEAD / 2); bar(w, .13, w / 2, .07); bar(w, .13, w / 2, HEAD - .07); const p = new T.Mesh(new T.PlaneGeometry(w, HEAD), M.glass); p.position.set(w / 2, HEAD / 2, 0); p.renderOrder = 3; g.add(p); g.position.set(x, FF, 42.45); g.moving = true; GR[up].add(g); return g; };
  const p = [0, 1, 2, 3].map(i => mk(13.85 + i * w)); p[0].position.z = p[3].position.z = 42.36; p[1].position.z = p[2].position.z = 42.5;
  movers.push({ cx: 16.9, cz: 42.45, y: up === 'F' ? FF : TF, t: 0, set: t => { p[1].position.x = 13.85 + w - t * w; p[2].position.x = 13.85 + 2 * w + t * w; } });
}
solid(13.85, 42.3, 15.3, 42.6, FF, FF + 7); solid(18.45, 42.3, 19.9, 42.6, FF, FF + 7);
const LIFT = { y: 0, to: 0, open: 0, busy: false, r: [19.5, 18.6, 23.45, 22.4], car: new T.Group(), doors: [] };
{
  const b = (m, x0, y0, z0, x1, y1, z1, p = LIFT.car) => { const q = new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), M[m]); q.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); p.add(q); return q; };
  b('granite', 19.4, -.1, 18.55, 23.5, .02, 22.45); b('white', 19.4, 7.9, 18.55, 23.4, 8, 22.45); b('lamp', 20.5, 7.86, 19.6, 22.3, 7.9, 21.4); b('steel', 19.4, 0, 18.5, 23.4, 8, 18.58); b('steel', 19.4, 0, 22.42, 23.4, 8, 22.5); b('mirror', 19.4, 0, 18.55, 19.48, 8, 22.45); b('brass', 19.6, 3, 18.62, 22.8, 3.08, 18.7); b('dark', 21.6, 3.2, 22.38, 22.2, 4.8, 22.43);
  LIFT.car.moving = true; GR.F.add(LIFT.car); LIFT.car.position.y = 0;
  for (const l of [0, 1, 2]) { const y = LEVEL[Math.min(l, 1)], G = GR[l === 2 ? 'F2' : 'F'], a = b('steel', 23.68, y, 18.9, 23.76, y + 7, 20.5, G), c = b('steel', 23.68, y, 20.5, 23.76, y + 7, 22.1, G); a.moving = c.moving = true; LIFT.doors.push({ a, c, t: 0, l }); }
}
solid(18.35, 18.4, 19.45, 22.6, -1, TF);

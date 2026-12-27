// Second floor only: the extra room built in the front bay, read from the owner's site photo.
// Drawn at first-floor height like everything else; the group it lives in sits one storey up.
{
  const n0 = SOLIDS.length; cur = 'F2';
  for (const [x0, z0, x1, z1, ops] of ROOM2) {
    const v = z1 - z0 > x1 - x0, c0 = v ? x0 : z0, c1 = v ? x1 : z1; panel('wall', x0, z0, x1, z1, FF, TF - .5, lift3(ops, FF), true);
    for (const [a, b, lo, hi, kind] of ops) {
      if (kind === 'win') { windowUnit(v, c0, c1, a, b, lo + FF, hi + FF, false, v ? -1 : 1); solid(...(v ? [c0, a, c1, b] : [a, c0, b, c1]), FF, FF + 8); v ? box('ext', .35, hi + FF, a - .4, 1, hi + FF + .3, b + .4) : box('ext', a - .4, hi + FF, 57.4, b + .4, hi + FF + .3, 58.05); }
      else for (const [p, q, u, h] of [[a - .02, a + .1, 0, HEAD], [b - .1, b + .02, 0, HEAD], [a, b, HEAD - .1, HEAD + .06]]) v ? box('teak', c0 - .04, FF + u, p, c1 + .04, FF + h, q) : box('teak', p, FF + u, c0 - .04, q, FF + h, c1 + .04);
    }
  }
  const [S, , N, E, B] = ROOM2; // outside paint
  panel('ext', S[0] - .03, 47.1, S[0], 57.53, FF, TF - .5, lift3(S[4], FF)); panel('ext', S[0] - .03, 57.53, 20.43, 57.62, FF, TF - .5, lift3(E[4], FF)); panel('ext', 23.8, 47.1, 23.83, 52.6, FF, TF - .5, lift3(N[4], FF)); panel('ext', 20.4, 53, 28.15, 53.03, FF, TF - .5, lift3(B[4], FF)); box('ext', 20.4, FF, 53.03, 20.43, TF - .5, 57.53); box('ext', 23.83, FF, 52.57, 28.15, TF - .5, 52.6); box('ext', 1.75, FF, 47.07, 23.8, TF - .5, 47.1);
  box('wood', 1.75, FF, 47.5, 20, FF + .05, 57.05); box('wood', 20, FF, 47.5, 23.4, FF + .05, 52.6); for (const [a, b, c, d] of [[1.75, 47.5, 23.4, 47.56], [1.75, 56.99, 20, 57.05], [19.94, 52.6, 20, 56.99], [1.75, 47.56, 1.81, 56.99]]) box('white', a, FF, b, c, FF + .35, d);
  // bed, side table, wardrobe, desk
  const own = (x0, z0, x1, z1, h) => { solid(x0, z0, x1, z1, FF, FF + h); blob(x0, z0, x1, z1, FF + .07); }, Y = FF + .05;
  box('walnut', 1.95, Y + .25, 52.6, 8.4, Y + 1, 56.7); soft('greyf', 1.85, Y + .2, 52.5, 2.25, Y + 3.6, 56.8, .15); soft('white', 2.25, Y + .95, 52.66, 8.34, Y + 1.75, 56.64, .2); soft('indigo', 4.4, Y + 1.05, 52.55, 8.45, Y + 1.98, 56.75, .22); soft('white', 2.5, Y + 1.7, 53, 3.8, Y + 2.2, 54.5, .2); soft('white', 2.5, Y + 1.7, 54.8, 3.8, Y + 2.2, 56.3, .2); own(1.9, 52.5, 8.4, 56.75, 2.2);
  box('rug', 9, FF, 50.6, 14.5, FF + .08, 54.6);
  box('oak', 6.2, FF + .1, 47.55, 12.2, FF + 7.8, 49.5); for (let i = 1; i < 4; i++) box('dark', 6.2 + i * 1.5 - .015, FF + .3, 49.49, 6.2 + i * 1.5 + .015, FF + 7.7, 49.515); for (const x of [7.5, 7.9, 10.5, 10.9]) box('brass', x - .03, FF + 3.4, 49.5, x + .03, FF + 4.4, 49.57); own(6.2, 47.5, 12.2, 49.55, 7.8);
  box('walnut', 11.2, FF + 2.4, 55.1, 15.6, FF + 2.55, 57); for (const x of [11.35, 15.45]) for (const z of [55.25, 56.85]) rod('walnut', [x, FF, z], [x, FF + 2.4, z], .08); own(11.2, 55.1, 15.6, 57, 2.6); soft('rust', 12.7, FF + 1.4, 53.4, 14.1, FF + 1.65, 54.8, .1); soft('walnut', 12.7, FF + 2.2, 53.3, 14.1, FF + 3, 53.45, .05); for (const x of [12.85, 13.95]) for (const z of [53.5, 54.7]) rod('walnut', [x, FF, z], [x, FF + 1.4, z], .06); own(12.7, 53.4, 14.1, 54.8, 2.6);
  { const g = FANS[0].clone(); g.position.set(10.8, TF - 1.5, 52.2); GR.C2.add(g); FANS.push(g); }
  for (const q of SOLIDS.slice(n0)) { q[4] += FF; q[5] += FF; }
  flushBins();
  // entrance in the north wall, opening into the room
  const g = new T.Group(), w = 2.7, leaf = new T.Mesh(new T.BoxGeometry(.13, HEAD - .15, w - .12), M.teak); leaf.position.set(0, HEAD / 2 - .02, w / 2); g.add(leaf);
  for (const s of [-1, 1]) { const h = new T.Mesh(new T.BoxGeometry(.07, .07, .35), M.brass); h.position.set(s * .13, 3.3, w - .4); g.add(h); }
  g.position.set(23.6, FF, 48.2); GR.F2.add(g); movers.push({ cx: 23.6, cz: 49.55, y: TF, t: 0, set: t => g.rotation.y = -t * 1.5 });
  // glazed door from the room to its balcony, opening outwards
  const k = new T.Group(), W2 = 2.6, bar = (a, b, x, y) => { const q = new T.Mesh(new T.BoxGeometry(a, b, .12), M.teak); q.position.set(x, y, 0); k.add(q); };
  bar(.22, HEAD - .12, .12, HEAD / 2 - .02); bar(.22, HEAD - .12, W2 - .14, HEAD / 2 - .02); bar(W2 - .1, .24, W2 / 2, .16); bar(W2 - .1, .2, W2 / 2, 3); bar(W2 - .1, .22, W2 / 2, HEAD - .2);
  const pane = new T.Mesh(new T.PlaneGeometry(W2 - .3, HEAD - .3), M.glass); pane.position.set(W2 / 2, HEAD / 2, 0); pane.renderOrder = 3; k.add(pane);
  k.position.set(20.6, FF, 52.8); GR.F2.add(k); movers.push({ cx: 21.9, cz: 52.8, y: TF, t: 0, set: t => k.rotation.y = -t * 1.5 });
}

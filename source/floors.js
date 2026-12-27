// The second floor repeats the first, one storey (10.5 ft) higher; the terrace moves up by the same amount.
{
  for (const s of [...SOLIDS]) {
    if (s[4] < 0 && s[5] > TF - 1) s[5] += FF;                                   // full-height parts: stairwell, lift shaft
    else if (s[4] > TF - .1) { s[4] += FF; s[5] += FF; }                         // terrace
    else if (s[4] > FF - .1) SOLIDS.push([s[0], s[1], s[2], s[3], s[4] + FF, s[5] + FF]); // rooms
  }
  for (const [a, b] of [['F', 'F2'], ['C', 'C2']]) for (const o of [...GR[a].children]) if (!o.moving) { const c = o.clone(); GR[b].add(c); if (FANS.includes(o)) FANS.push(c); }
  for (const g of ['F2', 'C2', 'T']) GR[g].position.y = FF;
}

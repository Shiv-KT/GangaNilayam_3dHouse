// Small modelling kit: textures, materials, and a collector that merges everything by material.
const T = THREE, V3 = T.Vector3;
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
function tex(size, feet, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.feet = feet; return t;
}
const speck = (g, s, n, a, cols) => { for (let i = 0; i < n; i++) { g.globalAlpha = a * rnd(); g.fillStyle = cols[i % cols.length]; const r = 1 + rnd() * 2; g.fillRect(rnd() * s, rnd() * s, r, r); } g.globalAlpha = 1; };
const veins = (g, s, n, col) => { g.strokeStyle = col; for (let i = 0; i < n; i++) { g.globalAlpha = .06 + rnd() * .16; g.lineWidth = .5 + rnd() * 3; g.beginPath(); let x = rnd() * s, y = rnd() * s; g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (rnd() - .3) * s * .3; y += (rnd() - .4) * s * .25; g.lineTo(x, y); } g.stroke(); } g.globalAlpha = 1; };
const grain = (g, x, y, w, h, dark) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = dark; for (let i = 0; i < h / 3; i++) { g.globalAlpha = .05 + rnd() * .16; g.lineWidth = .6 + rnd() * 1.6; const yy = y + rnd() * h, b = (rnd() - .5) * 14; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + w * .3, yy + b, x + w * .6, yy - b, x + w, yy); g.stroke(); } g.restore(); };
const tiles = (base, joint, n, vein, jw = 2) => (g, s) => { g.fillStyle = base; g.fillRect(0, 0, s, s); if (vein) veins(g, s, 26, vein); const q = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.globalAlpha = rnd() * .06; g.fillStyle = '#000'; g.fillRect(i * q, j * q, q, q); } g.globalAlpha = 1; g.strokeStyle = joint; g.lineWidth = jw; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * q, 0); g.lineTo(i * q, s); g.moveTo(0, i * q); g.lineTo(s, i * q); g.stroke(); } };
const woodTex = (base, dark, feet) => tex(512, feet, (g, s) => { g.fillStyle = base; g.fillRect(0, 0, s, s); grain(g, 0, 0, s, s, dark); });
const planks = tex(1024, 5, (g, s) => { const cols = ['#b98a5c', '#ae7f52', '#c29568', '#b58556', '#a8794c']; for (let r = 0; r < 8; r++) { const h = s / 8, off = (r * 379) % s; for (let k = -1; k < 2; k++) { const x = off + k * s; g.fillStyle = cols[(r * 3 + 1) % 5]; g.fillRect(x, r * h, s, h); grain(g, x, r * h, s, h, '#5c3718'); g.fillStyle = '#4b2d15'; g.globalAlpha = .6; g.fillRect(x, r * h, 2, h); g.fillRect(x, r * h, s, 1.6); g.globalAlpha = 1; } } });
const weave = (a, b) => tex(256, 1.2, (g, s) => { g.fillStyle = a; g.fillRect(0, 0, s, s); g.fillStyle = b; for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) { g.globalAlpha = (i + j) % 2 ? .22 * rnd() + .08 : .05; g.fillRect(i * 4, j * 4, 4, 4); } g.globalAlpha = 1; });

const M = {}; // materials
const mat = (n, color, rough = .8, o = {}) => { const { map, ...rest } = o; const m = new T.MeshStandardMaterial({ color: map ? (color || '#fff') : color, roughness: rough, map: map || null, ...rest }); m.name = n; m.env = o.envMapIntensity ?? 1; M[n] = m; return m; };
mat('wall', '#f0ebe1', .92); mat('ceil', '#f7f5ef', .95); mat('ext', '#e9dfcd', .95); mat('terra', '#b9603f', .9); mat('sage', '#93a58f', .92); mat('blue', '#6f8ea0', .92); mat('ochre', '#d3a45a', .92);
mat('vit', null, .22, { map: tex(1024, 4, tiles('#e8e1d3', '#bdb4a3', 2, '#a08f74')) });
mat('wood', null, .5, { map: planks });
mat('slate', null, .5, { map: tex(512, 4, tiles('#7d8685', '#565d5c', 4, '#c9d0cd', 3)) });
mat('tile', null, .2, { map: tex(1024, 4, tiles('#eef1ee', '#cfd5d1', 3, null, 2)) });
mat('tileB', null, .2, { map: tex(512, 2, tiles('#3f7f83', '#2f6468', 6, null, 3)) });
mat('tileT', null, .25, { map: tex(512, 2, tiles('#c98a63', '#e4cdb8', 6, null, 3)) });
mat('deck', null, .75, { map: tex(512, 4, tiles('#b9ab98', '#8d806e', 4, '#6f6455', 3)) });
mat('granite', null, .18, { map: tex(512, 2, (g, s) => { g.fillStyle = '#24282a'; g.fillRect(0, 0, s, s); speck(g, s, 9000, .7, ['#6d7577', '#0c0d0e', '#a3adad', '#54433a']); }) });
mat('stone', null, .4, { map: tex(512, 3, (g, s) => { g.fillStyle = '#a9a49b'; g.fillRect(0, 0, s, s); speck(g, s, 9000, .5, ['#6f6a62', '#d8d3c8', '#847d74']); }) });
mat('conc', null, .9, { map: tex(512, 8, (g, s) => { g.fillStyle = '#b5b3ac'; g.fillRect(0, 0, s, s); speck(g, s, 14000, .25, ['#8f8d86', '#d0cec7']); veins(g, s, 10, '#8a887f'); }) });
mat('paver', null, .9, { map: tex(512, 3, tiles('#a89f94', '#7f776d', 5, null, 4)) });
mat('road', null, .95, { map: tex(512, 10, (g, s) => { g.fillStyle = '#55585a'; g.fillRect(0, 0, s, s); speck(g, s, 16000, .4, ['#3c3f41', '#7c8082']); }) });
mat('earth', '#b7ad91', 1); mat('teak', null, .45, { map: woodTex('#99643a', '#4f2c12', 4) }); mat('oak', null, .55, { map: woodTex('#cfa878', '#8c6437', 4) }); mat('walnut', null, .5, { map: woodTex('#654330', '#2c190e', 4) });
mat('white', '#f6f5f1', .45); mat('ceramic', '#fbfbf9', .12); mat('steel', '#c3c8ca', .25, { metalness: .9 }); mat('dark', '#26292b', .5); mat('black', '#101214', .18); mat('brass', '#b98f4a', .3, { metalness: .85 });
mat('sofa', null, .95, { map: weave('#2f5d62', '#17373b') }); mat('linen', null, .95, { map: weave('#efe8da', '#c9bda6') }); mat('rust', null, .95, { map: weave('#b9583a', '#7d3520') }); mat('mustard', null, .95, { map: weave('#d9a13b', '#a77319') }); mat('indigo', null, .95, { map: weave('#34506f', '#1d3148') }); mat('greyf', null, .95, { map: weave('#a19c93', '#75706a') });
mat('rug', null, 1, { map: tex(512, 3, (g, s) => { g.fillStyle = '#d9cdb7'; g.fillRect(0, 0, s, s); const q = s / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate((i + .5) * q, (j + .5) * q); g.rotate(Math.PI / 4); g.fillStyle = (i + j) % 2 ? '#a9512f' : '#2f5d62'; g.fillRect(-30, -30, 60, 60); g.fillStyle = '#d9cdb7'; g.fillRect(-18, -18, 36, 36); g.fillStyle = '#d29a38'; g.fillRect(-8, -8, 16, 16); g.restore(); } speck(g, s, 6000, .15, ['#000', '#fff']); }) });
mat('leaf', '#4c7a3e', .7, { side: T.DoubleSide }); mat('leaf2', '#6b9548', .8); mat('trunk', '#6d5138', .95); mat('pot', '#b5603c', .8);
mat('curtain', '#e9dcc3', .95, { side: T.DoubleSide }); mat('neigh', '#d6cdbd', 1); mat('neigh2', '#c4b7a4', 1);
mat('carR', '#a5281f', .25, { metalness: .35 }); mat('carW', '#eef0f0', .25, { metalness: .2 }); mat('carB', '#24435f', .25, { metalness: .45 }); mat('carG', '#8d9496', .25, { metalness: .6 }); mat('yellow', '#e6b52a', .7);
mat('glass', '#bfe0e2', .04, { transparent: true, opacity: .2, depthWrite: false }); mat('mirror', '#dfe8ea', .03, { metalness: 1 });
mat('lamp', '#fff4dc', .6, { emissive: '#ffd69a', emissiveIntensity: .6 }); mat('red', '#c62c20', .4, { emissive: '#a01a10', emissiveIntensity: .6 });
mat('soil', null, 1, { map: tex(512, 14, (g, s) => { g.fillStyle = '#a98c66'; g.fillRect(0, 0, s, s); speck(g, s, 15000, .35, ['#7d6547', '#cbb48e', '#8f9a5b']); }) }); mat('apt', '#c58f70', .95); mat('villa', '#e9e0cf', .95); mat('villaB', '#c9ad84', .95); mat('weed', '#8a9650', .95);
mat('solar', null, .12, { metalness: .35, map: tex(256, 1.86, (g, s) => { g.fillStyle = '#12233f'; g.fillRect(0, 0, s, s); g.strokeStyle = '#5f7da3'; g.lineWidth = 1.6; for (let i = 0; i <= 3; i++) { g.beginPath(); g.moveTo(i * s / 3, 0); g.lineTo(i * s / 3, s); g.stroke(); } g.lineWidth = 1; for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(0, i * s / 6); g.lineTo(s, i * s / 6); g.stroke(); } }) });
mat('tin', '#b4bfc3', .38, { metalness: .55, side: T.DoubleSide });
mat('bulb', '#fff1d6', .4, { emissive: '#ffc978', emissiveIntensity: .1 }); mat('led', '#f4f8ff', .4, { emissive: '#e8f1ff', emissiveIntensity: .1 }); mat('pole', '#9aa3a7', .45, { metalness: .6 });
const NOCAST = new Set(['glass', 'lamp', 'led', 'bulb']);

const GR = { G: new T.Group(), F: new T.Group(), C: new T.Group(), F2: new T.Group(), C2: new T.Group(), T: new T.Group(), X: new T.Group() }; // ground, first floor, ceiling + terrace, surroundings
const bins = {}; let cur = 'F';
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler();
function put(geo, m, x, y, z, rx = 0, ry = 0, rz = 0) {
  geo.applyMatrix4(_m.compose(new V3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new V3(1, 1, 1)));
  if (XF) geo.applyMatrix4(XF);
  const key = cur + '|' + m, b = bins[key] || (bins[key] = { p: [], n: [], u: [], i: [] });
  const P = geo.attributes.position, N = geo.attributes.normal, off = b.p.length / 3, f = M[m].map?.feet || 1;
  for (let i = 0; i < P.count; i++) {
    const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), a = N.getX(i), c = N.getY(i), d = N.getZ(i);
    b.p.push(X, Y, Z); b.n.push(a, c, d);
    const A = Math.abs(a), C = Math.abs(c), DD = Math.abs(d); // texture laid by world position
    if (C >= A && C >= DD) b.u.push(X / f, Z / f); else if (A > DD) b.u.push(Y / f, Z / f); else b.u.push(Y / f, X / f);
  }
  if (geo.index) for (const i of geo.index.array) b.i.push(i + off); else for (let i = 0; i < P.count; i++) b.i.push(i + off);
}
let XF = null; // optional transform for a whole object
const at = (x, y, z, ry, fn) => { const old = XF; XF = new T.Matrix4().makeRotationY(ry).setPosition(x, y, z); if (old) XF.premultiply(old); fn(); XF = old; };
// box from corner to corner
const box = (m, x0, y0, z0, x1, y1, z1) => put(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
function rgeo(w, h, d, r) {
  r = Math.min(r, w / 2, h / 2, d / 2); const g = new T.BoxGeometry(2, 2, 2, 5, 5, 5), P = g.attributes.position, N = g.attributes.normal, H = [w / 2, h / 2, d / 2], o = new V3();
  for (let i = 0; i < P.count; i++) { const v = [P.getX(i), P.getY(i), P.getZ(i)], s = v.map(Math.sign), k = v.map(a => Math.max(0, (Math.abs(a) - .2) / .8)); o.set(s[0] * k[0], s[1] * k[1], s[2] * k[2]).normalize(); P.setXYZ(i, s[0] * (H[0] - r) + o.x * r, s[1] * (H[1] - r) + o.y * r, s[2] * (H[2] - r) + o.z * r); N.setXYZ(i, o.x, o.y, o.z); }
  return g;
}
const soft = (m, x0, y0, z0, x1, y1, z1, r = .15) => put(rgeo(x1 - x0, y1 - y0, z1 - z0, r), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const cyl = (m, x, y0, z, r, h, r2 = r, seg = 20) => put(new T.CylinderGeometry(r2, r, h, seg), m, x, y0 + h / 2, z);
const rod = (m, a, b, r = .05) => { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), g = new T.CylinderGeometry(r, r, d.length(), 8); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); const c = A.add(B).multiplyScalar(.5); put(g, m, c.x, c.y, c.z); };
const ball = (m, x, y, z, r, sx = 1, sy = 1, sz = 1) => put(new T.SphereGeometry(r, 18, 12).scale(sx, sy, sz), m, x, y, z);

const SOLIDS = []; // colliders
const solid = (x0, z0, x1, z1, y0, y1) => SOLIDS.push([x0, z0, x1, z1, y0, y1]);
const flats = []; // soft contact shadows
const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), im = g.createImageData(128, 128), e = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) im.data[(y * 128 + x) * 4 + 3] = 255 * e(Math.min(x, 127 - x) / 30) * e(Math.min(y, 127 - y) / 30); g.putImageData(im, 0, 0); return new T.CanvasTexture(c); })();
const shadowMat = new T.MeshBasicMaterial({ map: softTex, color: '#1c140c', transparent: true, opacity: .42, depthWrite: false });
function blob(x0, z0, x1, z1, y, p = .45) { const m = new T.Mesh(new T.PlaneGeometry(x1 - x0 + 2 * p, z1 - z0 + 2 * p).rotateX(-Math.PI / 2), shadowMat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.renderOrder = 1; GR[cur].add(m); }
// darker edges where floor or ceiling meets the wall
function edgeShade(r, y, up, a = .3, [sl, sr, st, sb] = [1, 1, 1, 1]) {
  const w = r[2] - r[0], d = r[3] - r[1], k = 14, c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(d * k);
  const g = c.getContext('2d'), im = g.createImageData(c.width, c.height);
  for (let i = 0; i < c.height; i++) for (let j = 0; j < c.width; j++) { const f = t => Math.exp(-t / k / .55); im.data[(i * c.width + j) * 4 + 3] = 255 * a * Math.min(1, sl * f(j) + sr * f(c.width - j) + (up ? st : sb) * f(i) + (up ? sb : st) * f(c.height - i)); }
  g.putImageData(im, 0, 0);
  const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(up ? -Math.PI / 2 : Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: '#2a1d10', transparent: true, depthWrite: false }));
  m.position.set((r[0] + r[2]) / 2, y, (r[1] + r[3]) / 2); m.renderOrder = 1; GR[cur].add(m);
}
function flushBins() {
  for (const k in bins) { const [g, m] = k.split('|'), b = bins[k], geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); geo.setIndex(b.i); const o = new T.Mesh(geo, M[m]); o.castShadow = !NOCAST.has(m); o.receiveShadow = m !== 'glass'; if (m === 'glass') o.renderOrder = 3; GR[g].add(o); delete bins[k]; }
}
// A picture with its own image (art, TV)
function picture(g, w, h, x, y, z, ry, draw, glow) { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); draw(c.getContext('2d'), c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: glow ? .15 : .8, emissive: glow ? '#fff' : '#000', emissiveMap: glow ? t : null, emissiveIntensity: glow || 0 })); m.position.set(x, y, z); m.rotation.y = ry; GR[g].add(m); return m; }

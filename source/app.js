// Renderer, light, views, walking, tour, lift and the interface.
{
  const $ = i => document.getElementById(i), canvas = $('view'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 1.75)); R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .15, 760); cam.rotation.order = 'YXZ'; for (const g of Object.values(GR)) scene.add(g);
  const skyM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b;void main(){float t=pow(clamp(normalize(p).y,0.,1.),.55);gl_FragColor=vec4(mix(b,a,t),1.);\n#include <colorspace_fragment>\n}' });
  const sky = new T.Mesh(new T.SphereGeometry(700, 24, 16), skyM); scene.add(sky); scene.fog = new T.Fog('#fff', 240, 620);
  { // soft room-like environment for reflections and ambient light
    const s = new T.Scene(), p = (c, w, h, x, y, z) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(1), side: T.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); s.add(q); return q; };
    s.background = new T.Color('#9c958a'); p('#fff', 9, 6, 0, 1, 9).material.color.multiplyScalar(3.4); p('#fff', 5, 5, -9, 2, -2).material.color.multiplyScalar(2.4); p('#d9d3c8', 14, 14, 0, 9, 0); p('#6b5d4b', 14, 14, 0, -7, 0); p('#c9c2b5', 6, 6, 9, 0, 0);
    scene.environment = new T.PMREMGenerator(R).fromScene(s, .03).texture;
  }
  const hemi = new T.HemisphereLight('#fff', '#998', 1), sun = new T.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(touch ? 2048 : 4096); Object.assign(sun.shadow.camera, { left: -84, right: 84, top: 84, bottom: -84, near: 10, far: 520 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; sun.target.position.set(15, 8, 23); scene.add(hemi, sun, sun.target);
  const LAMPS = [[17, 18, 35.4, 1.5, 1], [6.4, 15.8, 27.9, .9], [5.8, 18, 37, .9], [7.2, 18, 8.4, 1.3], [18, 18, 10.5, 1.3], [18.5, 18, 26, 1.1], [5.2, 18, 20.4, .6], [15.6, 18, 3.8, .6], [15.6, 18, 20.5, .5], [11.2, 18, 19, .6], [26.3, 18.5, 20, .8], [26.3, 18.5, 34, .7], [7, 9, 13, 1.8, 1], [8, 9, 30, 1.9, 1], [20, 9, 30, 1.8, 1], [26, 9, 34, 1.3, 1], [26, 9, 17, 1.1, 1], [15, 18, 52, 1.4, 1], [15, 9, 51, 1.9, 1], [18.7, 9, 7.1, 1.1, 1], [11.4, 9, 3.9, .6, 1], [5.5, 18, 44, .6], [17, 18, 44.2, .6]];
  for (const l of LAMPS.filter(l => l[1] > 12)) LAMPS.push([l[0], l[1] + FF, l[2], l[3], l[4]]);
  const pool = Array.from({ length: touch ? 8 : 16 }, () => { const l = new T.PointLight('#ffd9a6', 0, 24, 1.7); scene.add(l); return l; });
  // the street light's own beam: cool white LED, on in the evening and at night
  const street = new T.SpotLight('#e6f0ff', 0, 90, .62, .45, 2); street.position.set(2.6, 22.6, 65.3); street.target.position.set(-14, 0, 62); street.castShadow = true; street.shadow.mapSize.setScalar(1024); street.shadow.camera.near = 1; street.shadow.camera.far = 70; street.shadow.bias = -.0006; street.shadow.normalBias = .06; scene.add(street, street.target);
  // the terrace bulb has a light of its own, so it glows from every view; both outdoor lamps get a soft halo
  const bulb = new T.PointLight('#ffcb85', 0, 30, 1.7); bulb.position.set(20.3, TF + FF + 7.1, 10.2); scene.add(bulb);
  const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.18, 'rgba(255,255,255,.55)'); q.addColorStop(.5, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const halo = (color, size, x, y, z) => { const s = new T.Sprite(new T.SpriteMaterial({ map: haloTex, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); s.scale.set(size, size, 1); s.position.set(x, y, z); s.visible = false; scene.add(s); return s; };
  const bulbHalo = halo('#ffc06a', 4.6, 20.3, TF + FF + 7.42, 10.4), streetHalo = halo('#dbe8ff', 4.2, 2.6, 22.5, 65.3);
  const outdoor = () => { const t = TIMES[time], on = !!t.bulb && GR.T.visible; bulb.intensity = on ? t.bulb : 0; bulbHalo.visible = on; streetHalo.visible = !!t.street; };
  const TIMES = {
    morning: { d: [-.45, .62, .78], sun: '#ffe2b8', i: 3.6, h: ['#f4f1ea', '#dccdb6', 1.05], sky: ['#5fa2cf', '#f5e6cd'], env: .5, lamp: 14, glow: .7, exp: .92 },
    afternoon: { d: [-.62, .8, -.55], sun: '#fff0d8', i: 3.8, h: ['#f2f5f7', '#dccfbb', 1.05], sky: ['#3f8fcb', '#d8eaf0'], env: .52, lamp: 10, glow: .5, exp: .9 },
    evening: { d: [-.3, .34, -.9], sun: '#ff9d57', i: 2.8, h: ['#ffd8b4', '#8f7568', .85], sky: ['#50659f', '#f3b58c'], env: .34, lamp: 40, glow: 1.9, exp: 1, street: 1700, bulb: 110 }, // sun low in the west
    rain: { d: [-.3, .92, .35], sun: '#dbe4ea', i: .5, h: ['#d3dce2', '#878a88', 1.1], sky: ['#66737d', '#b1babf'], env: .42, lamp: 30, glow: 1.6, exp: .95, street: 900, bulb: 80, fog: [70, 460], wet: true },
    night: { d: [-.4, .8, .5], sun: '#8fb0e0', i: .28, h: ['#6d83a8', '#3a3430', .3], sky: ['#0b1730', '#35466a'], env: .12, lamp: 62, glow: 2.6, exp: 1.05, street: 3000, bulb: 170 },
  };
  // ---------- rain ----------
  // [x0, z0, x1, z1, height]: nothing falls below these, so rooms, parking, stairs and the sit-out stay dry
  const DECK = TF + FF, ROOFS = [[.9, .9, 28.6, END + .1, DECK], [23.42, .3, 29, 15, DECK + 8.9], [17.3, 17.45, 24.4, 23.55, DECK + 8.9], [12.4, .6, 17.5, 7.1, DECK + 8.3], [17.3, .6, 23.45, 13.6, DECK + 8.8]];
  const ROOF = 'float roof(vec2 p){float h=-1.;' + ROOFS.map(q => { const [a, b, c, d, h] = q.map(n => n.toFixed(2)); return `if(p.x>${a}&&p.x<${c}&&p.y>${b}&&p.y<${d})h=max(h,${h});`; }).join('') + 'return h;}';
  const wetU = { t: { value: 0 }, o: { value: new V3() }, S: { value: 44 }, H: { value: 30 }, L: { value: 1.3 }, W: { value: .016 }, V: { value: 30 } };
  const spray = (n, vertexShader, fragmentShader) => { // many small quads, placed by the graphics card in a box that follows the viewer
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), s = new Float32Array(n * 4); for (let i = 0; i < s.length; i++) s[i] = rnd(); g.setIndex(q.index); g.setAttribute('position', q.attributes.position); g.setAttribute('seed', new T.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: wetU, vertexShader: 'attribute vec4 seed;uniform float t,S,H,L,W,V;uniform vec3 o;varying vec3 w;varying vec2 u;varying float a;' + ROOF + vertexShader, fragmentShader: 'varying vec3 w;varying vec2 u;varying float a;' + ROOF + fragmentShader, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.visible = false; m.renderOrder = 4; scene.add(m); return m; };
  const drops = spray(calm ? 1500 : touch ? 2600 : 5200,
    'void main(){vec3 b=vec3(S,H,S),k=normalize(vec3(-.1,1.,-.05));vec3 p=mod(seed.xyz*b-k*t*V*(.85+.3*seed.w)-o+b*.5,b)+o-b*.5;float d=distance(p,cameraPosition);p+=k*position.y*L+normalize(cross(k,p-cameraPosition))*position.x*W*(1.+d*.05);w=p;u=position.xy+.5;a=smoothstep(S*.03,S*.14,d)*(1.-smoothstep(S*.42,S*.62,d));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    'void main(){if(w.y<roof(w.xz))discard;gl_FragColor=vec4(.86,.91,.95,.42*a*smoothstep(0.,.35,u.y)*(1.-smoothstep(.75,1.,u.y)));}');
  const rings = spray(touch ? 500 : 1100, // where drops land on the road, the plot and the terrace
    'void main(){float k=t*1.9+seed.w*9.,f=fract(k);vec2 h=fract(sin(vec2(dot(seed.xy,vec2(127.1,311.7)),dot(seed.yz,vec2(269.5,183.3)))+floor(k)*vec2(1.7,2.3))*43758.5453),c=mod(h*S-o.xz+S*.5,S)+o.xz-S*.5;float r=roof(c);r=r<0.?.02:r;w=vec3(c.x+position.x*.62*f,r+.06,c.y+position.y*.62*f);u=position.xy*2.;a=(1.-f)*(r>32.?0.:1.)*(1.-smoothstep(S*.25,S*.5,distance(w,cameraPosition)));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    'void main(){float r=length(u);gl_FragColor=vec4(.9,.95,1.,.5*a*smoothstep(.62,.84,r)*(1.-smoothstep(.84,1.,r)));}');
  const puddles = []; {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); for (const [x, y, r] of [[118, 128, 74], [172, 112, 54], [78, 148, 50], [148, 164, 52], [104, 88, 44], [204, 134, 32]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.8, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }
    const m = new T.MeshStandardMaterial({ color: '#75828a', roughness: .08, metalness: .25, envMapIntensity: .75, alphaMap: new T.CanvasTexture(c), transparent: true, opacity: .6, depthWrite: false });
    for (const [G, y, x, z, w, d, ry] of [['X', -.03, -8, 58, 15, 6, .1], ['X', -.03, 13, 60.6, 11, 4, .05], ['X', -.03, -29, 55, 17, 6, 3], ['X', -.03, -52, 60, 15, 7, .2], ['X', -.02, -15, 20, 13, 9, .6], ['X', -.02, -31, 35, 14, 8, 2.4], ['T', TF + .02, 9, 31, 10, 6, .4], ['T', TF + .02, 21.5, 40, 9, 6, 2.6], ['T', TF + .02, 6.5, 47, 8, 6, 1.2], ['T', TF + .02, 11, 14, 8, 5, .2]]) { const p = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; p.renderOrder = 1; p.visible = false; GR[G].add(p); puddles.push(p); }
  }
  const WET = [['road', .3, .6], ['paver', .38, .68], ['deck', .34, .72], ['soil', .62, .66], ['earth', .7, .74], ['tin', .2, .85]].map(([n, rough, k]) => ({ m: M[n], rough, k, r0: M[n].roughness, c0: M[n].color.clone() })); // darker and shinier when wet
  function wetten(on) { for (const q of WET) { q.m.roughness = on ? q.rough : q.r0; q.m.color.copy(q.c0).multiplyScalar(on ? q.k : 1); if (on) q.m.envMapIntensity *= 1.5; } for (const p of puddles) p.visible = on; drops.visible = on; }
  function rainStep(dt) { if (!TIMES[time].wet) { rings.visible = false; return; } const w = mode === 'walk', U = wetU; rings.visible = w && !calm; U.t.value += dt; U.S.value = w ? 44 : 120; U.H.value = w ? 30 : 90; U.L.value = w ? 1.3 : 4.2; U.W.value = w ? .016 : .032; U.V.value = w ? 30 : 62; cam.getWorldDirection(U.o.value); U.o.value.multiplyScalar(U.S.value * .4).add(cam.position); }
  let time, mode = 'cut', FL = 1, dirty = true, lampK = 0; // FL: the floor being shown, 0, 1 or 2
  const lev = r => LEVEL[r.l === 1 ? FL || 1 : r.l], base = l => l === 2 ? 1 : l;
  function setTime(k) { time = k; const t = TIMES[k]; sun.position.copy(sun.target.position).add(new V3(...t.d).normalize().multiplyScalar(260)); sun.color.set(t.sun); sun.intensity = t.i; hemi.color.set(t.h[0]); hemi.groundColor.set(t.h[1]); hemi.intensity = t.h[2]; skyM.uniforms.a.value.set(t.sky[0]); skyM.uniforms.b.value.set(t.sky[1]); scene.fog.color.set(t.sky[1]); [scene.fog.near, scene.fog.far] = t.fog || [240, 620]; for (const m of Object.values(M)) m.envMapIntensity = m.env * t.env * (m.metalness > .5 ? 1.9 : 1); wetten(!!t.wet); M.lamp.emissiveIntensity = t.glow; street.intensity = t.street || 0; M.led.emissiveIntensity = t.street ? 3.2 : .1; M.bulb.emissiveIntensity = t.bulb ? 5 : .1; outdoor(); lampK = t.lamp; R.toneMappingExposure = t.exp; dirty = true; document.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === k)); }

  // ---------- walking ----------
  // where feet may go outside the plot: the dead end road, its paved end, and the empty plot
  const outside = (x, z) => (z > (x < -1 ? 51 : x < GATE + .95 ? END + .9 : END - .1) && x > -78 && x < 29.4 && z < Math.min(67.8, 51.7 + (38.5 - x) * .76 - 1)) || (x > -41 && x < -1.1 && z > 1 && z <= 51);
  const P = { x: 26, z: 44, y: FF, yaw: 0, pitch: 0 }, rad = .55, keys = new Set(); let path = null, tour = null, stick = [0, 0];
  const inR = (r, x, z) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3];
  function floorAt(x, z, y) { // highest surface within one step of the feet
    if (inR(LIFT.r, x, z) && Math.abs(y - LIFT.y) < 1.5) return LIFT.y;
    const c = [0]; for (const s of LEVEL.slice(1)) if (SLAB.some(r => inR(r, x, z))) c.push(s);
    if (x > 23.5 && x < 28.5 && z < 13.97) for (const b of [0, FF, TF]) { if (z < LZ) c.push(b + 5); else if (x < SX) { if (z < 13.05) c.push(b + .5 * (Math.floor((13.05 - z) / RUN) + 1)); } else c.push(b + 5.5 + .5 * Math.min(9, Math.floor((z - LZ) / RUN))); }
    return Math.max(...c.filter(v => v <= y + 1.3));
  }
  const liftShut = (y) => { const l = LIFT.doors.find(d => Math.abs(LEVEL[d.l] - y) < 2); return !l || l.t < .7; };
  function hit(x, z, y, r = rad) {
    if (x < .4 || x > 29.6 || z < .4 || z > END) return !outside(x, z);
    for (const s of SOLIDS) if (y + 1.1 < s[5] && y + 5.4 > s[4]) { const dx = x - Math.max(s[0], Math.min(x, s[2])), dz = z - Math.max(s[1], Math.min(z, s[3])); if (dx * dx + dz * dz < r * r) return true; }
    if (liftShut(y) && x > 23.1 - r && x < 24 + r && z > 18.5 && z < 22.5) return !(inR(LIFT.r, x, z) && x < 23.3 - r + .4);
    return false;
  }
  function tryMove(dx, dz) { let ok = false; if (dx && !hit(P.x + dx, P.z, P.y)) { P.x += dx; ok = true; } if (dz && !hit(P.x, P.z + dz, P.y)) { P.z += dz; ok = true; } return ok; }
  const lvl = y => y < 5 ? 0 : y < 15.7 ? 1 : y < 26.2 ? 2 : 3;
  // shortest walkable route on a half-foot grid, stairs included because height is carried along
  function route(ax, az, ay, bx, bz, by = ay) {
    const G = .5, W = 120, X0 = 160, key = (i, j, y) => (Math.round(y * 2) * 200 + j) * (W + X0) + i + X0, si = Math.round(ax / G), sj = Math.round(az / G), ti = Math.round(bx / G), tj = Math.round(bz / G), up = Math.abs(by - ay) > 5, k0 = key(si, sj, ay), dist = new Map([[k0, 0]]), prev = new Map(), Q = [[0, si, sj, ay, 0]], done = new Set(); let best = null, bd = 1e9;
    // the same spot is tested from all sides, so each answer is kept for this route: no freeze between floors
    const seen = [new Map(), new Map()], wall = (i, j, y, wide = 0) => { if (y * 2 % 1) return hit(i * G, j * G, y, wide ? .95 : rad); const c = seen[wide], k = key(i, j, y); let v = c.get(k); if (v === undefined) c.set(k, v = hit(i * G, j * G, y, wide ? .95 : rad)); return v; };
    while (Q.length) { let m = 0; for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[m][0]) m = i; const [, i, j, y] = Q[m]; Q[m] = Q[Q.length - 1]; Q.pop(); const k = key(i, j, y); if (done.has(k)) continue; done.add(k); const h = Math.hypot(i - ti, j - tj) + Math.abs(y - by) * 4; if (h < bd) { bd = h; best = k; } if (h < .1) break;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; const ni = i + a, nj = j + b; if (ni < (up ? 0 : -X0) || nj < 0 || ni >= W || nj > (up ? 110 : 190)) continue; const ny = floorAt(ni * G, nj * G, y), nk = key(ni, nj, ny); if (done.has(nk) || Math.abs(ny - y) > 1.2 || wall(ni, nj, ny) || (a && b && (wall(i + a, j, y) || wall(i, j + b, y)))) continue; const d = dist.get(k) + Math.hypot(a, b) + (wall(ni, nj, ny, 1) ? .7 : 0); if (d < (dist.get(nk) ?? 1e9)) { dist.set(nk, d); prev.set(nk, [k, ni * G, nj * G]); Q.push([d + (up ? 0 : Math.hypot(ni - ti, nj - tj)), ni, nj, ny]); } } }
    const out = []; let c = best; while (c !== k0 && prev.has(c)) { const q = prev.get(c); out.unshift([q[1], q[2]]); c = q[0]; } out.reached = bd < 1.5; return out;
  }
  const face = (x, z) => Math.atan2(-(x - P.x), -(z - P.z)), turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  const lookPitch = r => r.id === 'road' ? .12 : r.id === 'wash' || r.id === 'washf' ? -.45 : ['park', 'plot', 'open', 'terr', 'sit', 'corr', 'balc', 'bal2'].includes(r.id) ? -.06 : r.id.includes('toi') ? -.5 : -.2;
  function enter(r) { stopTour(); path = null; if (r.only) setFloor(r.only); [P.x, P.z] = r.at; P.y = lev(r); if (r.id === 'lift') { LIFT.y = LIFT.to = P.y; LIFT.busy = false; } P.yaw = face(...r.to); P.pitch = lookPitch(r); setMode('walk'); }

  // ---------- views ----------
  const O = { th: .62, ph: .72, d: 74, c: new V3(14.5, 9, 23), spin: false };
  let hintT;
  const hint = s => { $('hint').textContent = s; $('hint').hidden = false; clearTimeout(hintT); hintT = setTimeout(() => $('hint').hidden = true, 6500); };
  function show() { // which storeys are visible
    const all = mode !== 'cut'; GR.F.visible = all || FL > 0; GR.C.visible = GR.F2.visible = all || FL === 2; GR.C2.visible = GR.T.visible = all; if (time) outdoor(); dirty = true;
    document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === FL));
  }
  function setFloor(f) { if (f === FL) return; FL = f; if (mode === 'cut') O.c.y = 6 + (FL - 1) * FF; show(); }
  function setMode(m) {
    const first = mode !== m; mode = m; fly = null; show(); document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); $('stick').hidden = !(m === 'walk' && touch); if (m !== 'walk') { stopTour(); path = null; $('lift').hidden = true; }
    if (m === 'cut') Object.assign(O, { th: -.62, ph: .62 }), O.c.set(12, 6 + (FL - 1) * FF, 31); if (m === 'full') Object.assign(O, { th: -.82, ph: 1.2 }), O.c.set(10, 16, 30); if (m === 'site') Object.assign(O, { th: -1.12, ph: .74 }), O.c.set(-14, 2, 30); O.spin = false; resize(); O.d = (m === 'cut' ? 98 : m === 'site' ? 235 : 130) * Math.max(1, .92 / cam.aspect); cam.near = m === 'walk' ? .12 : 4; cam.fov = m === 'walk' ? (cam.aspect < 1 ? 80 : 68) : 42; cam.updateProjectionMatrix();
    if (first) hint(m === 'walk' ? (touch ? 'Drag to look. Use the pad or tap the floor to walk. Doors open as you reach them.' : 'Drag to look, W A S D or arrow keys to walk, or click the floor. Double-click anything to face it.') : m === 'cut' ? 'Drag to turn. Use the hand to slide the view, or double-click anything to centre it. Pick a room to step inside.' : 'Drag to turn. Use the hand to slide the view, or double-click any building to centre it.');
  }
  // ---------- tour ----------
  // each stop is [room, level]: ground and first floor, then up the stairs to the second floor, then the terrace
  const stops = (l, s) => s.split(' ').map(id => [ROOMS.find(r => r.id === id), l]), UP = 'living balc kitchen util dining foyer ctoi bed1 toi1 bed2 toi2 bal2';
  const TOUR = [...stops(0, 'park watch wtoi'), ...stops(1, 'corr open ' + UP), ...stops(2, 'corr room2 ebal ' + UP), ...stops(3, 'sit wash washf terr')];
  function stopTour() { if (!tour) return; tour = null; path = null; $('tour').setAttribute('aria-pressed', false); $('tour').textContent = 'Guided tour'; }
  function startTour() { setFloor(1); enter(ROOMS.find(r => r.id === 'park')); tour = { i: 0, wait: 3 }; $('tour').setAttribute('aria-pressed', true); $('tour').textContent = 'Stop tour'; hint('Walking from the parking through both floors and up to the terrace.'); }

  // ---------- interface ----------
  $('rooms').innerHTML = ROOMS.map((r, i) => r.quiet ? '' : `<button data-r="${i}">${r.n}</button>`).join('');
  $('rooms').onclick = e => { const b = e.target.closest('button'); if (b) enter(ROOMS[b.dataset.r]); };
  $('modes').onclick = e => { const m = e.target.dataset.m; if (!m) return; if (m === 'walk') { if (mode !== 'walk') enter(ROOMS[0]); } else setMode(m); };
  $('times').onclick = e => e.target.dataset.t && setTime(e.target.dataset.t); $('tour').onclick = () => tour ? stopTour() : startTour();
  const labels = ROOMS.filter(r => r.l < 2 && !r.quiet && !['foyer', 'lobby'].includes(r.id)).sort((a, b) => (b.id === 'lift') - (a.id === 'lift')).map(r => { const b = document.createElement('button'); b.textContent = { toi1: 'Toilet 1', toi2: 'Toilet 2', bal2: 'Balcony', park: 'Parking' }[r.id] || r.n; b.onclick = () => enter(r); $('labels').append(b); return { b, r, p: new V3(r.id === 'park' ? 22 : (r.r[0] + r.r[2]) / 2, r.l ? FF + 3 : 2, r.id === 'park' ? 52 : (r.r[1] + r.r[3]) / 2) }; });
  const tags = [['Your house', 14, 47, 24, 1], ['Road ends here', 16, 2, 62], ['Empty plot', -21, 3, 23], ['Colony road', -135, 2, 58], ['Villas', 20, 30, 96], ['Apartments', 10, 98, -88]].map(([n, x, y, z, me]) => { const b = document.createElement('button'); b.textContent = n; if (me) b.className = 'me'; b.onclick = () => n === 'Empty plot' ? enter(ROOMS.find(r => r.id === 'plot')) : n === 'Road ends here' ? enter(ROOMS.find(r => r.id === 'road')) : setMode('full'); $('labels').append(b); return { b, p: new V3(x, y, z) }; });
  let mapL = -1; const plan = $('plan');
  function drawMap(l) { if (l === mapL) return; mapL = l; $('lvl').textContent = ['Ground floor', 'First floor', 'Second floor', 'Terrace'][l]; const q = (r, f, o = '') => `<rect x="${r[0]}" y="${r[1]}" width="${r[2] - r[0]}" height="${r[3] - r[1]}" fill="${f}" ${o}/>`; let s = q([0, 0, 30, END], 'none', 'stroke="var(--line)" stroke-width=".25"') + q([1, 1, 28.5, END], 'var(--line)', 'opacity=".55"');
    if (l < 3) for (const w of l === 2 ? WALLS.concat(ROOM2) : l ? WALLS : WATCH_AT) { s += q(w, 'var(--ink)'); const v = w[3] - w[1] > w[2] - w[0]; for (const o of w[4]) s += q(v ? [w[0] - .05, o[0], w[2] + .05, o[1]] : [o[0], w[1] - .05, o[1], w[3] + .05], o[4] === 'win' ? '#5fb0c4' : 'var(--p)'); }
    if (l < 3) for (const c of COLUMNS) s += q(c, '#b9603f'); if (!l) s += [[5.7, 33], [13.9, 33.5], [5.7, 14.2]].map(c => q([c[0] - 2.8, c[1] - 6.5, c[0] + 2.8, c[1] + 6.5], 'var(--mut)', 'rx="1.2" opacity=".5"')).join(''); s += q([17.6, 17.75, 24.1, 23.25], 'var(--mut)');
    if (l === 3) s += q([17.4, 1.3, 23.4, 13.3], 'var(--mut)', 'opacity=".6"') + q([12.6, 1.3, 17.4, 7], 'var(--mut)', 'opacity=".6"') + q([9.2, 1.3, 12.3, 4.5], '#5fb0c4', 'opacity=".7"') + q([23.5, 52.2, 28.2, 57.2], '#5fb0c4', 'opacity=".7"');
    for (let z = LZ; z < 13; z += RUN) s += q([23.6, z, 28.4, z + .12], 'var(--mut)'); plan.innerHTML = s + '<g id="me"><path d="M0 0L-3.2 -5.5A6.4 6.4 0 0 1 3.2 -5.5Z" fill="#f0b43c" opacity=".55"/><circle r="1.05" fill="#d23b22" stroke="#fff" stroke-width=".3"/></g>'; }
  plan.onclick = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(plan.getScreenCTM().inverse()), l = mapL; let b = null; for (let r = 0; r < 6 && !b; r += .5) for (let a = 0; a < 6.28 && !b; a += .5) { const x = p.x + Math.cos(a) * r, z = p.y + Math.sin(a) * r; if (x > 1 && x < 28.5 && z > 1 && z < END && !hit(x, z, LEVEL[l]) && !inR([17.6, 17.7, 24.1, 23.3], x, z) && Math.abs(floorAt(x, z, LEVEL[l]) - LEVEL[l]) < .1) b = [x, z]; } if (!b) return; stopTour(); path = null; [P.x, P.z] = b; P.y = LEVEL[l]; if (mode !== 'walk') { P.pitch = -.1; setMode('walk'); } };
  { // the plan card can be dragged anywhere, nudged with the arrow keys, or folded away; its place is remembered
    const map = $('map'), grip = $('grip'), fold = $('fold'), KEY = 'plan-card'; let pos = null, from = null, dragged = false;
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ pos, folded: map.classList.contains('folded') })); } catch { } };
    const place = () => { if (!pos) { map.style.left = map.style.top = map.style.right = ''; return; } const w = map.offsetWidth, h = map.offsetHeight; const x = Math.max(8, Math.min(innerWidth - w - 8, pos[0])), y = Math.max(8, Math.min(innerHeight - h - 8, pos[1])); map.style.right = 'auto'; map.style.left = x + 'px'; map.style.top = y + 'px'; return [x, y]; };
    const setFold = f => { map.classList.toggle('folded', f); fold.textContent = f ? 'Show' : 'Hide'; fold.setAttribute('aria-expanded', !f); place(); };
    map.addEventListener('pointerdown', e => { dragged = false; if (e.button || e.target.closest('#fold, #floors')) return; const r = map.getBoundingClientRect(); from = [e.clientX, e.clientY, r.left, r.top]; });
    addEventListener('pointermove', e => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; if (!dragged) { if (Math.hypot(dx, dy) < 6) return; dragged = true; map.classList.add('moving'); } pos = [from[2] + dx, from[3] + dy]; place(); });
    const end = () => { if (from && dragged) { pos = place(); save(); } from = null; map.classList.remove('moving'); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    map.addEventListener('click', e => { if (dragged) { dragged = false; e.stopPropagation(); e.preventDefault(); } }, true); // a drag is not a click on the plan
    grip.addEventListener('keydown', e => { const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const r = map.getBoundingClientRect(); pos = [r.left + d[0], r.top + d[1]]; pos = place(); save(); });
    grip.ondblclick = () => { pos = null; place(); save(); };
    fold.onclick = () => { setFold(!map.classList.contains('folded')); save(); };
    addEventListener('resize', place);
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) { if (Array.isArray(s.pos) && s.pos.every(Number.isFinite)) pos = s.pos; setFold(!!s.folded); } } catch { }
  }
  // zoom buttons: press for a step, hold to keep going; when walking they narrow or widen the view instead
  let zoomDir = 0, zoomEnd = 0;
  const zoomBy = k => { if (mode === 'walk') { cam.fov = Math.max(24, Math.min(90, cam.fov * k)); cam.updateProjectionMatrix(); } else { O.spin = false; zoom(k); } };
  const zoomTick = dt => { if (zoomDir && (zoomEnd === Infinity || performance.now() < zoomEnd)) zoomBy(Math.exp(zoomDir * dt * 1.5)); };
  $('hand').onclick = () => { hand = !hand; $('hand').setAttribute('aria-pressed', hand); document.body.classList.toggle('hand', hand); hint(!hand ? 'Dragging turns the view again.' : mode === 'walk' ? 'Hand on: drag to step sideways, forward or back without turning.' : 'Hand on: drag to slide the building anywhere on the screen. Tap the hand again to turn the view.'); };
  $('recentre').onclick = () => { fly = null; if (mode === 'walk') { P.pitch = 0; cam.fov = cam.aspect < 1 ? 80 : 68; cam.updateProjectionMatrix(); } else setMode(mode); };
  for (const b of document.querySelectorAll('#zoom [data-z]')) { const d = +b.dataset.z;
    b.onpointerdown = e => { if (e.button) return; b.setPointerCapture(e.pointerId); zoomDir = d; zoomEnd = Infinity; b.t0 = performance.now(); };
    b.onpointerup = b.onpointercancel = () => { zoomEnd = b.t0 + 220; };
    b.onclick = e => { if (!e.detail) zoomBy(d > 0 ? 1.25 : .8); }; } // keyboard
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === '+' || e.key === '=') zoomBy(.9); else if (e.key === '-') zoomBy(1.11); });
  $('floors').onclick = e => { if (!e.target.dataset.f) return; const f = +e.target.dataset.f; if (mode === 'walk') { const r = base(lvl(P.y)) === 1 && !inR([17.5, 0, 28.5, 23.3], P.x, P.z); stopTour(); path = null; setFloor(f); if (r && f) P.y = LEVEL[f]; else enter(f ? ROOMS[0] : ROOMS.find(r => r.id === 'park')); } else { setFloor(f); setMode('cut'); } };
  let last = ''; function hud() { const l = lvl(P.y); if (mode === 'walk' && l < 3) setFloor(l); drawMap(mode === 'walk' ? l : FL); const me = $('me'); if (me) { me.style.display = mode === 'walk' ? '' : 'none'; me.setAttribute('transform', `translate(${P.x} ${P.z}) rotate(${-P.yaw * 57.2958})`); } const r = mode === 'walk' && (inR(LIFT.r, P.x, P.z) && LIFT.r ? ROOMS.find(r => r.id === 'lift') : !l && P.x < -.4 && P.z < 51 ? ROOMS.find(r => r.id === 'plot') : !l && (P.x < 0 || P.z > END) ? ROOMS.find(r => r.id === 'road') : ROOMS.find(r => r.l === base(l) && (!r.only || r.only === l) && (inR(r.r, P.x, P.z) || r.back && inR(r.back, P.x, P.z)) && !(r.id === 'living' && P.z > 28.65 && (P.x - 10.4) / 2.85 + (P.z - 28.65) / 3.6 < 1.12))) || null, k = mode + FL + (r ? r.n : ''); if (k === last || (mode === 'walk' && !r)) return; last = k; $('room').textContent = r ? r.n : mode === 'cut' ? ['Ground floor', 'First floor', 'Second floor'][FL] : mode === 'site' ? 'At the dead end' : 'Whole building'; $('size').textContent = r ? (r.l === 1 && FL === 2 ? 'Second floor, ' : '') + r.s : mode === 'cut' && !FL ? 'Parking, watchman room and toilet, stairs and lift' : mode === 'cut' ? '2 BHK, 27\'-6" × 45\', plus ' + (FL === 2 ? 'a room and balcony' : 'the porch area') + ' in front' : mode === 'site' ? 'Neighbours traced from the satellite view; their heights are approximate' : 'Open parking, two floors, terrace'; document.querySelectorAll('[data-r]').forEach(b => { const on = !!r && ROOMS[b.dataset.r].n === r.n; b.setAttribute('aria-pressed', on); if (on) { const q = $('rooms'); q.scrollLeft = b.offsetLeft - q.offsetLeft - q.clientWidth / 2 + b.offsetWidth / 2; } }); }

  // ---------- input ----------
  const ptr = new Map(); let moved = 0, pinch = 0; const ray = new T.Raycaster();
  // hand tool: slides the view instead of turning it. fly: a short glide that brings a chosen spot to the centre
  let hand = false, panning = false, mid = null, fly = null, lastTap = [0, 0, 0];
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  function pan(dx, dy) {
    fly = null; O.spin = false;
    if (mode === 'walk') { stopTour(); path = null; const s = 24 * Math.tan(cam.fov * Math.PI / 360) / innerHeight, S = Math.sin(P.yaw), C = Math.cos(P.yaw), a = -dx * s, f = dy * s * 1.6; tryMove(C * a - S * f, -S * a - C * f); return; }
    const s = 2 * O.d * Math.tan(cam.fov * Math.PI / 360) / innerHeight, S = Math.sin(O.th), C = Math.cos(O.th), c = O.c; c.x -= C * dx * s; c.z += S * dx * s;
    if (O.ph < 1.1) { const k = dy * s / Math.cos(O.ph); c.x -= S * k; c.z -= C * k; } else c.y += dy * s; // from above slide over the ground, from low down slide up and down
    c.x = lim(c.x, -300, 220); c.y = lim(c.y, 0, 95); c.z = lim(c.z, -230, 260);
  }
  function pick(x, y) { ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return ray.intersectObjects(Object.values(GR).filter(g => g.visible), true).find(q => q.object.material !== M.glass && q.object.material.type !== 'MeshBasicMaterial'); }
  function centre(x, y) { // bring whatever is under the pointer to the middle of the screen
    const h = pick(x, y); if (!h) return; stopTour(); path = null; O.spin = false; const p = h.point;
    if (mode === 'walk') { const yaw = face(p.x, p.z), dy = p.y - (P.y + 5.25), pitch = lim(Math.atan2(dy, Math.hypot(p.x - P.x, p.z - P.z)), -1.35, 1.35); fly = { t: 0, yaw0: P.yaw, yaw1: turn(P.yaw, yaw, 1), p0: P.pitch, p1: pitch }; }
    else fly = { t: 0, a: [O.c.x, O.c.y, O.c.z], b: [p.x, Math.max(0, p.y), p.z], d0: O.d, d1: Math.max(Math.min(O.d, 45), O.d * .7) };
    if (calm) fly.t = 1;
  }
  function glide(dt) { if (!fly) return; const f = fly; f.t = Math.min(1, f.t + dt * 1.7); const k = f.t * f.t * (3 - 2 * f.t), m = (a, b) => a + (b - a) * k; if (f.a) { O.c.set(m(f.a[0], f.b[0]), m(f.a[1], f.b[1]), m(f.a[2], f.b[2])); O.d = m(f.d0, f.d1); } else { P.yaw = m(f.yaw0, f.yaw1); P.pitch = m(f.p0, f.p1); } if (f.t === 1) fly = null; }
  canvas.oncontextmenu = e => e.preventDefault();
  canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) { moved = 0; panning = hand || e.button === 1 || e.button === 2 || e.shiftKey; if (e.button === 1) e.preventDefault(); } mid = null; O.spin = false; canvas.style.cursor = 'grabbing'; canvas.focus({ preventScroll: true }); };
  canvas.onpointermove = e => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); p[0] = e.clientX; p[1] = e.clientY;
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && mode !== 'walk') zoom(pinch / d); pinch = d; const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (mid) pan(c[0] - mid[0], c[1] - mid[1]); mid = c; return; }
    if (panning) { if (moved > 3) pan(dx, dy); return; } if (moved > 6) fly = null;
    if (mode === 'walk') { if (moved > 6) { stopTour(); P.yaw += dx * .0042; P.pitch = Math.max(-1.35, Math.min(1.35, P.pitch + dy * .0042)); } } else { O.th -= dx * .006; O.ph = Math.max(.08, Math.min(1.5, O.ph - dy * .006)); } };
  const zoom = k => O.d = Math.max(9, Math.min(330, O.d * k));
  canvas.onpointerup = canvas.onpointercancel = e => { ptr.delete(e.pointerId); pinch = 0; mid = null; canvas.style.cursor = ''; if (moved < 7 && e.type === 'pointerup' && !e.button) { const n = performance.now(), dbl = n - lastTap[0] < 380 && Math.hypot(e.clientX - lastTap[1], e.clientY - lastTap[2]) < 28; lastTap = dbl ? [0, 0, 0] : [n, e.clientX, e.clientY]; if (dbl) { centre(e.clientX, e.clientY); return; } } if (e.button) return; if (moved < 7 && mode === 'walk' && e.type === 'pointerup') { ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); const h = ray.intersectObjects([GR.F, GR.G, GR.C, GR.F2, GR.C2, GR.T], true).find(q => q.object.material !== M.glass && q.object.material.type !== 'MeshBasicMaterial'); if (h) { stopTour(); path = route(P.x, P.z, P.y, h.point.x, h.point.z, Math.abs(h.point.y - P.y) > 5 ? P.y : h.point.y); } } };
  canvas.onwheel = e => { e.preventDefault(); if (mode === 'walk') { stopTour(); const s = -Math.sign(e.deltaY) * .5; tryMove(-Math.sin(P.yaw) * s, -Math.cos(P.yaw) * s); } else { O.spin = false; zoom(Math.exp(e.deltaY * .001)); } };
  const KEY = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', KeyQ: 'tl', ArrowRight: 'tr', KeyE: 'tr', ShiftLeft: 'run', ShiftRight: 'run' };
  addEventListener('keydown', e => { const k = KEY[e.code]; if (!k || e.ctrlKey || e.metaKey || e.altKey) return; if (e.target.closest?.('button') && e.code.startsWith('Arrow')) canvas.focus(); e.preventDefault(); if (mode === 'walk') { keys.add(k); if (k !== 'run') { stopTour(); path = null; } } else if (k !== 'run') { O.spin = false; if (k === 'f' || k === 'b') zoom(k === 'f' ? .94 : 1.06); else O.th += k === 'l' || k === 'tl' ? .08 : -.08; } }); addEventListener('keyup', e => keys.delete(KEY[e.code])); addEventListener('blur', () => keys.clear());
  { const s = $('stick'), n = s.firstElementChild, mv = e => { const b = s.getBoundingClientRect(); let x = (e.clientX - b.left - 54) / 40, y = (e.clientY - b.top - 54) / 40; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick = [x, y]; n.style.transform = `translate(${x * 32}px,${y * 32}px)`; }; s.onpointerdown = e => { s.setPointerCapture(e.pointerId); stopTour(); path = null; mv(e); s.onpointermove = mv; }; s.onpointerup = s.onpointercancel = () => { s.onpointermove = null; stick = [0, 0]; n.style.transform = ''; }; }
  $('lift').onclick = e => { const l = e.target.dataset.l; if (l !== undefined && !LIFT.busy) { LIFT.to = LEVEL[l]; LIFT.busy = Math.abs(LIFT.to - LIFT.y) > .1; } };

  // ---------- frame ----------
  function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  addEventListener('resize', () => { resize(); if (mode !== 'walk') O.d = Math.max(O.d, 66 / Math.min(1, cam.aspect)); });
  let bob = 0; const v = new V3();
  function step(dt) {
    zoomTick(dt); glide(dt);
    if (mode === 'walk') {
      let f = (keys.has('f') ? 1 : 0) - (keys.has('b') ? 1 : 0) - stick[1], s = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) + stick[0]; P.yaw += ((keys.has('tl') ? 1 : 0) - (keys.has('tr') ? 1 : 0)) * dt * 1.7;
      const n = Math.max(1, Math.hypot(f, s)), sp = (keys.has('run') ? 11 : 6.2) * dt / n, S = Math.sin(P.yaw), C = Math.cos(P.yaw); let go = 0;
      if (f || s) { tryMove((-S * f + C * s) * sp, (-C * f - S * s) * sp); go = 1; }
      if (path?.length) { let [x, z] = path[0]; const d = Math.hypot(x - P.x, z - P.z), q = Math.min(d, 5.6 * dt); if (d < .3) path.shift(); else { P.x += (x - P.x) / d * q; P.z += (z - P.z) / d * q; } const a = path[Math.min(5, path.length - 1)]; if (tour && a && Math.hypot(a[0] - P.x, a[1] - P.z) > .8) { P.yaw = turn(P.yaw, face(...a), 1 - Math.exp(-dt * 3.2)); P.pitch += (-.06 - P.pitch) * dt * 2; } go = 1; }
      if (tour && !path?.length) { const [r] = TOUR[tour.i]; P.yaw = turn(P.yaw, face(...r.to) + (tour.wait < 2.6 ? Math.sin((2.6 - tour.wait) * 1.2) * .35 : 0), 1 - Math.exp(-dt * 3)); P.pitch += (lookPitch(r) - P.pitch) * dt * 3; if ((tour.wait -= dt) < 0) { if (++tour.i >= TOUR.length) { stopTour(); hint('That is the whole house. Walk on from here, or pick a room below.'); } else { const [q, l] = TOUR[tour.i]; path = route(P.x, P.z, P.y, ...q.at, LEVEL[l]); tour.wait = 4; } } }
      const fy = floorAt(P.x, P.z, P.y); P.y += (fy - P.y) * Math.min(1, dt * 11); if (Math.abs(fy - P.y) < .01) P.y = fy; bob += go * dt * 9; cam.position.set(P.x, P.y + 5.25 + (calm ? 0 : Math.sin(bob) * .035 * go), P.z); cam.rotation.set(P.pitch, P.yaw, 0);
      const l = lvl(P.y), inside = inR(LIFT.r, P.x, P.z), near = l < 3 && P.x > 19 && P.x < 28.5 && P.z > 15.5 && P.z < 25; $('lift').hidden = !inside || LIFT.busy; if (inside) document.querySelectorAll('#lift button').forEach(b => b.hidden = Math.abs(LEVEL[b.dataset.l] - LIFT.y) < 1); if (near && !inside && !LIFT.busy) { LIFT.to = LEVEL[l]; }
      const want = Math.abs(LIFT.to - LIFT.y) > .02, shut = LIFT.doors.every(d => d.t < .02); if (want && shut) { const d = LIFT.to - LIFT.y, q = Math.sign(d) * Math.min(Math.abs(d), 3.6 * dt); LIFT.y += q; if (inside) P.y = LIFT.y; } else if (!want) { LIFT.y = LIFT.to; LIFT.busy = false; } for (const d of LIFT.doors) { const op = !want && Math.abs(LEVEL[d.l] - LIFT.y) < .05 && near; d.t += Math.max(-dt * 1.4, Math.min(dt * 1.4, (op ? 1 : 0) - d.t)); d.a.position.z = 19.7 - d.t * 1.5; d.c.position.z = 21.3 + d.t * 1.5; }
    } else { if (O.spin) O.th += dt * .05; cam.position.set(O.c.x + O.d * Math.sin(O.ph) * Math.sin(O.th), O.c.y + O.d * Math.cos(O.ph), O.c.z + O.d * Math.sin(O.ph) * Math.cos(O.th)); cam.lookAt(O.c); }
    for (const m of movers) { const op = mode === 'cut' ? 1 : mode === 'walk' && Math.abs(P.y - m.y) < 2 && Math.hypot(P.x - m.cx, P.z - m.cz) < 4.6 ? 1 : 0; if (m.t !== op) { m.t += Math.max(-dt * 2, Math.min(dt * 2, op - m.t)); m.set(m.t * m.t * (3 - 2 * m.t)); } }
    LIFT.car.position.y = LIFT.y; LIFT.car.visible = mode !== 'cut' || LIFT.y < LEVEL[FL] + 1;
    if (!calm) for (const f of FANS) f.rotation.y -= dt * 5;
    const o = mode === 'walk' ? cam.position : O.c, by = LAMPS.filter(l => mode === 'walk' || mode !== 'cut' && l[4] || mode === 'cut' && (FL === 2 ? l[1] > TF && l[1] < TF + FF : FL ? l[1] > 12 && l[1] < TF : l[1] < FF)).map(l => [(l[0] - o.x) ** 2 + 9 * (l[1] - o.y) ** 2 * (mode === 'walk') + (l[2] - o.z) ** 2 - (l[3] * 60 + (l[4] ? 900 : 0)) * (mode !== 'walk'), l]).sort((a, b) => a[0] - b[0]); pool.forEach((p, i) => { const l = by[i]?.[1]; if (!l) { p.intensity = 0; return; } p.position.set(l[0], l[1], l[2]); p.intensity = lampK * l[3] * (mode === 'cut' && (time === 'morning' || time === 'afternoon') ? 0 : 1); }); sky.position.copy(cam.position); rainStep(dt);
  }
  function draw() { if (dirty) { R.shadowMap.needsUpdate = true; dirty = false; } R.render(scene, cam); hud(); const site = mode === 'site'; $('labels').hidden = mode !== 'cut' && !site; if (mode === 'cut' || site) { const mr = $('map').getBoundingClientRect(), put = []; for (const l of site ? labels : tags) l.b.style.visibility = 'hidden'; for (const l of site ? tags : labels) { if (!site && (l.r.only && l.r.only !== FL || (FL ? ['watch', 'wtoi'].includes(l.r.id) : l.r.l === 1 && l.r.id !== 'lift'))) { l.b.style.visibility = 'hidden'; continue; } v.copy(l.p); if (!site && l.r.l === 1) v.y += (FL - 1) * FF; v.project(cam); const x0 = (v.x + 1) / 2 * innerWidth, y0 = (1 - v.y) / 2 * innerHeight, w = l.w || (l.w = l.b.offsetWidth), bad = (x, y) => v.z > 1 || put.some(q => Math.abs(q[0] - x) < (q[2] + w) / 2 + 3 && Math.abs(q[1] - y) < 33) || y < 100 && x < 370 || x + w / 2 > mr.left && x - w / 2 < mr.right && y + 16 > mr.top && y - 16 < mr.bottom || y > innerHeight - 160, nudge = [[0, 0], [0, -34], [0, 34], [-45, 0], [45, 0], [-45, 34], [45, -34], [-45, -34], [45, 34], [-90, 0], [90, 0]].find(d => !bad(x0 + d[0], y0 + d[1])), clash = !nudge, [x, y] = clash ? [x0, y0] : [x0 + nudge[0], y0 + nudge[1]]; l.b.style.visibility = clash ? 'hidden' : ''; if (!clash) put.push([x, y, w]); l.b.style.transform = `translate(${x - w / 2}px,${y - 16}px)`; } } }
  // if the computer struggles, draw fewer pixels instead of dropping lights
  let slow = 0, eased = false; const watch = ms => { if (eased || document.hidden || ms > 1000) return; slow = Math.max(0, slow + (ms > 45 ? 1 : -1)); if (slow > 50) { eased = true; R.setPixelRatio(1); resize(); } };
  let t0 = 0; function loop(t) { watch(t - t0); if (!window.HOLD) { const dt = Math.min(.05, (t - t0) / 1000 || 0); step(dt); draw(); } t0 = t; requestAnimationFrame(loop); }
  setTime('morning'); mode = ''; setMode('site'); window.DBG = { drops, rings, wetU, pool, LAMPS, street, bulb, bulbHalo, streetHalo, P, O, centre, pan, step, draw, route, hit, floorAt, enter, setMode, setTime, startTour, tour: () => tour, LIFT, R, cam }; requestAnimationFrame(loop);
}

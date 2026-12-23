// SST The Art of Play: property rounds in first person (MG-18, 19, 20, 21, 25). Presentation only.
// One scene for every round in js/yardwork.js: walk a short gold route between real places, do a small hands-on step at each and see
// it change, then settle once. No timer, no fail state; every clue is text as well as picture; the action button does every step
// without dragging. Finished stops count even if the player leaves early (drains excepted: they only help when all are clear).
const CSS = '#hubfp .yd{position:absolute;left:8px;right:8px;top:calc(62px + env(safe-area-inset-top));background:#13202af7;border:1px solid #4e606b;border-radius:12px;padding:9px 11px;font-size:13px;line-height:1.35;color:#eef2ee;pointer-events:auto;max-height:52vh;overflow:auto}' +
  '#hubfp .yd.hide{display:none}#hubfp .yd h4{margin:0 0 3px;font-size:15px}#hubfp .yd p{margin:3px 0}#hubfp .yd .sub{font-size:12px;color:#b9c6c9}' +
  '#hubfp .yd-dots{display:flex;gap:5px;margin:0 0 5px}#hubfp .yd-dots i{height:5px;flex:1;border-radius:3px;background:#3a4a55}#hubfp .yd-dots i.on{background:#f2c94c}#hubfp .yd-dots i.ok{background:#63b57c}' +
  '#hubfp .yd-pad{margin-top:7px;height:104px;border-radius:14px;border:2px dashed #ffffff66;background:#0d161d99;display:flex;align-items:center;justify-content:center;text-align:center;font-size:15px;font-weight:760;touch-action:none;user-select:none;-webkit-user-select:none;position:relative;overflow:hidden}' +
  '#hubfp .yd-pad.on{border-style:solid;border-color:#ffd36b}#hubfp .yd-pad i{position:absolute;left:0;bottom:0;top:0;width:0;background:#f2c94c33}#hubfp .yd-pad span{position:relative}' +
  '#hubfp .yd-row{display:flex;gap:7px;margin-top:7px;flex-wrap:wrap}#hubfp .yd-row button{flex:1 1 28%;min-height:46px;padding:0 6px;font-size:13px}#hubfp .yd-row button.no{opacity:.6}#hubfp .yd-row button.hit{background:#1d4029;border-color:#4f9a64}' +
  '#hubfp .yd-find{margin:6px 0 0;padding:6px 8px;border-radius:8px;background:#1f3140;border:1px solid #4f6878}#hubfp .yd-find.hit{background:#3a2a1a;border-color:#c08a3a}' +
  '@media (max-height:700px){#hubfp .yd-pad{height:84px}#hubfp .yd{font-size:12.5px;max-height:50vh}}';
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const COPY = {
  debris: { go: 'Rake here', head: 'Storm debris', text: 'Branches and litter have washed up here.', pad: 'Swipe back and forth<br>to rake it clear', step: 'Rake once', done: 'CLEAR', swipe: true },
  drains: { go: 'Look at the drain', head: 'Storm drain', text: 'Leaves are matted over the grate and water is standing on it.', pad: 'Swipe across the grate<br>to pull the leaves off', step: 'Pull leaves off', done: 'WATER IS DRAINING', swipe: true },
  bags: { go: 'Lay bags here', head: 'Sandbag line', text: 'Two staggered layers across the doors turn the water aside.', pad: 'Tap or hold<br>to lay each bag', step: 'Lay a bag', done: 'LINE IS UP' },
  leaks: { go: 'Look for the leak', head: 'Storm-damaged unit', text: 'Water is getting in. Look for where it is wet, then check that place.', pad: 'Hold to pull the tarp<br>across and strap it', step: 'Strap it (steady)', done: 'COVERED' },
  lights: { go: 'Look at the light', head: 'Worn light', text: 'Still working, but wearing toward dim.', pad: 'Hold to twist<br>with the pole tool', step: 'Twist (steady)', done: 'BRIGHT AGAIN' },
  curb: { go: 'Sweep here', head: 'Visitor route', text: 'Scuffs and grit where customers walk in.', pad: 'Swipe back and forth<br>to sweep it', step: 'Sweep once', done: 'SPOTLESS', swipe: true },
};

// o: { sim, kind, title, stops, kit, hours, leakText, onFinish(doneIds) -> {ok,msg}, onLeave(doneIds) -> {ok,msg} }
export function yardActivity(o) {
  const { sim, kind, stops } = o, s = sim.s, C = COPY[kind];
  let ctx = null, THREE, panel = null, at = 0, phase = 'walk', prog = 0, settled = false, key = '', t = 0, holding = false, full = false, lastX = 0, lastY = 0, moved = 0, wrap = null, seen = {};
  const done = [], scenes = [], geos = [], mats = [];
  const st = () => stops[at], per = kind === 'bags' ? 7 : C.swipe ? 5 : 1;
  const near = () => { const c = st(); return c && ctx.P.f === (c.f || 0) && Math.hypot(ctx.P.x - (c.x + 0.5), ctx.P.z - (c.y + 0.5)) < 1.05; };
  const total = () => stops.length;

  // ---------------------------------------------------------------- the places (this round's own props; disposed on leave)
  const mesh = (g, m, x, y, z, sx = 1, sy = 1, sz = 1, parent = wrap) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.scale.set(sx, sy, sz); parent.add(e); return e; };
  function build() {
    THREE = ctx.THREE; wrap = new THREE.Group(); ctx.G.add(wrap);
    const box = new THREE.BoxGeometry(1, 1, 1), disc = new THREE.CircleGeometry(1, 28), ball = new THREE.SphereGeometry(1, 10, 8), bag = new THREE.CapsuleGeometry(0.5, 0.75, 4, 10); disc.rotateX(-Math.PI / 2); bag.rotateZ(Math.PI / 2); geos.push(box, disc, ball, bag);
    const M = (color, x = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...x }); mats.push(m); return m; };
    const leaf = [M(0x7a5a30), M(0x59692f), M(0x93733a), M(0x8d8f86)], iron = M(0x23282c, { metalness: 0.5, roughness: 0.5 }), rim = M(0x5c656b, { metalness: 0.4 }), sand = [M(0xc9b17c), M(0xb89e68)], tarp = M(0x2f6fb5, { side: THREE.DoubleSide, roughness: 0.6 }), rope = M(0xe4dcc4), drop = M(0x7fc3ea, { emissive: 0x2a6a94, emissiveIntensity: 0.6 });
    const film = (color, opacity) => { const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }); mats.push(m); return m; };
    stops.forEach((c, n) => {
      const g = new THREE.Group(), y0 = (c.f || 0) * ctx.FLOOR_H + 0.012, S = { g, bits: [], n }; wrap.add(g); scenes.push(S);
      const u = c.unit != null ? s.objects[c.unit] : c.units ? s.objects[c.units[Math.floor(c.units.length / 2)]] : null;
      const d = u?.dir || [0, 1];
      S.face = u ? { x: u.x + u.w / 2 + d[0] * u.w / 2, z: u.y + u.h / 2 + d[1] * u.h / 2 } : { x: (c.tx ?? c.x) + 0.5, z: (c.ty ?? c.y) + 0.5 }; S.dir = d; S.y = y0 + 0.08;
      const rnd = (k) => { const v = Math.sin((n + 1) * 91.7 + k * 47.3) * 43758.5; return v - Math.floor(v); };
      if (kind === 'debris' || kind === 'curb' || kind === 'drains') {
        const R = kind === 'drains' ? 0.24 : 0.42, count = kind === 'curb' ? 22 : 30;
        if (kind === 'drains') {
          mesh(box, rim, S.face.x, y0, S.face.z, 0.5, 0.012, 0.36, g); mesh(box, iron, S.face.x, y0 + 0.006, S.face.z, 0.44, 0.012, 0.3, g);
          for (let k = 0; k < 6; k++) mesh(box, rim, S.face.x - 0.17 + k * 0.068, y0 + 0.014, S.face.z, 0.018, 0.012, 0.28, g);
          S.pool = mesh(disc, film(0x4d86a8, 0.42), S.face.x, y0 + 0.024, S.face.z, 0.5, 1, 0.42, g);
        } else S.pool = mesh(disc, film(kind === 'curb' ? 0x5a4c3a : 0x4f4532, 0.34), S.face.x, y0 + 0.004, S.face.z, 0.55, 1, 0.5, g);
        for (let k = 0; k < count; k++) {
          const a = rnd(k) * 6.28, r = Math.sqrt(rnd(k + 40)) * R, b = mesh(box, leaf[k % 4], S.face.x + Math.cos(a) * r, y0 + 0.02 + rnd(k + 9) * 0.015, S.face.z + Math.sin(a) * r, 0, 0.007, 0, g);
          const big = kind === 'debris' && k < 5; b.scale.set(big ? 0.26 : kind === 'curb' ? 0.025 : 0.06, big ? 0.018 : 0.007, big ? 0.018 : kind === 'curb' ? 0.02 : 0.035); b.rotation.y = rnd(k + 3) * 6.28; S.bits.push(b);
        }
      } else if (kind === 'bags') {
        const across = !!d[0], put = (k, layer) => { const off = (k - (layer ? 1 : 1.5)) * 0.27, b = mesh(bag, sand[(k + layer) % 2], S.face.x + d[0] * 0.14 + (across ? 0 : off), y0 + 0.045 + layer * 0.078, S.face.z + d[1] * 0.14 + (across ? off : 0), 0.15, 0.085, 0.13, g); if (across) b.rotation.y = Math.PI / 2; b.visible = false; S.bits.push(b); };
        for (let k = 0; k < 4; k++) put(k, 0); for (let k = 0; k < 3; k++) put(k, 1);
      } else if (kind === 'leaks') {
        // the leak is visible before it is named: a streak from the roof, a soaked sill, or a split side panel
        S.y = y0 + 0.33; const w = d[0] ? u.h : u.w, half = Math.min(0.36, w * 0.42), side = { x: d[1], z: -d[0] }, turn = Math.atan2(d[0], d[1]), wet = film(0x123247, 0.62), torn = film(0x1a1512, 0.95);
        const at3 = (q, up, out = 0.05) => [S.face.x + d[0] * out + side.x * q, y0 + up, S.face.z + d[1] * out + side.z * q], put = (m, q, up, sx, sy, roll = 0, out) => { const e = mesh(box, m, ...at3(q, up, out), sx, sy, 0.004, g); e.rotation.set(0, turn, roll); return e; };
        S.wet = c.cause === 'roof' ? [put(torn, half * 0.45, 0.66, 0.42, 0.022, -0.09), put(wet, half * 0.45, 0.36, 0.1, 0.56), put(wet, half * 0.3, 0.45, 0.04, 0.36), put(wet, half * 0.62, 0.5, 0.05, 0.28)]
          : c.cause === 'sill' ? [put(wet, 0, 0.1, half * 1.9, 0.13), put(wet, -half * 0.4, 0.2, 0.3, 0.09), put(torn, half * 0.2, 0.035, half * 0.9, 0.02, 0.03)]
          : [put(torn, -half * 0.8, 0.4, 0.02, 0.44, 0.07, 0.055), put(wet, -half * 0.66, 0.31, 0.17, 0.46)];
        const l = { roof: [half * 0.45, 0.6], sill: [half * 0.2, 0.1], wall: [-half * 0.76, 0.44] }[c.cause], q3 = at3(l[0], l[1], 0.07); S.leak = { x: q3[0], y: q3[1], z: q3[2] };
        for (let k = 0; k < 4; k++) { const b = mesh(ball, drop, ...q3, 0.013, 0.024, 0.013, g); b.visible = false; S.bits.push(b); }
        S.pool = mesh(disc, film(0x4d86a8, 0.5), ...at3(l[0], 0.006, 0.24), 0.3, 1, 0.17, g);
        S.tarp = new THREE.Group(); g.add(S.tarp); S.tarp.position.set(...at3(0, 0.7, 0.085)); S.tarp.rotation.y = turn; S.tarp.visible = false;
        const tw = Math.min(1.05, w * 0.92), dark = M(0x25598f, { roughness: 0.7 }); mesh(box, tarp, 0, -0.32, 0, tw, 0.64, 0.01, S.tarp);
        for (let k = 1; k < 5; k++) mesh(box, dark, (k / 5 - 0.5) * tw, -0.32, 0.006, 0.012, 0.62, 0.006, S.tarp); // folds
        for (const v of [-0.12, -0.5]) mesh(box, rope, 0, v, 0.012, tw * 1.02, 0.016, 0.008, S.tarp);
        for (const q of [-0.47, 0.47]) for (const v of [-0.04, -0.6]) mesh(ball, rope, q * tw, v, 0.012, 0.017, 0.017, 0.01, S.tarp);
      } else if (kind === 'lights') {
        const obj = s.objects[c.obj], inside = sim.D.shellAt[sim.idx(c.tx, c.ty)], top = (c.f || 0) * ctx.FLOOR_H + (obj?.mount ? ctx.FLOOR_H * 0.86 : inside ? 1.6 : 2.6); S.y = top; S.up = true;
        const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 31); gr.addColorStop(0, 'rgba(255,246,220,1)'); gr.addColorStop(0.35, 'rgba(255,224,150,.6)'); gr.addColorStop(1, 'rgba(255,210,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
        const tex = new THREE.CanvasTexture(cv), sm = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.3 }); geos.push(tex); mats.push(sm); S.glow = new THREE.Sprite(sm); S.glow.position.set(S.face.x, top, S.face.z); S.glow.scale.set(0.5, 0.5, 1); g.add(S.glow);
        S.pole = mesh(box, rim, S.face.x, top - 0.3, S.face.z, 0.016, 0.55, 0.016, g); S.pole.visible = false;
      }
    });
  }
  function show(S, p) { // the visible state of a stop at progress p (0..1)
    if (kind === 'bags') S.bits.forEach((b, i) => { b.visible = i < Math.round(p * S.bits.length); });
    else if (C.swipe) { S.bits.forEach((b, i) => { b.visible = i >= Math.round(p * S.bits.length); }); S.pool.material.opacity = (kind === 'drains' ? 0.42 : 0.34) * (1 - p); if (kind === 'drains') S.pool.scale.set(0.5 * (1 - p * 0.8), 1, 0.42 * (1 - p * 0.8)); }
    else if (kind === 'leaks') { S.tarp.visible = p > 0.02; S.tarp.scale.y = Math.max(0.05, p); for (const e of S.wet) e.visible = p < 0.9; S.pool.material.opacity = 0.5 * (1 - p * 0.7); }
    else if (kind === 'lights') { S.glow.material.opacity = 0.3 + 0.6 * p; S.glow.scale.setScalar(0.5 + 0.35 * p); S.pole.visible = p > 0 && p < 1; S.pole.rotation.y = p * 9; }
  }

  // ---------------------------------------------------------------- flow
  function settleView() { // step back so the work sits in the open band between the panel and the controls
    const S = scenes[at], c = st(), i = sim.idx(c.x, c.y), T = S.face, want = S.up ? 1.9 : 0.8;
    const ring = [...ctx.allowed(c.f || 0, i, false)], cells = [i, ...ring, ...(S.up ? ring.flatMap((j) => [...ctx.allowed(c.f || 0, j, false)]) : [])].map((j) => ({ x: (j % s.W) + 0.5, z: ((j / s.W) | 0) + 0.5 })).filter((q) => ctx.standable(c.f || 0, sim.idx(Math.floor(q.x), Math.floor(q.z))));
    const facing = c.unit != null || c.units; let best = null;
    for (const q of cells) { const dx = q.x - T.x, dz = q.z - T.z, d = Math.hypot(dx, dz), front = facing ? (dx * S.dir[0] + dz * S.dir[1]) / Math.max(0.01, d) : 1, k = Math.abs(d - want) + (1 - front) * 2; if (d > 0.4 && (!best || k < best.k)) best = { ...q, k }; }
    const reachBack = kind === 'leaks' ? 1.15 : 1.02;
    if (facing) { const q = { x: T.x + S.dir[0] * reachBack, z: T.z + S.dir[1] * reachBack }; if (ctx.standable(c.f || 0, sim.idx(Math.floor(q.x), Math.floor(q.z)))) best = q; } // square to the door
    if (best) { ctx.P.x = best.x; ctx.P.z = best.z; }
    ctx.stopPath(); ctx.lookAt(T.x, T.z); const d = Math.max(0.3, Math.hypot(T.x - ctx.P.x, T.z - ctx.P.z)), eye = (c.f || 0) * ctx.FLOOR_H + ctx.EYE, fov = ctx.fpCam.fov * Math.PI / 360, frac = S.up ? 0.6 : 0.64;
    ctx.P.pitch = clamp(Math.atan2(S.y - eye, d) + Math.atan((2 * frac - 1) * Math.tan(fov)), -0.95, 0.95);
  }
  function begin() { phase = kind === 'leaks' ? 'find' : 'work'; prog = 0; seen = {}; ctx.host.querySelector('.hf-hint')?.classList.remove('show'); ctx.sfx('click'); settleView(); render(); }
  function look(k) { seen[k] = true; const hit = k === st().cause; ctx.sfx(hit ? 'attention' : 'click'); if (hit) phase = 'work'; render(); }
  function push(v) {
    if (phase !== 'work' || settled || full) return; const before = Math.floor(prog * per + 1e-6); prog = clamp(prog + v, 0, 1); show(scenes[at], prog);
    const bar = panel?.querySelector('.yd-pad i'); if (bar) bar.style.width = prog * 100 + '%';
    if (Math.floor(prog * per + 1e-6) > before && prog < 1) ctx.sfx('click');
    if (prog >= 0.999) complete();
  }
  function complete() {
    prog = 1; show(scenes[at], 1); done.push(st().id); ctx.sfx('confirm');
    // Removing the pad under a finger makes the browser swallow the next tap, so the pad stays until the finger lifts.
    if (holding) { full = true; const x = panel?.querySelector('.yd-pad span'); if (x) x.textContent = C.done; } else advance();
  }
  function advance() {
    full = false;
    if (at + 1 < total()) { at++; phase = 'walk'; prog = 0; ctx.P.pitch = -0.08; ctx.hint(`${C.done} · ${total() - at} to go`, 2.6); } else phase = 'done';
    render();
  }
  function finish() {
    if (settled || phase !== 'done' || ctx.isBusy()) return; settled = true; const r = o.onFinish(done);
    if (r?.ok) { ctx.sfx('complete'); ctx.finish({ ok: true, title: C.done.charAt(0) + C.done.slice(1).toLowerCase(), msg: r.msg }); } else ctx.end(r || { ok: false, msg: 'The round could not be completed.' });
  }
  function bind() {
    const pad = panel.querySelector('.yd-pad'); if (!pad) return;
    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); holding = true; moved = 0; lastX = e.clientX; lastY = e.clientY; ctx.stats.inputs++; pad.classList.add('on'); try { pad.setPointerCapture(e.pointerId); } catch {} if (kind === 'bags') push(1 / per); });
    pad.addEventListener('pointermove', (e) => { if (!holding || !C.swipe) return; e.stopPropagation(); moved += Math.hypot(e.clientX - lastX, e.clientY - lastY); lastX = e.clientX; lastY = e.clientY; while (moved >= 90 && holding) { moved -= 90; push(1 / per); } });
    const up = (e) => { e?.stopPropagation?.(); holding = false; pad.classList.remove('on'); if (full) advance(); }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('lostpointercapture', up);
  }
  function render() {
    if (!panel) return; const k = [phase, at, settled, Object.keys(seen).join()].join('|'); if (k === key) return; key = k;
    const c = st(), dots = `<div class="yd-dots" aria-hidden="true">${stops.map((_, n) => `<i class="${n < done.length ? 'ok' : n === at ? 'on' : ''}"></i>`).join('')}</div>`, count = `${Math.min(at + 1, total())} of ${total()}`;
    let h = '';
    if (phase === 'find') h = `${dots}<h4>${esc(c.name)} · ${count}</h4><p>${C.text}</p>${Object.keys(seen).map((q) => `<div class="yd-find">${esc(o.leakText[q].clear)}</div>`).slice(-1).join('')}<div class="yd-row">${Object.entries(o.leakText).map(([q, x]) => `<button data-k="${q}" class="${seen[q] ? 'no' : ''}">${esc(x.spot)}</button>`).join('')}</div>`;
    else if (phase === 'work') h = `${dots}<h4>${esc(kind === 'drains' || kind === 'bags' || kind === 'leaks' ? c.name : C.head)} · ${count}</h4>${kind === 'leaks' ? `<div class="yd-find hit">${esc(o.leakText[c.cause].clue)}</div>` : `<p>${kind === 'lights' ? `${Math.round(c.cond * 100)}% condition. ${o.kit ? 'Fit the new lamp.' : 'Clean the contacts and re-seat it.'}` : C.text}</p>`}<div class="yd-pad" role="button" aria-label="${C.pad.replace('<br>', ' ')}"><i style="width:${prog * 100}%"></i><span>${C.pad}</span></div>`;
    else if (phase === 'done') h = `${dots}<h4>${C.done.charAt(0) + C.done.slice(1).toLowerCase()}</h4><p>${total() === 1 ? 'That’s the one.' : `All ${total()} stops done.`} Pack up to finish the round.</p>`;
    panel.innerHTML = h; panel.classList.toggle('hide', !h); if (phase === 'work') bind();
    panel.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => look(b.dataset.k); });
  }
  // Right after a fast swipe some mobile browsers report the next touch but never send its click. If a tap on Guide or the action
  // button ends without one, deliver it, so a player never has to tap twice.
  const rescues = [];
  function rescue(b) {
    let got = false, timer = 0; const click = () => { got = true; }, up = (e) => { if (e.pointerType !== 'touch' || !e.isPrimary || document.elementFromPoint(e.clientX, e.clientY) !== b) return; got = false; const label = b.textContent; clearTimeout(timer); timer = setTimeout(() => { if (!got && !settled && panel && b.textContent === label && !b.classList.contains('hide')) b.click(); }, 130); };
    b.addEventListener('click', click); b.addEventListener('pointerup', up); rescues.push(() => { clearTimeout(timer); b.removeEventListener('click', click); b.removeEventListener('pointerup', up); });
  }
  const A = {
    task: null,
    init(c) {
      ctx = c; build(); if (!document.getElementById('hubyd-style')) { const e = document.createElement('style'); e.id = 'hubyd-style'; e.textContent = CSS; document.head.appendChild(e); }
      panel = document.createElement('div'); panel.className = 'yd hide'; panel.setAttribute('aria-live', 'polite'); panel.addEventListener('pointerdown', (e) => e.stopPropagation()); ctx.host.appendChild(panel);
      rescue(ctx.ui.guide); rescue(ctx.ui.act); scenes.forEach((S) => show(S, 0)); ctx.hint('Follow the gold. Guide walks you there.', 3.4); render();
    },
    objective() { const c = st(); return phase === 'walk' && !settled ? { kind: 'equipment', f: c.f || 0, x: c.x + 0.5, z: c.y + 0.5, cell: { f: c.f || 0, x: c.x, y: c.y } } : null; },
    action() {
      if (settled) return null; if (phase === 'walk') return near() ? { kind: 'begin', label: C.go } : null;
      if (phase === 'find') { const n = Object.keys(o.leakText).find((q) => !seen[q]); return n ? { kind: 'look', label: 'Check ' + o.leakText[n].spot.toLowerCase() } : null; }
      return phase === 'work' ? { kind: 'step', label: C.step } : { kind: 'ready', label: 'Pack up and finish' }; // 'ready' also acts on release (js/hubplay.js)
    },
    act(k) { if (settled) return; if (k === 'begin') begin(); else if (k === 'look') look(Object.keys(o.leakText).find((q) => !seen[q])); else if (k === 'step') push(kind === 'bags' || C.swipe ? 1 / per : 0.34); else if (k === 'ready') finish(); },
    hud: () => phase === 'done' ? { title: o.title, detail: 'Every stop is done.' } : { title: `${o.title} · ${at + 1}/${total()}`, detail: phase === 'walk' ? `${st().name}. Gold shows the way.` : 'No timer. The clock is held.' },
    inside: () => false,
    tap: () => phase === 'work' || phase === 'find',
    frame(dt, paused) {
      if (paused) return; t += dt; const S = scenes[at];
      if (holding && phase === 'work' && !C.swipe) push(dt / (kind === 'bags' ? 3 : 1.7));
      if (kind === 'leaks') for (const q of scenes) { const wet = !(q.n < done.length) && !(q === S && prog > 0.5); q.bits.forEach((b, i) => { const p = (t * 1.3 + i / 4) % 1; b.visible = wet; b.position.y = q.leak.y - p * Math.max(0.03, q.leak.y - (stops[q.n].f || 0) * ctx.FLOOR_H - 0.02); }); }
      if (kind === 'lights' && !ctx.set.reduce) for (const q of scenes) if (q.n >= done.length && !(q === S && prog > 0)) q.glow.material.opacity = 0.3 + (Math.sin(t * 19 + q.n) > 0.8 ? -0.16 : 0);
    },
    camera() {},
    pauseText: () => kind === 'drains' ? 'The clock is held. Leaving now returns this round: the drains only help when all are clear.' : done.length ? `The clock is held. Leaving keeps the ${done.length} finished stop${done.length === 1 ? '' : 's'} and returns the rest.` : 'The clock is held. Leaving returns this round with no Owner hours used.',
    unsaved: () => !settled && (phase !== 'walk' || done.length > 0),
    leaving: () => kind !== 'drains' && done.length ? { title: 'Leave the round here?', text: `The ${done.length} finished stop${done.length === 1 ? ' counts' : 's count'}. The rest go back with their hours.`, button: 'Keep them and leave' } : null,
    leave() { if (!settled) { settled = true; o.onLeave(done); } },
    dispose() { for (const f of rescues.splice(0)) f(); panel?.remove(); panel = null; if (wrap?.parent) wrap.parent.remove(wrap); for (const x of geos) x.dispose(); for (const m of mats) m.dispose(); },
    get phase() { return phase; }, get at() { return at; }, get done() { return [...done]; }, get prog() { return prog; }, get cause() { return st()?.cause; },
  };
  return A;
}

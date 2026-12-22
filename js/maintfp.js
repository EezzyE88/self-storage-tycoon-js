// SST Activity Hub (MG-HUB-4): the Maintenance Service in first person, one shared scene for MG-07 (jammed roll-up door), MG-08
// (gate keypad fault) and MG-09 (hallway light repair; elevator diagnosis and professional coordination). Presentation only.
// Shared shape: walk to the real faulty object; diagnose it from what it actually shows (every clue is on screen as text, never by
// color or sound alone); fix it with a short, forgiving touch interaction (no timer, no fail state, no guessing); test it and see
// the service restored; then it settles exactly once through the claim callbacks (hubMaintFinish -> finishTask). Leave returns the
// job unchanged. The interactions are fictional and safe: no live electrical work (the keypad is switched off at its labeled
// service switch first), no ladder work (a pole tool), and no elevator repair (the Owner reads the controller and sends a
// professional). The set dressing (debris, keypad, glow) is this job's own and is never saved.
import { noteRecord } from './hubprefs.js';

const CSS = '#hubfp .mt-panel{position:absolute;left:8px;right:8px;top:calc(62px + env(safe-area-inset-top));background:#13202aeb;border:1px solid #4e606b;border-radius:12px;padding:8px 11px;font-size:13px;line-height:1.32;pointer-events:auto;color:#eef2ee;max-height:60vh;overflow:auto}' +
  '#hubfp .mt-panel.hide{display:none}#hubfp .mt-panel h4{margin:0 0 4px;font-size:15px}#hubfp .mt-panel p{margin:3px 0}#hubfp .mt-note{font-size:12px;color:#b9c6c9}' +
  '#hubfp .mt-tag{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.05em;padding:1px 6px;border-radius:6px;background:#2a3b47;border:1px solid #5d7383;margin-right:4px}#hubfp .mt-tag.bad{background:#4a2420;border-color:#a65a4c}#hubfp .mt-tag.warn{background:#4a3c18;border-color:#a88a3a}#hubfp .mt-tag.good{background:#1d4029;border-color:#4f9a64}' +
  '#hubfp .mt-row{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}#hubfp .mt-row button{flex:1 1 auto;min-height:44px}#hubfp .mt-panel button.pri{background:#f2c94c;color:#1b1f22;border-color:#ffe39a;font-weight:760}#hubfp .mt-panel button[disabled]{opacity:.5}' +
  '#hubfp .mt-find{margin:5px 0;padding:6px 8px;border-radius:8px;background:#1f3140;border:1px solid #4f6878;font-size:12.5px}#hubfp .mt-find.hit{background:#3a2a1a;border-color:#c08a3a}' +
  '#hubfp .mt-meter{height:10px;border-radius:6px;background:#3a4a55;overflow:hidden;margin:4px 0}#hubfp .mt-meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f2c94c,#ffe08a)}' +
  '#hubfp .mt-pad{margin-top:8px;height:112px;border-radius:14px;border:2px dashed #ffffff66;background:#0d161d99;display:flex;align-items:center;justify-content:center;text-align:center;font-size:15px;font-weight:760;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none;position:relative;overflow:hidden}' +
  '#hubfp .mt-pad.on{border-style:solid;border-color:#ffd36b;background:#3a3016cc}#hubfp .mt-pad .mt-line{position:absolute;top:8px;bottom:8px;width:4px;margin-left:-2px;background:#8fe0a5;left:50%;opacity:.8}#hubfp .mt-pad .mt-guide{position:absolute;top:14px;bottom:14px;width:10px;margin-left:-5px;border-radius:5px;background:#d9dde0;box-shadow:0 0 6px #000a}#hubfp .mt-pad .mt-zone{position:absolute;top:0;bottom:0;left:44%;width:12%;background:#2f6b3f88}' +
  '#hubfp .mt-wires{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}#hubfp .mt-wires button{min-height:46px;font-weight:760}#hubfp .mt-wires button.sel{outline:3px solid #ffd36b}#hubfp .mt-wires button.done{background:#1d4029;border-color:#4f9a64;color:#cdf3d6}' +
  '#hubfp .mt-status{font-size:13px;font-weight:700;margin-top:4px;min-height:18px}#hubfp .mt-status.good{color:#8fe0a5}#hubfp .mt-status.warn{color:#ffd36b}' +
  '#hubfp .mt-cue{position:absolute;left:50%;top:70%;transform:translate(-50%,-50%);background:#112029e8;border:1px solid #9dc2a1;border-radius:14px;padding:10px 16px;font-size:18px;font-weight:800;letter-spacing:.04em;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}#hubfp .mt-cue.show{opacity:1}' +
  '@media (max-height:700px){#hubfp .mt-pad{height:96px}#hubfp .mt-panel{max-height:64vh;font-size:12.5px}}';
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pc = (v) => Math.round(v * 100) + '%';

// o: { sim, task, token, plan, hours, onFinish() -> {ok,msg}, onLeave(), [elevator] options(), onDispatch(via) -> {ok,msg} }
export function maintActivity(o) {
  const sim = o.sim, s = sim.s, plan = o.plan, kind = plan.kind, obj = s.objects[plan.obj], f = plan.f || 0;
  const cell = plan.cell || { f, x: plan.x, y: plan.y };
  // where the work is: the unit's door face, or the equipment itself; the player stands on the job's service cell
  let face, out;
  if (kind === 'door') {
    const dx = obj.dir[0], dz = obj.dir[1];
    face = { x: obj.x + obj.w / 2 + dx * obj.w / 2, z: obj.y + obj.h / 2 + dz * obj.h / 2 }; out = { x: dx, z: dz };
  } else {
    const ox = obj.x + 0.5, oz = obj.y + 0.5, cx = cell.x + 0.5, cz = cell.y + 0.5, d = Math.hypot(ox - cx, oz - cz);
    out = d > 0.05 ? { x: (cx - ox) / d, z: (cz - oz) / d } : { x: 0, z: 1 };
    face = kind === 'light' ? { x: ox, z: oz } : d > 0.05 ? { x: cx - out.x * 0.46, z: cz - out.z * 0.46 } : { x: ox, z: oz };
  }
  const side = { x: out.z, z: -out.x }; // the player's right while facing the door (checked by projection in the rendered run)
  const doorW = kind === 'door' ? (obj.dir[0] ? obj.h : obj.w) : 1;
  const yawOf = (v) => Math.atan2(-v.x, -v.z);
  const F = plan.fault || {};
  const title = { door: 'Jammed roll-up door', gate: 'Gate keypad', light: 'Hallway light', elevator: 'Elevator' }[kind];
  const where = kind === 'door' ? plan.name : plan.name;

  let ctx = null, THREE = null, phase = 'arrive', settled = false, panel = null, cue = null, cueT = 0, panelKey = '', t0 = 0, status = '';
  let grp = null, glow = null, pool = null, flick = 0, bits = [], marker = null;
  const geos = [], mats = [];
  // the job's own interaction state
  const J = { seen: { left: false, right: false }, found: false, prog: 0, holding: false, x0: 0, w: 1, guide: kind === 'door' && F.cause === 'align' ? (F.side === 'left' ? -0.7 : 0.7) : 0, inZone: 0,
    off: false, sel: null, wires: { PWR: false, DATA: false, GND: false }, on: false, raised: 0, twist: 0, read: false, booked: null, inputs: 0, lift: 0 };
  const hint = (t, d) => ctx && ctx.hint(t, d);
  const atJob = () => ctx && ctx.P.f === (cell.f ?? f) && Math.hypot(ctx.P.x - (cell.x + 0.5), ctx.P.z - (cell.y + 0.5)) < 0.95;
  const workY = () => kind === 'light' ? f * ctx.FLOOR_H + ctx.FLOOR_H * 0.9 : kind === 'door' ? f * ctx.FLOOR_H + 0.22 : f * ctx.FLOOR_H + 0.36;

  // ---------------------------------------------------------------- set dressing (this job's own; disposed on leave)
  function build() {
    THREE = ctx.THREE; grp = new THREE.Group(); ctx.G.add(grp);
    const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 16); geos.push(box, cyl);
    const M = (color, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra }); mats.push(m); return m; };
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,244,214,1)'); gr.addColorStop(0.5, 'rgba(255,226,160,.45)'); gr.addColorStop(1, 'rgba(255,210,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c); geos.push(tex);
    const baseY = f * ctx.FLOOR_H;
    if (kind === 'door') {
      // the two guide tracks either side of the door, with the fault where it really is
      for (const sd of [-1, 1]) {
        const tr = new THREE.Mesh(box, M(0x8d969c, { metalness: 0.6, roughness: 0.4 })); tr.scale.set(0.034, 0.62, 0.04);
        const bend = F.cause === 'align' && ((F.side === 'left') === (sd < 0)) && !settled;
        tr.position.set(face.x + side.x * sd * doorW * 0.44 + out.x * 0.05, baseY + 0.31, face.z + side.z * sd * doorW * 0.44 + out.z * 0.05);
        tr.rotation.y = yawOf(out); grp.add(tr);
        if (bend) { marker = new THREE.Mesh(box, M(0xb98a3a, { metalness: 0.5, roughness: 0.4 })); marker.scale.set(0.04, 0.2, 0.045); marker.position.set(tr.position.x - side.x * sd * 0.05 + out.x * 0.02, baseY + 0.2, tr.position.z - side.z * sd * 0.05 + out.z * 0.02); marker.rotation.y = yawOf(out) + 0.35 * sd; grp.add(marker); }
        if (F.cause === 'debris' && ((F.side === 'left') === (sd < 0))) for (let i = 0; i < 3; i++) {
          const b = new THREE.Mesh(box, M([0x6b5a3a, 0x9a9a8a, 0x4a4e3a][i])); b.scale.set(0.05 + i * 0.01, 0.034, 0.04);
          b.position.set(tr.position.x + out.x * 0.04, baseY + 0.12 + i * 0.055, tr.position.z + out.z * 0.02); b.rotation.set(i, i * 1.3, 0.4 * i); grp.add(b); bits.push(b);
        }
      }
    } else if (kind === 'gate' || kind === 'elevator') {
      // a labeled service panel at chest height (stylized; no exposed wiring is ever drawn live)
      const p = new THREE.Mesh(box, M(kind === 'gate' ? 0x2c3a44 : 0x55606a, { metalness: 0.4 })); p.scale.set(0.12, 0.16, 0.04);
      p.position.set(face.x, baseY + 0.36, face.z); p.rotation.y = yawOf(out); grp.add(p);
      const scr = new THREE.Mesh(box, M(0x0c1a12, { emissive: 0x2a7a4a, emissiveIntensity: 0.5 })); scr.scale.set(0.08, 0.035, 0.01);
      scr.position.set(face.x + out.x * 0.022, baseY + 0.4, face.z + out.z * 0.022); scr.rotation.y = yawOf(out); grp.add(scr); marker = scr;
      if (kind === 'gate') { const post = new THREE.Mesh(cyl, M(0x3a4148, { metalness: 0.5 })); post.scale.set(0.025, 0.3, 0.025); post.position.set(face.x - out.x * 0.02, baseY + 0.15, face.z - out.z * 0.02); grp.add(post); }
    }
    if (kind === 'light') {
      const sm = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.2 }); mats.push(sm);
      glow = new THREE.Sprite(sm); glow.scale.set(0.5, 0.5, 1); glow.position.set(face.x, f * ctx.FLOOR_H + ctx.FLOOR_H * 0.93, face.z); grp.add(glow);
      const pm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.08 }); mats.push(pm);
      const pg = new THREE.PlaneGeometry(1.6, 1.6); geos.push(pg); pool = new THREE.Mesh(pg, pm); pool.rotation.x = -Math.PI / 2; pool.position.set(face.x, f * ctx.FLOOR_H + 0.012, face.z); grp.add(pool);
    }
  }
  function setLight(level) { if (glow) glow.material.opacity = level; if (pool) pool.material.opacity = level * 0.42; }

  // People and parked cars right where you work are not drawn while you do the job (presentation only).
  const hid = new Set();
  function hideNear() {
    const H = ctx.rend.fpHide; if (!H) return;
    const S = ctx.sim.s, cx = cell.x + 0.5, cz = cell.y + 0.5, want = new Set();
    for (const a of S.agents) if ((a.f || 0) === f && Number.isFinite(a.x) && Math.hypot(a.x - ctx.P.x, a.y - ctx.P.z) < 0.55) want.add(a.id);
    for (const v of S.vehicles || []) if (Number.isFinite(v.x) && !f && (Math.hypot(v.x - ctx.P.x, v.y - ctx.P.z) < 1.6 || Math.hypot(v.x - cx, v.y - cz) < 1.4)) want.add('veh' + v.id);
    for (const id of want) if (!H.has(id)) { H.add(id); hid.add(id); }
    for (const id of [...hid]) if (!want.has(id)) { H.delete(id); hid.delete(id); }
  }

  // ---------------------------------------------------------------- phases
  function setPhase(p) { phase = p; panelKey = ''; status = ''; renderPanel(); }
  function showCue(t) { if (!cue) return; cue.textContent = t; cue.classList.add('show'); cueT = 1.4; }
  // turn to the work and tilt so it sits low on screen, below the panel and above the controls
  function faceWork(frac, at = face) {
    ctx.lookAt(at.x, at.z); ctx.stopPath();
    const d = Math.max(0.25, Math.hypot(at.x - ctx.P.x, at.z - ctx.P.z)), eye = f * ctx.FLOOR_H + (ctx.EYE || 0.74), fov = (ctx.fpCam && ctx.fpCam.fov) || 70;
    const below = Math.atan((2 * frac - 1) * Math.tan(fov * Math.PI / 360));
    ctx.P.pitch = clamp(Math.atan2(workY() - eye, d) + below, -0.8, 0.75);
  }
  // a door is inspected from a step back in the aisle (still at the job), looking at the track in question, so the fault is in view
  const trackAt = (sd) => ({ x: face.x + side.x * (sd === 'left' ? -1 : 1) * doorW * 0.44 + out.x * 0.05, z: face.z + side.z * (sd === 'left' ? -1 : 1) * doorW * 0.44 + out.z * 0.05 });
  function stepBack() { if (kind !== 'door') return; ctx.P.x = cell.x + 0.5 + out.x * 0.4; ctx.P.z = cell.y + 0.5 + out.z * 0.4; }
  function arrive() { if (phase !== 'arrive') return; ctx.sfx('click'); stepBack(); setPhase(kind === 'elevator' ? 'read' : 'diagnose'); faceWork(kind === 'light' ? 0.72 : 0.74); }
  const doorOpen = (on) => { if (!ctx.rend.fpOpen) ctx.rend.fpOpen = new Set(); if (on) ctx.rend.fpOpen.add(obj.id); else ctx.rend.fpOpen.delete(obj.id); };
  function settle() {
    if (settled || ctx.isBusy() || phase !== 'done') return;
    const res = o.onFinish(); settled = true;
    if (res && res.ok) {
      const secs = Math.round((performance.now() - t0) / 100) / 10;
      try { noteRecord('fix', secs, 0); } catch {}
      ctx.sfx('complete');
      ctx.finish({ ok: true, title: { door: 'Door running again', gate: 'Keypad working again', light: 'Light restored' }[kind], msg: res.msg + ' ' + fmt(secs) + '.' });
    } else ctx.end(res || { ok: false, msg: 'The job could not be completed.' });
  }
  const fmt = (x) => x >= 60 ? Math.floor(x / 60) + ':' + String(Math.round(x % 60)).padStart(2, '0') : x.toFixed(1) + ' s';

  // ---------------------------------------------------------------- the touch pad (hold or drag; progress is only ever kept)
  function bindPad(onDown, onMove, onUp) {
    const pad = panel && panel.querySelector('.mt-pad'); if (!pad) return;
    const down = (e) => { e.preventDefault(); e.stopPropagation(); if (settled) return; const r = pad.getBoundingClientRect(); J.x0 = e.clientX; J.y0 = e.clientY; J.w = Math.max(80, r.width); J.h = Math.max(60, r.height); J.holding = true; J.inputs++; ctx.stats.inputs++; try { pad.setPointerCapture(e.pointerId); } catch {} try { ctx.g.lastInput = performance.now(); } catch {} onDown && onDown(e); pad.classList.add('on'); };
    const move = (e) => { if (!J.holding) return; e.preventDefault(); e.stopPropagation(); onMove && onMove(e); };
    const up = (e) => { if (e) e.stopPropagation(); if (J.holding) { J.holding = false; onUp && onUp(e); } pad.classList.remove('on'); };
    pad.addEventListener('pointerdown', down); pad.addEventListener('pointermove', move); pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('lostpointercapture', () => { J.holding = false; pad.classList.remove('on'); });
  }
  // what one press of the action button does in each phase (also Space / Enter): the same job, without dragging
  function assist() {
    if (phase === 'fix' && kind === 'door' && F.cause === 'debris') sweep(1);
    else if (phase === 'fix' && kind === 'door') { J.guide = J.guide * 0.45; if (Math.abs(J.guide) < 0.06) { J.guide = 0; J.inZone = 1; straightened(); } }
    else if (phase === 'fix' && kind === 'light') { if (J.raised < 1) { J.raised = 1; status = 'Pole tool at the fixture.'; } else { J.twist = Math.min(1, J.twist + 0.34); if (J.twist >= 1) swapped(); } }
    else if (phase === 'test') { J.lift = Math.min(1, J.lift + 0.34); if (J.lift >= 1) tested(); }
    panelKey = ''; renderPanel(); drawLive();
  }
  // MG-07 fixes
  function sweep(n) {
    for (let i = 0; i < n; i++) { const b = bits.find((x) => x.visible); if (b) { b.visible = false; ctx.sfx('click'); } }
    J.prog = 1 - bits.filter((x) => x.visible).length / Math.max(1, bits.length);
    if (J.prog >= 1) { showCue('TRACK CLEAR'); ctx.sfx('confirm'); setPhase('test'); hint('Hold the pad to lift the door and test it.', 3.5); }
  }
  function straightened() { if (marker) { marker.rotation.y = yawOf(out); marker.material.color.set(0x8d969c); } showCue('GUIDE STRAIGHT'); ctx.sfx('confirm'); setPhase('test'); hint('Hold the pad to lift the door and test it.', 3.5); }
  // MG-09 light
  function swapped() { showCue('NEW LAMP IN'); ctx.sfx('confirm'); setPhase('test'); hint('Flip the test switch.', 3); }
  // shared test: the door runs its full travel; the keypad reads a code; the light comes on
  function tested() {
    if (phase !== 'test') return;
    if (kind === 'door') { doorOpen(true); if (ctx.sfxAt) ctx.sfxAt('rollup', face.x, face.z); else ctx.sfx('rollup'); showCue('RUNS SMOOTHLY'); } // VA-01
    else if (kind === 'gate') { showCue('ACCESS OK'); ctx.sfx('confirm'); if (ctx.sfxAt) ctx.sfxAt('gate', face.x, face.z); } // VA-01: the gate motor runs on test
    else if (kind === 'light') { setLight(1); flick = 0; showCue('LIGHT RESTORED'); ctx.sfx('confirm'); }
    setPhase('done');
  }

  function drawLive() {
    if (!panel) return;
    const meter = panel.querySelector('.mt-meter i'), st = panel.querySelector('.mt-status'), gd = panel.querySelector('.mt-guide');
    let v = 0;
    if (phase === 'fix' && kind === 'door') v = F.cause === 'debris' ? J.prog : 1 - Math.min(1, Math.abs(J.guide) / 0.7);
    else if (phase === 'fix' && kind === 'light') v = (J.raised >= 1 ? 0.4 : J.raised * 0.4) + J.twist * 0.6;
    else if (phase === 'test') v = J.lift;
    if (meter) meter.style.width = (v * 100).toFixed(1) + '%';
    if (gd) gd.style.left = (50 + clamp(J.guide, -1, 1) * 42).toFixed(1) + '%';
    if (st) { st.textContent = status; st.className = 'mt-status ' + (status ? 'good' : ''); }
  }

  // ---------------------------------------------------------------- panel
  function renderPanel() {
    if (!panel) return;
    const key = [phase, settled, J.seen.left, J.seen.right, J.found, J.off, J.on, J.read, J.sel, JSON.stringify(J.wires), J.raised >= 1, J.booked].join('|'); if (key === panelKey) return; panelKey = key;
    let h = '';
    const quick = plan.quick ? 'You do a quick fix: it works again at 72% condition or better, and wears out sooner. A Tech or vendor restores 100%.' : 'Your repair restores it fully.';
    if (kind === 'door' && phase === 'diagnose') {
      const fd = (sd) => sd === F.side ? (F.cause === 'debris' ? 'Grit and a crushed can are packed into the ' + sd + ' track at knee height. The door binds on them.' : 'The ' + sd + ' guide is bent inward at knee height. The door rubs and binds there.') : 'The ' + sd + ' track is clean and straight.';
      h = '<h4>' + esc(title) + ' · ' + esc(where) + '</h4><p><span class="mt-tag bad">JAMMED</span>' + (plan.tenant ? esc(String(plan.tenant).split(' ')[0]) + ' can’t get in' + (plan.days ? ' (' + plan.days + ' day' + (plan.days === 1 ? '' : 's') + ')' : '') + '. ' : '') + 'Check both guide tracks to find where it binds.</p>' +
        ['left', 'right'].map((sd) => J.seen[sd] ? '<div class="mt-find' + (sd === F.side ? ' hit' : '') + '">' + (sd === F.side ? '<b>Found it.</b> ' : '') + esc(fd(sd)) + '</div>' : '').join('') +
        '<div class="mt-row"><button class="mt-l">Inspect left track</button><button class="mt-r">Inspect right track</button></div>' +
        (J.found ? '<div class="mt-row"><button class="pri mt-go">' + (F.cause === 'debris' ? 'Clear the track' : 'Straighten the guide') + '</button></div>' : '') +
        '<p class="mt-note">Owner time: ' + o.hours + 'h, booked like Send Owner. ' + esc(quick) + ' No timer: the clock is held.</p>';
    } else if (kind === 'door' && phase === 'fix') {
      h = F.cause === 'debris'
        ? '<h4>Clear the ' + esc(F.side) + ' track</h4><div class="mt-meter"><i></i></div><div class="mt-pad" role="button" aria-label="Swipe down the track to clear it">Swipe ↓ down the track<br>to brush the debris out</div><div class="mt-status" role="status"></div>'
        : '<h4>Straighten the ' + esc(F.side) + ' guide</h4><div class="mt-meter"><i></i></div><div class="mt-pad" role="button" aria-label="Drag the guide onto the straight line"><span class="mt-zone"></span><span class="mt-line"></span><span class="mt-guide"></span><span style="position:relative">Drag the guide onto<br>the STRAIGHT line</span></div><div class="mt-status" role="status"></div>';
    } else if (kind === 'gate' && phase === 'diagnose') {
      const worn = F.state === 'worn';
      h = '<h4>Gate keypad · diagnose</h4><p><span class="mt-tag good">POWER ON</span>The keypad has power, so this is the reader itself, not the site’s electricity.</p>' +
        (J.read ? '<div class="mt-find hit"><b>Test code:</b> ' + (worn ? 'read in about ' + Math.round(4 + (1 - F.cond) * 14) + ' s (a healthy reader takes about 4 s). <b>Worn reader:</b> tenants wait at the gate.' : '<b>no read.</b> The reader module has failed: codes stop working and tenants are stuck at the gate.') + '</div>' : '') +
        '<div class="mt-row"><button class="' + (J.read ? '' : 'pri ') + 'mt-code">Enter the test code</button>' + (J.read ? '<button class="pri mt-go">Replace the reader module</button>' : '') + '</div>' +
        '<p class="mt-note">Owner time: ' + o.hours + 'h. ' + esc(quick) + '</p>';
    } else if (kind === 'gate' && phase === 'fix') {
      const ws = ['PWR', 'DATA', 'GND'], sym = { PWR: '⚡ PWR', DATA: '≋ DATA', GND: '⏚ GND' };
      h = '<h4>Swap the reader module</h4>' +
        (J.off ? '<p><span class="mt-tag warn">SERVICE SWITCH OFF</span>Safe to work. Move each plug to the new module’s socket with the same label.</p>' +
          '<div class="mt-wires">' + ws.map((w) => '<button class="mt-plug' + (J.wires[w] ? ' done' : J.sel === w ? ' sel' : '') + '" data-w="' + w + '"' + (J.wires[w] ? ' disabled' : '') + '>Plug ' + sym[w] + (J.wires[w] ? ' ✓' : '') + '</button>').join('') + '</div>' +
          '<div class="mt-wires" style="margin-top:8px">' + ws.map((w) => '<button class="mt-sock' + (J.wires[w] ? ' done' : '') + '" data-w="' + w + '"' + (J.wires[w] ? ' disabled' : '') + '>Socket ' + sym[w] + '</button>').join('') + '</div>' +
          (J.sel ? '<p class="mt-note">Holding the ' + J.sel + ' plug: tap the ' + J.sel + ' socket.</p>' : '<p class="mt-note">Tap a plug, then its matching socket. Labels and symbols match; there is no wrong order.</p>') +
          (ws.every((w) => J.wires[w]) ? '<div class="mt-row"><button class="pri mt-on">Service switch ON</button></div>' : '')
          : '<p>First switch the keypad off at its labeled service switch. Never work on a live keypad.</p><div class="mt-row"><button class="pri mt-off">Service switch OFF</button></div>');
    } else if (kind === 'light' && phase === 'diagnose') {
      const out0 = F.state === 'failed';
      h = '<h4>Hallway light · diagnose</h4><p><span class="mt-tag ' + (out0 ? 'bad">OUT' : 'warn">DIM · FLICKERING') + '</span>' + (out0 ? 'The fixture is dark.' : 'The fixture flickers and gives about three quarters of its light.') + '</p>' +
        '<div class="mt-find"><span class="mt-tag good">CIRCUIT ON</span>This light has power, so the lamp module itself is ' + (out0 ? 'dead' : 'failing') + '. (A light with no power would be the site’s electricity, not a repair.)</div>' +
        '<div class="mt-row"><button class="pri mt-go">Swap the lamp module</button></div><p class="mt-note">Owner time: ' + o.hours + 'h. Pole tool from the floor, no ladder. ' + esc(quick) + '</p>';
    } else if (kind === 'light' && phase === 'fix') {
      h = '<h4>Swap the lamp module</h4><div class="mt-meter"><i></i></div><div class="mt-pad" role="button" aria-label="' + (J.raised < 1 ? 'Drag up to raise the pole tool' : 'Hold to twist the old lamp out and the new one in') + '">' + (J.raised < 1 ? 'Drag ↑ up to raise<br>the pole tool to the fixture' : 'Hold here to twist<br>old lamp out, new lamp in') + '</div><div class="mt-status" role="status"></div>';
    } else if (phase === 'test') {
      h = kind === 'door' ? '<h4>Test the door</h4><div class="mt-meter"><i></i></div><div class="mt-pad" role="button" aria-label="Hold to lift the door">Hold here to lift the door<br>through its full travel</div><div class="mt-status" role="status"></div>'
        : kind === 'gate' ? '<h4>Test the keypad</h4><p>Power is back on. Enter the test code.</p><div class="mt-row"><button class="pri mt-test">Enter the test code</button></div>'
        : '<h4>Test the light</h4><p>New lamp module fitted.</p><div class="mt-row"><button class="pri mt-test">Flip the test switch</button></div>';
    } else if (phase === 'done') {
      const d = { door: 'The door rolls up and down smoothly. ' + (plan.tenant ? esc(String(plan.tenant).split(' ')[0]) + ' can get in again.' : 'The unit is accessible again.'),
        gate: 'Test code: ACCESS OK in about 4 s. Tenants can get through the gate again.', light: 'Full light again: the hallway and the floor around it are lit.' }[kind];
      h = '<h4>' + { door: 'Door running', gate: 'Keypad working', light: 'Light restored' }[kind] + '</h4><p>' + d + '</p><div class="mt-row"><button class="pri mt-done">Pack up and finish</button></div>';
    } else if (kind === 'elevator') {
      const x = o.options ? o.options() : null, Fx = (x && x.fault) || F;
      const booked = J.booked || (x && x.booked);
      if (phase === 'read') {
        h = '<h4>Elevator · controller</h4><p>Owners don’t repair elevators. Read the controller, then send the right professional.</p><div class="mt-row"><button class="pri mt-read">Read the controller panel</button></div>';
      } else {
        const tag = Fx.power ? '<span class="mt-tag bad">NO POWER</span>' : Fx.state === 'failed' ? '<span class="mt-tag bad">OUT OF SERVICE</span>' : Fx.state === 'worn' ? '<span class="mt-tag warn">WORN · ROUGH LEVELING</span>' : '<span class="mt-tag good">RUNNING</span>';
        const why = Fx.power ? esc(x ? x.powerText : '') + ' A vendor or Tech can’t fix power: add electrical service or reduce loads.' : Fx.state === 'failed' ? 'The drive has faulted: the cab is out of service until a licensed technician repairs it.' : Fx.state === 'worn' ? 'It still runs, but rides are rough and it is wearing toward a breakdown.' : 'No fault right now.';
        h = '<h4>Elevator · diagnosis</h4><p>' + tag + why + '</p>' + (Fx.riders ? '<div class="mt-find hit">The cab is occupied: emergency service is already clearing it. Nobody climbs out on their own.</div>' : '');
        if (booked) h += '<div class="mt-find"><b>Service booked:</b> ' + (booked === 'vendor' ? 'the elevator vendor is on the way.' : 'your Tech has the job.') + ' The elevator returns to service when they finish.</div><div class="mt-row"><button class="pri mt-close">Done</button></div>';
        else if (x && !Fx.power && Fx.state !== 'ok') {
          const tech = x.tech, techOk = tech && ['available', 'busy'].includes(tech.status);
          h += '<div class="mt-row">' + (tech && techOk ? '<button class="mt-tech">Send our Tech · ' + tech.hours + 'h of Tech time, no cash</button>' : '') + '<button class="mt-vendor"' + (x.vendor.cash ? '' : ' disabled') + '>Call the elevator vendor · $' + x.vendor.cost + ', arrives in ~' + x.vendor.hours + 'h</button></div>' +
            '<p class="mt-note">' + (tech ? esc(tech.message) : 'You have no Tech. Hiring one makes repairs like this cost staff time instead of cash.') + (x.vendor.cash ? '' : ' Not enough cash for the vendor.') + '</p>';
        } else h += '<div class="mt-row"><button class="mt-close">Close</button></div>';
        if (status) h += '<div class="mt-status good" role="status">' + esc(status) + '</div>';
      }
    }
    panel.innerHTML = h; panel.classList.toggle('hide', !h);
    const on = (sel, fn) => { for (const b of panel.querySelectorAll(sel)) b.onclick = (e) => { ctx.stats.inputs++; J.inputs++; fn(e.currentTarget); }; };
    on('.mt-l', () => inspect('left')); on('.mt-r', () => inspect('right'));
    on('.mt-go', () => { ctx.sfx('confirm'); setPhase('fix'); faceWork(kind === 'light' ? 0.72 : 0.75, kind === 'door' ? trackAt(F.side) : face); hint(kind === 'gate' ? 'Switch it off first.' : kind === 'light' ? 'Drag up to raise the pole tool.' : F.cause === 'debris' ? 'Swipe down the track.' : 'Drag the guide onto the line.', 3); });
    on('.mt-code', () => { J.read = true; ctx.sfx(F.state === 'failed' ? 'refuse' : 'click'); showCue(F.state === 'failed' ? 'NO READ' : 'SLOW READ'); renderPanel(); });
    on('.mt-off', () => { J.off = true; ctx.sfx('click'); showCue('SWITCH OFF'); if (marker) marker.material.emissiveIntensity = 0; renderPanel(); });
    on('.mt-plug', (b) => { J.sel = b.dataset.w; ctx.sfx('click'); renderPanel(); });
    on('.mt-sock', (b) => { if (!J.sel) { showCue('PICK UP A PLUG FIRST'); ctx.sfx('click'); return; } if (J.sel === b.dataset.w) { J.wires[J.sel] = true; J.sel = null; ctx.sfx('confirm'); } else { showCue('MATCH THE ' + J.sel + ' LABEL'); ctx.sfx('click'); } renderPanel(); });
    on('.mt-on', () => { J.on = true; if (marker) marker.material.emissiveIntensity = 0.9; ctx.sfx('confirm'); showCue('POWER ON'); setPhase('test'); });
    on('.mt-test', () => tested());
    on('.mt-done', () => settle());
    on('.mt-read', () => { J.read = true; ctx.sfx('click'); setPhase('dispatch'); });
    on('.mt-tech', () => dispatch('tech')); on('.mt-vendor', () => dispatch('vendor'));
    on('.mt-close', () => { if (!settled) { settled = true; ctx.finish({ ok: true, title: J.booked ? 'Elevator service booked' : 'Elevator checked', msg: J.booked ? (J.booked === 'vendor' ? 'The elevator vendor is on the way.' : 'Your Tech has the elevator job.') : 'Diagnosis only: nothing was booked.' }); } });
    if (phase === 'fix' && kind === 'door' && F.cause === 'debris') bindPad(null, (e) => { const dy = e.clientY - J.y0; if (dy > J.h * 0.45) { J.y0 = e.clientY; sweep(1); drawLive(); } }, null);
    else if (phase === 'fix' && kind === 'door') bindPad((e) => { J.g0 = J.guide; }, (e) => { J.guide = clamp(J.g0 + (e.clientX - J.x0) / (J.w * 0.42), -1, 1); drawLive(); }, null);
    else if (phase === 'fix' && kind === 'light') bindPad((e) => { J.r0 = J.raised; }, (e) => { if (J.raised < 1) { J.raised = clamp(J.r0 + (J.y0 - e.clientY) / (J.h * 0.8), 0, 1); if (J.raised >= 1) { status = 'Pole tool at the fixture. Now hold to twist.'; panelKey = ''; renderPanel(); } drawLive(); } }, null);
    else if (phase === 'test' && kind === 'door') bindPad(null, null, null);
    drawLive();
  }
  function inspect(sd) { J.seen[sd] = true; faceWork(0.74, trackAt(sd)); if (sd === F.side) { J.found = true; showCue('FOUND IT'); ctx.sfx('attention'); } else ctx.sfx('click'); renderPanel(); }
  function dispatch(via) {
    const r = o.onDispatch ? o.onDispatch(via) : { ok: false, msg: 'Not available.' };
    if (r && r.ok) { J.booked = via === 'vendor' ? 'vendor' : 'staff'; status = r.msg || ''; ctx.sfx('confirm'); showCue('SERVICE BOOKED'); }
    else { status = (r && r.msg) || 'That option is not available.'; ctx.sfx('refuse'); }
    panelKey = ''; renderPanel();
  }

  // ---------------------------------------------------------------- the activity contract (js/hubplay.js)
  const A = {
    task: o.task,
    init(c) {
      ctx = c; t0 = performance.now(); build();
      if (!document.getElementById('hubmt-style')) { const st = document.createElement('style'); st.id = 'hubmt-style'; st.textContent = CSS; document.head.appendChild(st); }
      panel = document.createElement('div'); panel.className = 'mt-panel hide'; panel.setAttribute('aria-live', 'polite'); ctx.host.appendChild(panel);
      panel.addEventListener('pointerdown', (e) => e.stopPropagation());
      cue = document.createElement('div'); cue.className = 'mt-cue'; cue.setAttribute('role', 'status'); ctx.host.appendChild(cue);
      if (kind === 'light') setLight(F.state === 'failed' ? 0.04 : 0.45);
      hint(atJob() ? 'You are at the ' + title.toLowerCase() + '.' : 'Follow the gold to the ' + title.toLowerCase() + (kind === 'door' ? ' at ' + where : '') + '.', 3.6);
      renderPanel();
    },
    objective() { return phase === 'arrive' ? { kind: kind === 'door' ? 'unit' : 'equipment', f, x: kind === 'door' ? face.x + out.x * 0.5 : cell.x + 0.5, z: kind === 'door' ? face.z + out.z * 0.5 : cell.y + 0.5, cell: { f: cell.f ?? f, x: cell.x, y: cell.y } } : null; },
    action() {
      if (settled) return null;
      if (phase === 'arrive') return atJob() ? { kind: 'arrive', label: kind === 'elevator' ? 'Look at the elevator' : 'Look at the ' + (kind === 'door' ? 'door' : kind === 'gate' ? 'keypad' : 'light') } : null;
      if ((phase === 'fix' && kind !== 'gate') || (phase === 'test' && kind === 'door')) return atJob() ? { kind: 'assist', label: phase === 'test' ? 'Lift a bit (steady)' : kind === 'light' ? (J.raised < 1 ? 'Raise the pole' : 'Twist (steady)') : F.cause === 'debris' ? 'Brush once' : 'Nudge it straight' } : null;
      if (phase === 'done') return { kind: 'done', label: 'Pack up and finish' };
      return null;
    },
    act(k) { if (settled) return; if (k === 'arrive') arrive(); else if (k === 'assist') assist(); else if (k === 'done') settle(); },
    hud() {
      switch (phase) {
        case 'arrive': return { title: title + ': ' + where, detail: 'Walk there; gold shows the way.' };
        case 'diagnose': case 'read': case 'dispatch': return { title: 'Diagnose · ' + where, detail: kind === 'elevator' ? 'Read it, then send a professional.' : 'Find the real cause first.' };
        case 'fix': return { title: 'Fix · ' + where, detail: kind === 'gate' ? 'Switch off, swap the module, switch on.' : 'Short, steady, no timer.' };
        case 'test': return { title: 'Test · ' + where, detail: 'Prove it works.' };
        case 'done': return { title: 'Done · ' + where, detail: 'Pack up to finish.' };
        default: return { title: where, detail: '' };
      }
    },
    inside: () => false,
    tap() { return phase !== 'arrive' && atJob(); },
    frame(dt, paused) {
      hideNear();
      if (cueT > 0 && (cueT -= dt) <= 0 && cue) cue.classList.remove('show');
      if (!paused && J.holding && atJob()) {
        if (phase === 'fix' && kind === 'light' && J.raised >= 1) { J.twist = Math.min(1, J.twist + dt / 2.2); if (J.twist >= 1) swapped(); drawLive(); }
        if (phase === 'test' && kind === 'door') { J.lift = Math.min(1, J.lift + dt / 2); if (J.lift >= 1) tested(); drawLive(); }
      }
      if (phase === 'fix' && kind === 'door' && F.cause === 'align' && !J.holding && Math.abs(J.guide) < 0.08) { J.inZone += dt; if (J.inZone > 0.25) { J.guide = 0; straightened(); } } else if (phase === 'fix') J.inZone = 0;
      if (glow && phase !== 'done' && F.state !== 'failed' && !(ctx.set && ctx.set.reduce)) { flick += dt; setLight(0.45 + (Math.sin(flick * 23) > 0.6 ? -0.3 : 0) * (Math.sin(flick * 3.1) > 0 ? 1 : 0)); }
      renderPanel();
    },
    camera() {},
    pauseText: () => kind === 'elevator' ? 'The clock is held while you check the elevator. Nothing is booked until you choose.' : 'The clock is held while you do this repair. Leave returns the job to the work queue unchanged.',
    unsaved:()=>!settled&&phase!=='arrive',
    leave() { if (!settled && o.onLeave) { settled = true; o.onLeave(); } },
    dispose() {
      if (ctx && ctx.rend.fpOpen) ctx.rend.fpOpen.delete(obj.id);
      if (ctx && ctx.rend.fpHide) for (const id of hid) ctx.rend.fpHide.delete(id); hid.clear(); if (panel) panel.remove(); if (cue) cue.remove();
      if (grp && grp.parent) grp.parent.remove(grp);
      for (const x of geos) x.dispose(); for (const m of mats) m.dispose();
      panel = cue = null;
    },
    // read-only test and diagnostics view (plus the same inputs a player has)
    get phase() { return phase; }, get settled() { return settled; },
    inspect: () => Object.freeze({ kind, phase, tracks: kind === 'door' ? { left: trackAt('left'), right: trackAt('right'), y: f * ctx.FLOOR_H + 0.2 } : null, cause: F.cause || null, side: F.side || null, state: F.state || null, found: J.found, prog: Math.round(J.prog * 100) / 100, guide: Math.round(J.guide * 100) / 100, raised: Math.round(J.raised * 100) / 100, twist: Math.round(J.twist * 100) / 100, lift: Math.round(J.lift * 100) / 100, off: J.off, on: J.on, wires: { ...J.wires }, read: J.read, booked: J.booked, near: ctx ? atJob() : false, inputs: J.inputs, settled }),
  };
  return A;
}

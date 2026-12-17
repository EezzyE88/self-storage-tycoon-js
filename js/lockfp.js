// SST Activity Hub (MG-HUB-3): Lost-Key Service, MG-02 in first person. Presentation only.
// The Owner walks to the actual locked-out unit, checks the tenant's ID against the lease, removes the old lock and lets
// the tenant fit a new one. The lock removal is a fictional service gauge, not a real technique: hold the pad to run the
// tool and slide to keep the wobbling needle in the green; progress only pauses (never resets) when it wanders. There is
// no countdown and no way to fail. Short bursts (the action button, Space or Enter) do the same job more slowly with the
// tool steadied for you. Muted play reads the same: every cue is on screen.
// Nothing here changes the simulation. The job was claimed by hubLockStart before this opened; it is left (hubLockLeave)
// or settled exactly once (hubLockFinish, through finishTask) only through the callbacks. The tenant figure and the lock
// are this job's own set dressing and are never saved.
import { noteRecord } from './hubprefs.js';

const CSS = '#hubfp .lk-panel{position:absolute;left:8px;right:8px;top:calc(62px + env(safe-area-inset-top));background:#13202aeb;border:1px solid #4e606b;border-radius:12px;padding:8px 11px;font-size:13px;line-height:1.32;pointer-events:auto;color:#eef2ee;max-height:62vh;overflow:auto}' +
  '#hubfp .lk-panel.hide{display:none}#hubfp .lk-panel h4{margin:0 0 4px;font-size:15px}#hubfp .lk-panel p{margin:3px 0}#hubfp .lk-note{font-size:12px;color:#b9c6c9}' +
  '#hubfp .lk-cards{display:flex;gap:8px;margin:6px 0}#hubfp .lk-card{flex:1;border-radius:9px;padding:6px 8px;background:#1f3140;border:1px solid #4f6878;font-size:12px;line-height:1.3}#hubfp .lk-card b{display:block;font-size:13px}#hubfp .lk-card.id{background:#2b2a1d;border-color:#8a7a3c}' +
  '#hubfp .lk-ok{color:#8fe0a5;font-weight:700}#hubfp .lk-row{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}#hubfp .lk-row button{flex:1 1 auto}#hubfp .lk-panel button.pri{background:#f2c94c;color:#1b1f22;border-color:#ffe39a;font-weight:760}' +
  '#hubfp .lk-gauge{position:relative;height:30px;border-radius:15px;background:linear-gradient(90deg,#7a2f2f 0,#8a6a2a 22%,#2f6b3f 34%,#2f6b3f 66%,#8a6a2a 78%,#7a2f2f 100%);margin:6px 0 4px;border:1px solid #ffffff44}' +
  '#hubfp .lk-gauge i{position:absolute;top:-4px;bottom:-4px;width:6px;margin-left:-3px;border-radius:3px;background:#fff;box-shadow:0 0 6px #000a;left:50%}#hubfp .lk-gauge span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:11px;font-weight:800;letter-spacing:.06em;color:#e9f6ec;opacity:.75;pointer-events:none}' +
  '#hubfp .lk-meter{height:10px;border-radius:6px;background:#3a4a55;overflow:hidden;margin:4px 0}#hubfp .lk-meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f2c94c,#ffe08a)}' +
  '#hubfp .lk-pad{margin-top:8px;height:118px;border-radius:14px;border:2px dashed #ffffff66;background:#0d161d99;display:flex;align-items:center;justify-content:center;text-align:center;font-size:15px;font-weight:760;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}' +
  '#hubfp .lk-pad.on{border-style:solid;border-color:#ffd36b;background:#3a3016cc}#hubfp .lk-status{font-size:13px;font-weight:700;margin-top:4px;min-height:18px}#hubfp .lk-status.good{color:#8fe0a5}#hubfp .lk-status.warn{color:#ffd36b}#hubfp .lk-status.bad{color:#ff9c8a}' +
  '#hubfp .lk-cue{position:absolute;left:50%;top:70%;transform:translate(-50%,-50%);background:#112029e8;border:1px solid #9dc2a1;border-radius:14px;padding:10px 16px;font-size:18px;font-weight:800;letter-spacing:.04em;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}#hubfp .lk-cue.show{opacity:1}' +
  '@media (max-height:700px){#hubfp .lk-pad{height:104px}#hubfp .lk-panel{max-height:66vh}}';
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const GREEN = 0.33, AMBER = 0.6, RATE_GREEN = 1 / 6, RATE_AMBER = 1 / 15, RATE_BURST = 1 / 9, BURST = 1.2;

// o: { sim, task, token, plan, hours, onFinish() -> {ok,msg}, onLeave() }
export function lockActivity(o) {
  const sim = o.sim, s = sim.s, plan = o.plan, u = s.objects[plan.unit], f = u.f || 0;
  const dx = u.dir[0], dz = u.dir[1];
  const L = dx ? u.h : u.w;
  const out = { x: dx, z: dz }, side = { x: -dz, z: dx };
  const face = { x: u.x + u.w / 2 + dx * u.w / 2, z: u.y + u.h / 2 + dz * u.h / 2 };
  const yawOf = (v) => Math.atan2(-v.x, -v.z);
  const walkable = (x, y) => x >= 0 && y >= 0 && x < s.W && y < s.H && !!(sim.D.walk[f] && sim.D.walk[f][sim.idx(x, y)]);
  const fronts = sim.unitFront(u).filter((c) => walkable(c.x, c.y)).sort((a, b) => Math.hypot(a.x + 0.5 - face.x, a.y + 0.5 - face.z) - Math.hypot(b.x + 0.5 - face.x, b.y + 0.5 - face.z));
  const front = fronts[0] || { x: Math.floor(face.x + dx * 0.5), y: Math.floor(face.z + dz * 0.5) };
  const frontC = { f, x: front.x, y: front.y };
  const first = String(plan.tenant || 'The tenant').split(' ')[0];
  const sizeLabel = String(plan.size || '').replace('x', '×');

  let ctx = null, THREE = null, phase = 'arrive', settled = false, panel = null, cue = null, cueT = 0, panelKey = '', t0 = 0;
  let grp = null, lockMesh = null, person = null, sparks = [], fall = null;
  const geos = [], mats = [];
  // the service gauge
  const G = { prog: 0, needle: 0, steer: 0, holding: false, burst: 0, x0: 0, w: 1, ph: [Math.random() * 6, Math.random() * 6, Math.random() * 6], clock: 0, red: 0, half: false, holds: 0, bursts: 0, inGreen: 0, drillT: 0 };
  const g = () => ctx && ctx.g;
  const noise = (dur, opt) => { try { const a = g() && g().audio; if (a && a.ctx && a.ctx.state === 'running' && !a.background) a.noise(dur, opt); } catch {} };
  const lockPos = () => ({ x: face.x + out.x * 0.035, z: face.z + out.z * 0.035, y: f * ctx.FLOOR_H + 0.16 });

  // ---------------------------------------------------------------- set dressing (this job's own; disposed on leave)
  function build() {
    THREE = ctx.THREE; grp = new THREE.Group(); ctx.G.add(grp);
    const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 14), sph = new THREE.SphereGeometry(1, 14, 10), tor = new THREE.TorusGeometry(1, 0.22, 8, 18, Math.PI);
    geos.push(box, cyl, sph, tor);
    const M = (color, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra }); mats.push(m); return m; };
    // the tenant's old padlock on the door latch: a brass body and a steel shackle
    lockMesh = new THREE.Group();
    const body = new THREE.Mesh(box, M(0xc9a23a, { metalness: 0.6, roughness: 0.35 })); body.scale.set(0.05, 0.045, 0.02); lockMesh.add(body);
    const shackle = new THREE.Mesh(tor, M(0xc8cdd2, { metalness: 0.8, roughness: 0.3 })); shackle.scale.set(0.017, 0.022, 0.02); shackle.position.y = 0.022; lockMesh.add(shackle);
    const hole = new THREE.Mesh(cyl, M(0x2a2a2a)); hole.scale.set(0.007, 0.004, 0.007); hole.rotation.x = Math.PI / 2; hole.position.set(0, -0.006, 0.011); lockMesh.add(hole);
    const p = lockPos(); lockMesh.position.set(p.x, p.y, p.z); lockMesh.rotation.y = yawOf({ x: -out.x, z: -out.z }) + Math.PI; grp.add(lockMesh);
    // the tenant, waiting beside the door (a simple figure; the real visitor went home when they found the key missing)
    const nb = [[side.x, side.z], [-side.x, -side.z], [1, 0], [-1, 0], [0, 1], [0, -1]];
    let cell = null; for (const [ox, oy] of nb) { const x = front.x + Math.round(ox), y = front.y + Math.round(oy); if (walkable(x, y) && !(x === front.x && y === front.y)) { cell = { x, y }; break; } }
    if (cell) {
      let h = 0; for (const ch of String(plan.tenant)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const shirt = [0x3f78b5, 0xb5523f, 0x4f8f5a, 0x8a5fb0, 0xc9963a][h % 5], skin = [0xf1c9a5, 0xd9a47a, 0xa8754f, 0x7a5236][(h >> 3) % 4];
      person = new THREE.Group();
      for (const z of [-0.035, 0.035]) { const leg = new THREE.Mesh(cyl, M(0x2c3440)); leg.scale.set(0.022, 0.2, 0.022); leg.position.set(0, 0.1, z); person.add(leg); }
      const torso = new THREE.Mesh(cyl, M(shirt)); torso.scale.set(0.055, 0.2, 0.045); torso.position.y = 0.3; person.add(torso);
      const head = new THREE.Mesh(sph, M(skin)); head.scale.setScalar(0.045); head.position.y = 0.45; person.add(head);
      person.position.set(cell.x + 0.5 - side.x * 0.15, f * ctx.FLOOR_H, cell.y + 0.5 - side.z * 0.15);
      person.rotation.y = yawOf({ x: front.x + 0.5 - (cell.x + 0.5), z: front.y + 0.5 - (cell.y + 0.5) }) + Math.PI / 2;
      grp.add(person);
    }
    // shavings and sparks while the tool runs
    const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'), gr = x.createRadialGradient(8, 8, 0, 8, 8, 7); gr.addColorStop(0, 'rgba(255,240,180,1)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); x.fillStyle = gr; x.fillRect(0, 0, 16, 16);
    const tex = new THREE.CanvasTexture(c); geos.push(tex);
    for (let i = 0; i < 14; i++) { const sm = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }); mats.push(sm); const sp = new THREE.Sprite(sm); sp.scale.set(0.012, 0.012, 1); sp.visible = false; grp.add(sp); sparks.push({ sp, life: 0, vx: 0, vy: 0, vz: 0 }); }
  }
  function spark() {
    const q = sparks.find((x) => x.life <= 0); if (!q) return; const p = lockPos();
    q.life = 0.35; q.sp.visible = true; q.sp.position.set(p.x + out.x * 0.02, p.y, p.z + out.z * 0.02);
    q.vx = out.x * 0.25 + (Math.random() - 0.5) * 0.3; q.vz = out.z * 0.25 + (Math.random() - 0.5) * 0.3; q.vy = 0.15 + Math.random() * 0.2;
  }

  // People and parked cars right where you work are not drawn while you do the service (presentation only): the
  // tenant who reported it is drawn as the figure above, and a car parked at a drive-up door would fill the camera.
  const hid = new Set();
  function hideNear() {
    const H = ctx.rend.fpHide; if (!H) return;
    const S = ctx.sim.s, L = S.leases[plan.lease], cx = front.x + 0.5, cz = front.y + 0.5, want = new Set();
    for (const a of S.agents) if ((a.f || 0) === f && Number.isFinite(a.x) && (Math.hypot(a.x - ctx.P.x, a.y - ctx.P.z) < 0.55 || (L && a.tenant === L.tenant && Math.hypot(a.x - cx, a.y - cz) < 3))) want.add(a.id);
    for (const v of S.vehicles || []) if (Number.isFinite(v.x) && !f && (Math.hypot(v.x - ctx.P.x, v.y - ctx.P.z) < 1.6 || Math.hypot(v.x - cx, v.y - cz) < 1.6)) want.add('veh' + v.id);
    for (const id of want) if (!H.has(id)) { H.add(id); hid.add(id); }
    for (const id of [...hid]) if (!want.has(id)) { H.delete(id); hid.delete(id); }
  }

  // ---------------------------------------------------------------- phases
  const nearDoor = () => ctx.P.f === f && Math.hypot(ctx.P.x - (front.x + 0.5), ctx.P.z - (front.y + 0.5)) < 0.9;
  function setPhase(p) { phase = p; panelKey = ''; renderPanel(); }
  function showCue(t) { if (!cue) return; cue.textContent = t; cue.classList.add('show'); cueT = 1.3; }
  // turn to the lock and tilt so it sits at a given height on screen (fraction from the top), below the panel and above the controls
  function faceLock(frac) {
    const p = lockPos(); ctx.lookAt(p.x, p.z); ctx.stopPath();
    const d = Math.max(0.2, Math.hypot(p.x - ctx.P.x, p.z - ctx.P.z)), eye = f * ctx.FLOOR_H + (ctx.EYE || 0.74), fov = (ctx.fpCam && ctx.fpCam.fov) || 70;
    const below = Math.atan((2 * frac - 1) * Math.tan(fov * Math.PI / 360));
    ctx.P.pitch = clamp(Math.atan2(p.y - eye, d) + below, -0.75, 0.5);
  }
  function open() { if (!ctx.rend.fpOpen) ctx.rend.fpOpen = new Set(); ctx.rend.fpOpen.add(u.id); if (ctx.sfxAt) ctx.sfxAt('rollup', face.x, face.z); else ctx.sfx('rollup'); } // VA-01: heard from the doorway
  function shut() { if (ctx && ctx.rend.fpOpen) ctx.rend.fpOpen.delete(u.id); }
  function verify() { if (phase !== 'arrive') return; setPhase('verify'); faceLock(0.7); ctx.hint('Check ' + first + '’s ID against the lease.', 3); }
  function approve() { if (phase !== 'verify') return; ctx.sfx('confirm'); setPhase('drill'); faceLock(0.64); ctx.hint('Hold the pad to run the tool. Slide to keep the needle in the green.', 4); }
  function lockOff() {
    setPhase('handover'); G.holding = false; showCue('LOCK OFF'); ctx.sfx('confirm'); noise(0.22, { gain: 0.07, freq: 320, q: 0.8 });
    if (lockMesh) fall = { t: 0, y0: lockMesh.position.y };
    ctx.hint(first + ' can fit a new lock now.', 3);
  }
  function settle() {
    if (settled || ctx.isBusy() || phase !== 'handover') return;
    const res = o.onFinish(); settled = true;
    if (res && res.ok) {
      const secs = Math.round((performance.now() - t0) / 100) / 10;
      try { noteRecord('lock', secs, 0); } catch {}
      open(); ctx.sfx('complete'); showCue('BACK IN');
      ctx.finish({ ok: true, title: 'Lock service done', msg: res.msg + ' ' + fmt(secs) + '.' });
    } else ctx.end(res || { ok: false, msg: 'The job could not be completed.' });
  }
  const fmt = (x) => x >= 60 ? Math.floor(x / 60) + ':' + String(Math.round(x % 60)).padStart(2, '0') : x.toFixed(1) + ' s';

  // ---------------------------------------------------------------- the gauge (fictional: steadiness and progress only)
  function gaugeStep(dt, paused) {
    if (phase !== 'drill' || paused) { G.holding = G.holding && !paused; return; }
    G.clock += dt;
    const red = ctx.set.reduce ? 0.55 : 1, running = G.holding || G.burst > 0, amp = (running ? 0.62 : 0.25) * red;
    const p = G.ph, t = G.clock, drift = amp * (Math.sin(0.9 * t + p[0]) * 0.6 + Math.sin(2.1 * t + p[1]) * 0.28 + Math.sin(0.37 * t + p[2]) * 0.55);
    const target = G.burst > 0 ? drift * 0.3 : clamp(drift + G.steer, -1.2, 1.2);
    G.needle += (target - G.needle) * Math.min(1, dt * 10);
    const n = Math.abs(G.needle), near = nearDoor();
    if (running && near) {
      const rate = G.burst > 0 ? RATE_BURST : n < GREEN ? RATE_GREEN : n < AMBER ? RATE_AMBER : 0;
      G.prog = Math.min(1, G.prog + rate * dt); G.drillT += dt; if (n < GREEN) G.inGreen += dt;
      if (rate && Math.random() < dt * 14) spark();
      if (Math.random() < dt * 9) noise(0.07, { gain: n < GREEN ? 0.035 : 0.025, freq: n < GREEN ? 1500 : 900, q: 2.5 });
      if (!rate) { G.red += dt; if (G.red > 0.6) { G.red = 0; try { ctx.thud(false); } catch {} if (ctx.set.haptics) try { navigator.vibrate && navigator.vibrate(10); } catch {} } }
      if (!G.half && G.prog >= 0.5) { G.half = true; showCue('HALFWAY'); }
      if (G.prog >= 1) { lockOff(); return; }
    }
    if (G.burst > 0) G.burst = Math.max(0, G.burst - dt);
    if (lockMesh) { const p0 = lockPos(), j = running && near ? (0.002 + n * 0.006) : 0; lockMesh.position.set(p0.x + (Math.random() - 0.5) * j, p0.y + (Math.random() - 0.5) * j, p0.z + (Math.random() - 0.5) * j); }
    drawGauge();
  }
  function drawGauge() {
    if (!panel || phase !== 'drill') return;
    const needle = panel.querySelector('.lk-gauge i'), meter = panel.querySelector('.lk-meter i'), st = panel.querySelector('.lk-status'), pad = panel.querySelector('.lk-pad'), pc = panel.querySelector('.lk-pct');
    if (!needle) return;
    needle.style.left = (50 + clamp(G.needle, -1, 1) * 46).toFixed(1) + '%';
    meter.style.width = (G.prog * 100).toFixed(1) + '%'; pc.textContent = Math.floor(G.prog * 100) + '%';
    const running = G.holding || G.burst > 0, n = Math.abs(G.needle);
    let k = '', txt = '';
    if (!nearDoor()) { k = 'warn'; txt = 'Step back to the door to reach the lock.'; }
    else if (!running) { k = ''; txt = G.prog ? 'Paused. Progress is kept.' : 'Ready when you are.'; }
    else if (G.burst > 0) { k = 'good'; txt = 'Short burst, tool steadied.'; }
    else if (n < GREEN) { k = 'good'; txt = 'Steady. Cutting through.'; }
    else if (n < AMBER) { k = 'warn'; txt = 'Wobbling. Slide toward the green.'; }
    else { k = 'bad'; txt = 'Too far off. Slide back to the green.'; }
    if (st.textContent !== txt) st.textContent = txt; st.className = 'lk-status ' + k;
    pad.classList.toggle('on', !!G.holding);
  }
  function bindPad() {
    const pad = panel && panel.querySelector('.lk-pad'); if (!pad) return;
    const down = (e) => { e.preventDefault(); e.stopPropagation(); if (settled || phase !== 'drill') return; const r = pad.getBoundingClientRect(); G.x0 = e.clientX; G.w = Math.max(80, r.width); G.steer0 = G.steer; G.holding = true; G.holds++; ctx.stats.inputs++; try { pad.setPointerCapture(e.pointerId); } catch {} try { g().lastInput = performance.now(); } catch {} };
    const move = (e) => { if (!G.holding) return; e.preventDefault(); e.stopPropagation(); G.steer = clamp((G.steer0 || 0) + (e.clientX - G.x0) / (G.w * 0.42), -1.2, 1.2); };
    const up = (e) => { if (e) { e.stopPropagation(); } G.holding = false; };
    pad.addEventListener('pointerdown', down); pad.addEventListener('pointermove', move); pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); pad.addEventListener('lostpointercapture', () => { G.holding = false; });
  }

  // ---------------------------------------------------------------- panel
  function renderPanel() {
    if (!panel) return;
    const key = [phase, settled].join('|'); if (key === panelKey) return; panelKey = key;
    let h = '';
    if (phase === 'verify') {
      h = '<h4>Lost key · ' + esc(plan.name) + '</h4>' +
        '<p>' + esc(first) + ' is locked out' + (plan.days ? ' since Day ' + plan.since + ' (' + plan.days + ' day' + (plan.days === 1 ? '' : 's') + ')' : ' since today') + '. Before any lock comes off, the person must match the lease.</p>' +
        '<div class="lk-cards"><div class="lk-card"><b>Lease · ' + esc(plan.name) + '</b>' + esc(sizeLabel) + ' ' + (plan.access === 'drive' ? 'drive-up' : 'interior') + '<br>Tenant: ' + esc(plan.tenant) + '<br>Account: ' + esc(plan.status) + '</div>' +
        '<div class="lk-card id"><b>Photo ID shown</b>' + esc(String(plan.tenant).toUpperCase()) + '<br><span class="lk-ok">✓ Name matches the lease</span></div></div>' +
        '<div class="lk-row"><button class="pri lk-go">ID matches: remove the lock</button></div>' +
        '<p class="lk-note">Owner time: ' + o.hours + 'h, booked like Send Owner. No fee for the service. No timer: the clock is held.</p>';
    } else if (phase === 'drill') {
      h = '<h4>Remove the old lock <span class="lk-pct" style="float:right">0%</span></h4><div class="lk-gauge" aria-hidden="true"><span>STEADY</span><i></i></div><div class="lk-meter" role="progressbar" aria-label="Lock removal progress"><i></i></div>' +
        '<div class="lk-pad" role="button" aria-label="Hold to run the tool; slide left or right to steady it">Hold here to run the tool<br>slide ← → to keep it steady</div><div class="lk-status" role="status"></div>';
    } else if (phase === 'handover') {
      h = '<h4>Old lock removed</h4><p>' + esc(first) + ' checks the unit and fits a new lock' + (plan.shop ? ', bought at your shop counter' : ' of their own') + '. Their key, their lock: only they can open it.</p>' +
        '<div class="lk-row"><button class="pri lk-done">Hand over and finish</button></div>';
    }
    panel.innerHTML = h; panel.classList.toggle('hide', !h);
    const go = panel.querySelector('.lk-go'); if (go) go.onclick = () => { ctx.stats.inputs++; approve(); };
    const dn = panel.querySelector('.lk-done'); if (dn) dn.onclick = () => { ctx.stats.inputs++; settle(); };
    if (phase === 'drill') { bindPad(); drawGauge(); }
  }

  // ---------------------------------------------------------------- the activity contract (js/hubplay.js)
  const A = {
    task: o.task,
    init(c) {
      ctx = c; t0 = performance.now(); build();
      if (!document.getElementById('hublk-style')) { const st = document.createElement('style'); st.id = 'hublk-style'; st.textContent = CSS; document.head.appendChild(st); }
      panel = document.createElement('div'); panel.className = 'lk-panel hide'; panel.setAttribute('aria-live', 'polite'); ctx.host.appendChild(panel);
      panel.addEventListener('pointerdown', (e) => e.stopPropagation());
      cue = document.createElement('div'); cue.className = 'lk-cue'; cue.setAttribute('role', 'status'); ctx.host.appendChild(cue);
      ctx.hint(nearDoor() ? first + ' is waiting at the door.' : 'Follow the gold to ' + plan.name + '. ' + first + ' is waiting there.', 3.6);
      renderPanel();
    },
    objective() { return phase === 'arrive' ? { kind: 'unit', f, x: face.x + out.x * 0.5, z: face.z + out.z * 0.5, cell: frontC } : null; },
    action() {
      if (settled) return null;
      if (phase === 'arrive') return nearDoor() ? { kind: 'verify', label: 'Check ' + first + '’s ID' } : null;
      if (phase === 'drill') return nearDoor() ? { kind: 'burst', label: 'Short burst (steadied)' } : null;
      if (phase === 'handover') return { kind: 'done', label: 'Hand over and finish' };
      return null;
    },
    act(kind) {
      if (settled) return;
      if (kind === 'verify') verify();
      else if (kind === 'burst' && phase === 'drill') { G.burst = BURST; G.bursts++; }
      else if (kind === 'done') settle();
    },
    hud() {
      switch (phase) {
        case 'arrive': return { title: 'Lost key: ' + plan.name, detail: first + ' is locked out. Walk to the unit; gold shows the way.' };
        case 'verify': return { title: 'Check ID · ' + plan.name, detail: 'Only the tenant on the lease, in good standing.' };
        case 'drill': return { title: 'Remove the lock · ' + Math.floor(G.prog * 100) + '%', detail: 'Hold the pad; keep the needle in the green.' };
        case 'handover': return { title: 'Hand over · ' + plan.name, detail: first + ' fits a new lock.' };
        default: return { title: plan.name, detail: '' };
      }
    },
    inside: () => false,
    tap() { return phase !== 'arrive' && nearDoor(); }, // at the door, taps belong to the panel (no accidental walking off)
    frame(dt, paused) {
      hideNear();
      if (cueT > 0 && (cueT -= dt) <= 0 && cue) cue.classList.remove('show');
      gaugeStep(dt, paused);
      for (const q of sparks) if (q.life > 0) { q.life -= dt; q.vy -= dt * 1.2; q.sp.position.x += q.vx * dt; q.sp.position.y += q.vy * dt; q.sp.position.z += q.vz * dt; q.sp.material.opacity = Math.max(0, q.life / 0.35); if (q.life <= 0) q.sp.visible = false; }
      if (fall && lockMesh) { fall.t += dt; const k = Math.min(1, fall.t / 0.45); lockMesh.position.y = fall.y0 - (fall.y0 - f * ctx.FLOOR_H - 0.02) * k * k; lockMesh.rotation.z = k * 1.4; if (k >= 1 && fall.t > 1.2) { lockMesh.visible = false; fall = null; } }
      if (person && ctx.P) person.visible = Math.hypot(person.position.x - ctx.P.x, person.position.z - ctx.P.z) > 0.25;
      renderPanel();
    },
    camera() {},
    pauseText: () => 'The clock is held while you do this lock service. Leave returns the job to the work queue unchanged.',
    leave() { if (!settled && o.onLeave) { settled = true; o.onLeave(); } },
    dispose() {
      shut(); if (ctx && ctx.rend.fpHide) for (const id of hid) ctx.rend.fpHide.delete(id); hid.clear(); if (panel) panel.remove(); if (cue) cue.remove();
      if (grp && grp.parent) grp.parent.remove(grp);
      for (const x of geos) x.dispose(); for (const m of mats) m.dispose();
      panel = cue = null;
    },
    // read-only test and diagnostics view (plus the same inputs a player has)
    get phase() { return phase; }, get settled() { return settled; },
    inspect: () => Object.freeze({ phase, prog: Math.round(G.prog * 1000) / 1000, needle: Math.round(G.needle * 100) / 100, holding: G.holding, burst: G.burst > 0, holds: G.holds, bursts: G.bursts, drillT: Math.round(G.drillT * 10) / 10, inGreen: Math.round(G.inGreen * 10) / 10, near: ctx ? nearDoor() : false, settled }),
  };
  return A;
}

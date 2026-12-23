import { applyHouseRule } from './houserules.js';
import {YardPacing} from './flow.js';
import { Designer } from './designer.js';
import { foDemo } from './fo1demos.js';
import { catalogueMaple, cataloguePurchase, catalogueScenario, catalogueStarter } from './fo1catalogue.js';
import { validSecurity } from './security.js';
import { settlePropertySale } from './propertysales.js';
import { recordCareerCrossing, companyGoals, companyGoalLevelOffer } from './companygoals.js';
import { recordCareerMoment, backfillCareerRecord } from './careerrecord.js';
import { portfolioCareer } from './career.js';
// Boot, fixed-step simulation loop, input, save/load, test hooks.
import { FINANCIAL_MINUTE } from './finance.js';
import { Sim, fmtTime } from './sim.js';
import { TICKS_PER_SEC_1X, TIERS } from './data.js';
import { makeEmptyLot } from './maple.js';
import { makeSandbox, SCENARIOS, modeLabel, sandboxName } from './scenarios.js';
// Per-run seed for scenarios marked perRun (the Nov 22 prototypes only); older scenarios keep their fixed starts.
const freshScenarioSeed = () => { try { return crypto.getRandomValues(new Uint32Array(1))[0] || 1; } catch { return (Date.now() >>> 0) || 1; } };
export { modeLabel };
import { MARKETS, MIN_PER_DAY, ROLES } from './data.js';
import { installTutorial } from './tutorial.js';
import { PerformanceStats } from './performance.js';
import { readPrefs } from './presentprefs.js';
import { installPremium } from './premium.js';
import { Foley } from './foley.js';
import './atelier.js';
import { installStreet } from './streetcam.js';
import { Renderer } from './render.js';
import { UI } from './ui.js';
import { Audio } from './audio.js';
import { cloud } from './cloud.js';
import { localsave, claimCheckpointWriter, createExitJournal, exitJournalRecords } from './localsave.js';
import { createDurableSave, checkpointRecord, recoverCheckpoints, recoverExitJournal } from './durablesave.js';
import { savearchive } from './savearchive.js';
import { BUILD } from './version.js';
import { installShowcase } from './showcase.js';
import { installYardView } from './yardview.js';
import { createStartupRenderer } from './startup.js';
import { createReleaseGuard } from './releaseguard.js';

Renderer.prototype.setSim = function (sim) {
  if (this.projectMark) { this.scene.remove(this.projectMark); this.projectMark.material.dispose(); this.projectMark = null; }
  this.sim = sim; this.resizeWorld();
  this.clearDynamic();
  this.lastStruct = -1; this.setPreview(null); this.setSelection(null); this.setFocus(null);
};

const canvas = document.getElementById('view');
// HUD subtitle: Maple stops saying "Tutorial" once the player graduates
const game = {
  sim: null, rend: null, ui: null, audio: new Audio(), showFps: false, acc: 0,
  company: null,
  durable: null,
  beginSaveSession(replace = true) {
    this.saveSeq = (this.saveSeq || 0) + 1; this.saving = false;
    if (replace && !this.saveWriterError) return this.durable?.replace();
  },
  newGame(kind, opts) {
    if (this.designer?.active) return false;
    this.beginSaveSession();
    let sim, name;
    if (kind?.startsWith('fo:')) { ({ sim, name } = foDemo(kind.slice(3))); }
    else if (kind && kind.startsWith('sc:')) { const id = kind.slice(3); sim = catalogueScenario(id, SCENARIOS[id]?.perRun ? freshScenarioSeed() : undefined, !!SCENARIOS[id]?.perRun); name = SCENARIOS[id].name; if (opts?.house) applyHouseRule(sim, opts.house); }
    else if (kind === 'custom') { sim = opts?.start==='starter' ? catalogueStarter(opts) : makeSandbox(opts, { unified: true }); name = sandboxName(sim.s); }
    else if (kind === 'empty' || kind === 'creative') { sim = makeSandbox({ kind: kind === 'creative' ? 'free' : 'business' }, { unified: true }); name = kind === 'creative' ? 'Free Build Lot' : 'Empty Lot'; sim.s.sb.name = name; } // quick starts (menu, tests)
    else if (kind === 'maple-public' || kind === 'maple') { sim = catalogueMaple(); name = 'Maple Street Storage'; }
    else { sim = makeEmptyLot({ creative: kind === 'creative', unified: true }); name = kind === 'creative' ? 'Creative Lot' : 'Empty Lot'; }
    this.company = { props: [{ name, sim }], active: 0, feed: [] };
    this.attach(sim, kind);
    // GP-09 U4 (playtest CC2): every new scenario opens with its card shown, so the briefing and goals are read first.
    if (kind && kind.startsWith('sc:') && this.ui) this.ui.scMin = false;
  },
  metaName() { const C = this.company; if (!C) return null; const p = C.props[C.active]; return p.name + (C.props.length > 1 ? ` (${C.active + 1}/${C.props.length})` : ''); },
  switchProperty(k) {
    const C = this.company; if (!C || !C.props[k] || k === C.active) return;
    this.ui?.rhythm?.stop();
    this.ui?.reserveWait?.stop('Property changed.');
    const speed = this.sim.s.speed; C.active = k; const sim = C.props[k].sim; sim.s.speed = speed;
    this.attach(sim, 'switch');
    this.autosavePaused();
  },
  linkCompanyOwner(C, acquired = false) {
    if (C.props.length < 2) return;
    for (const [i, { sim }] of C.props.entries()) {
      sim.beginOwnerWorkTracking(acquired && i === C.props.length - 1 ? 'new' :
        acquired && C.props.length === 2 ? 'single' : 'upgrade');
      sim.companyOwner = () => {
        const host = C.props[C.ownerSite].sim;
        return { sim: host, staff: host.s.staff.find(st => st.role === 'owner'), properties: C.props };
      };
    }
  },
  restoreCompanyOwner(C, savedSite) {
    if (C.props.length < 2) return;
    const owners = C.props.map(({ sim }) => sim.s.staff.find(st => st.role === 'owner'));
    if (savedSite != null && (!owners[savedSite] || owners.filter(Boolean).length !== 1)) throw new Error('Inconsistent Owner location');
    const preferred = savedSite ?? C.active;
    const site = owners[preferred] ? preferred : owners.findIndex(Boolean);
    if (site < 0) throw new Error('Portfolio has no Owner');
    C.ownerSite = site;
    const host = C.props[site].sim, owner = owners[site];
    // Older portfolios could have worked several local shifts. Keep their work, capped at one regular day.
    if (savedSite == null) host.syncStaffWork(owner);
    for (const [i, { sim }] of C.props.entries()) {
      if (i === site || !owners[i]) continue;
      const extra = sim.detachCompanyOwner();
      if (extra.workDay === host.day) {
        owner.workUsed = Math.min(host.workCapacity(owner), Math.round((owner.workUsed + extra.workUsed) * 60) / 60);
        owner.officeUsed = Math.min(owner.workUsed, Math.round((owner.officeUsed + extra.officeUsed) * 60) / 60);
      }
    }
    this.linkCompanyOwner(C);
  },
  workHere(k) {
    const C = this.company;
    if (!C?.props[k] || C.props.length < 2) return { ok: false, msg: 'Property unavailable.' };
    if (k === C.ownerSite) return { ok: true, msg: 'The Owner already works here.' };
    const source = C.props[C.ownerSite].sim, dest = C.props[k];
    const owner = source.detachCompanyOwner();
    if (!owner) return { ok: false, msg: 'Owner is unavailable.' };
    dest.sim.installCompanyOwner(owner);
    C.ownerSite = k;
    this.autosavePaused();
    return { ok: true, msg: `Owner now working at ${dest.name}.` };
  },
  tierInfo() { return portfolioCareer(this.company ? this.company.props : [{ sim: this.sim }]); },
  syncTier() { // Once an hour, from the completed company minute; tiers never go down.
    const ti = this.tierInfo();
    if (!ti.target) return;
    for (const p of ti.eligible) if ((p.sim.s.coTier || 1) < ti.target.n) p.sim.dispatch({ type: 'coTier', tier: ti.target.n });
    if (ti.target.n > ti.cur.n) this.recordCareerCrossing?.(this.company, ti.cur.n, ti.target.n, ti.roll);
    // GP-MILESTONE-01: recognition record (acknowledgement only). A save already past tiers is back-filled silently.
    if (this.company) { if (ti.target.n > ti.cur.n) this.recordCareerMoment?.(this.company, ti.cur.n, ti.target.n, ti); else if (ti.cur.n > 1) this.backfillCareerRecord?.(this.company, ti.cur.n); }
  },
  offers() { // acquisition offers (GDD §46)
    const day = this.sim.day, n = this.company ? this.company.props.length : 1;
    const out = [];
    const tier = this.sim.s.coTier || 1;
    for (const m of ['blank', 'urban', 'rural']) if (m === 'blank' || tier >= 3) out.push({ kind: 'parcel', market: m, name: `Empty parcel · ${MARKETS[m].name}`, desc: 'Raw land with street access. Build it from scratch.', price: { blank: 45000, urban: 70000, rural: 25000 }[m] * (1 + 0.1 * (n - 1)) });
    // GP-09 U2: every ordinary operating facility the company does not own is listed at once, each at its own
    // price and with its own tenancy and condition (ACQUISITION_SITES). Oak Ridge keeps the accepted price.
    const owned = this.company ? this.company.props : [];
    for (const site of ACQUISITION_SITES) if (!owned.some((p) => p.name === site.name))
      out.push({ kind: 'facility', market: 'maple', site: site.id, name: 'Operating facility · ' + site.name, fac: site.name, label: site.label, desc: site.desc, price: makeMapleSeedPrice(day) + site.adj });
    if (!this.company?.propertySales?.juniperAcquired && !this.company?.props.some(p => p.name === 'Juniper Storage')) out.push({ kind: 'facility', market: 'distressed', name: 'Turnaround opportunity · Juniper Storage', fac: 'Juniper Storage', desc: '15 of 23 units leased; vacant units and deferred equipment repairs. Lower purchase cost, less immediate rental income.', price: 80000 });
    const partner = this.goalOffer?.();
    if (partner) out.push(partner);
    this.townPrices?.(out, day); // The Art of Longevity: prices follow each town (longevity.js installTowns)
    return out.map((o) => ({ ...o, price: Math.round(o.price / 1000) * 1000 + WORKING_FLOAT })); // price includes the new property's opening working cash
  },
  // The operating facility an acquisition from `src` would create. Shared by acquire() and the read-only purchase preview:
  // it only reads src.s.t, src.day and the property list, and returns a new Sim. It never charges, adds or saves anything.
  buildFacility(src, props, partner = false, distressed = false, siteId = null) {
    // GP-09 U2: the chosen listing; with none named, the first ordinary site the company does not own (accepted order).
    const site = partner || distressed ? null : ACQUISITION_SITES.find(x => x.id === siteId && !props.some(p => p.name === x.name)) || ACQUISITION_SITES.find(x => !props.some(p => p.name === x.name));
    const k = site ? ACQUISITION_SITES.indexOf(site) : FACILITY_NAMES.findIndex(name => !props.some(p => p.name === name));
    const seed = 1000 + props.length * 77;
    const sim = cataloguePurchase(k,seed,partner,distressed,site?.profile || null); const s = sim.s; s.mode = 'sandbox'; s.tut = { on: false, beat: 99, flags: {}, done: true }; s.open = true; s.cash = 0;
    for (const g of sim.objs('gate')) g.cond = 0.55 + ((props.length * 13) % 20) / 100;
    for (const o of sim.objs('light')) o.cond = 0.5 + ((o.id * 37) % 40) / 100;
    if (site?.cond) {
      for (const g of sim.objs('gate')) g.cond = site.cond.gate;
      const lights = sim.objs('light');
      for (const [i, light] of lights.entries()) if (site.cond.lights[i] != null) light.cond = site.cond.lights[i];
      for (const asset of [...sim.objs('gate'), ...lights]) if (asset.cond < 0.4) sim.ensureRepairTask(asset);
    }
    if (distressed) {
      for (const g of sim.objs('gate')) g.cond = 0.35;
      for (const light of sim.objs('light').slice(0, 2)) light.cond = 0.35;
      for (const asset of [...sim.objs('gate'), ...sim.objs('light').slice(0, 2)]) sim.ensureRepairTask(asset);
    }
    if (partner) {
      s.companyGoalPartner = true;
      for (const asset of [...sim.objs('gate'), ...sim.objs('light')]) asset.cond = 1;
    }
    this.alignAcquired(sim, src);
    sim.detachCompanyOwner();
    return sim;
  },
  alignAcquired(sim, src) { // align a newly created property to the company clock
    sim.joinCompany();
    const t = src.s.t, d = src.day, s = sim.s, dt = t - s.t;
    s.t = t; s.finance.lastDay = t % MIN_PER_DAY <= FINANCIAL_MINUTE ? d - 1 : d; s.finance.observedFrom = d; s.today = { day: d, rent: 0, other: 0, opex: 0, payroll: 0, capex: 0, leases: 0, moveouts: 0, prospects: 0, lost: 0 };
    for (const v of s.visits) v.t += dt;
    for (const L of Object.values(s.leases)) { L.nextBill += d - 1; L.start += d - 1; }
    for (const u of sim.objs('unit')) if (u.vacatedAt != null) u.vacatedAt += dt;
    for (const tk of s.tasks) tk.created += dt;
    for (const a of s.agents) { if (a.t0 != null) a.t0 += dt; }
    s.milestones = {}; s.speed = 0; sim.markDirty(); sim.rebuild();
    return sim;
  },
  facilityOperatingTerms(sim) {
    return { roll: sim.rentRoll(), opexDay: sim.dailyOpex().total,
      payroll: sim.s.staff.reduce((total, staff) => total + staff.wage, 0) };
  },
  facilityPreview(market = 'maple', siteId = null) { // read-only: what the operating-facility offer would add, from the same constructor acquire() uses
    const C = this.company; if (!C || C.props.length >= 5) return null;
    const of = this.offers().find((o) => o.kind === 'facility' && o.market === market && (siteId == null || o.site === siteId)); if (!of) return null;
    // The listing's facts depend only on the listing and the owned property list, so its Sim is built once per list.
    const key = [market, of.site, C.props.map(p => p.name).join('|')].join('#');
    this.previewSims ??= new Map(); if (this.previewSims.size > 12) this.previewSims.clear();
    if (!this.previewSims.has(key)) this.previewSims.set(key, this.buildFacility(this.sim, C.props, market === 'partner', market === 'distressed', of.site));
    const sim = this.previewSims.get(key), o = sim.occupancy();
    const career = portfolioCareer([...C.props, { name: of.fac, sim }]);
    const units = sim.objs('unit'), drive = units.filter(u => u.access === 'drive'), mkt = MARKETS[sim.s.market.id].rent;
    // GP-09 U1: listing facts read from the same new Sim: unit mix, rent at today's market asking, worn equipment.
    const listing = { site: of.site ?? null, label: of.label ?? null, large: drive.filter(u => u.size === '10x20').length, drive: drive.length, interior: units.length - drive.length,
      ready: units.filter(u => !u.lease && u.commercial === 'ready').length, prepare: sim.s.tasks.filter(t => t.type === 'makeready').length,
      repairs: sim.s.tasks.filter(t => t.type === 'repair').length, belowMarket: Object.values(sim.s.leases).filter(L => L.rent < mkt[sim.s.objects[L.unit].size]).length,
      marketRoll: Math.round(units.reduce((a, u) => a + mkt[u.size], 0)), gateCondition: Math.round(Math.min(...sim.objs('gate').map(g => g.cond)) * 100) };
    return { name: of.fac, price: of.price, units: o.n, leased: o.occ, ...this.facilityOperatingTerms(sim), staff: sim.s.staff.map((st) => st.role), listing,
      ...(market === 'distressed' ? { turnaround: { ready: sim.objs('unit').filter(u => !u.lease && u.commercial === 'ready').length, prepare: sim.s.tasks.filter(t => t.type === 'makeready').length, repairs: sim.s.tasks.filter(t => t.type === 'repair').length, gateCondition: Math.round(sim.objs('gate')[0].cond * 100) } } : {}),
      career: { roll: career.roll, n: career.n, cur: career.cur && career.cur.name, next: career.next && { name: career.next.name, roll: career.next.roll, props: career.next.props }, qualified: career.qualified && career.qualified.name } };
  },
  acquire(kind, market, siteId = null) {
    const C = this.company, src = this.sim; if (!C) return { ok: false, msg: 'No company' };
    if (C.props.length >= 5) return { ok: false, msg: 'Portfolio is limited to 5 properties' };
    const of = this.offers().find((o) => o.kind === kind && o.market === market && (siteId == null || o.site === siteId)); if (!of) return { ok: false, msg: 'Offer not available' };
    if (src.s.cash < of.price) return { ok: false, msg: 'Not enough cash at this property' };
    let sim, name;
    if (kind === 'parcel') { sim = this.alignAcquired(makeSandbox({ market, cash: 0, plain: true }, { unified: true }), src); sim.detachCompanyOwner(); name = { blank: 'Suburban Lot', urban: 'Urban Lot', rural: 'Highway Lot' }[market] + ' ' + (C.props.length + 1); }
    else { sim = this.buildFacility(src, C.props, market === 'partner', market === 'distressed', of.site); name = of.fac; }
    src.money(-of.price, 'capex', 'Acquisition: ' + name);
    sim.money(WORKING_FLOAT, 'other', 'Opening working cash from ' + C.props[C.active].name);
    if (kind === 'facility') {
      const book = C.propertySales ??= { archive: [], nextId: 1 };
      const { roll, opexDay, payroll } = this.facilityOperatingTerms(sim);
      const openingNOI = market === 'distressed' ? null : roll - 30 * (opexDay + payroll);
      sim.recordPropertyAcquisition(book.nextId++, market, of.price, WORKING_FLOAT, openingNOI);
      if (market === 'distressed') book.juniperAcquired = true;
    }
    if (C.propertySales?.nextSlot != null) sim.s.propertyGoalSlot = C.propertySales.nextSlot++;
    C.props.push({ name, sim });
    C.ownerSite ??= C.active; this.startTowns?.();
    this.linkCompanyOwner(C, true);
    if (this.ui) this.ui.setMeta(this.metaName(), modeLabel(src.s));
    this.note(C.active, `Acquired ${name} for $${of.price.toLocaleString()}`);
    this.autosavePaused();
    return { ok: true, msg: `Acquired ${name}. Open the Portfolio to view it or move the Owner there.` };
  },
  sellProperty(review) {
    const company = this.company, speed = this.sim.s.speed;
    const result = settlePropertySale(company, review);
    if (!result.ok) return result;
    const retained = company.props[company.active].sim;
    if (result.viewChanged) {
      retained.s.speed = speed;
      this.attach(retained, 'switch');
    } else {
      this.ui?.setMeta(this.metaName(), modeLabel(retained.s));
    }
    // One whole-company checkpoint, even if the player was running. No intermediate autosave.
    this.autosave(true);
    return result;
  },
  transfer(from, to, amt) {
    const C = this.company; const A = C && C.props[from], B = C && C.props[to]; if (!A || !B || from === to || !Number.isFinite(amt) || amt <= 0) return { ok: false, msg: 'Invalid transfer' };
    if (A.sim.s.cash < amt) return { ok: false, msg: 'Not enough cash' };
    A.sim.money(-amt, 'other', 'Transfer to ' + B.name); B.sim.money(amt, 'other', 'Transfer from ' + A.name);
    this.autosavePaused();
    return { ok: true, msg: `Sent $${amt.toLocaleString()} to ${B.name}` };
  },
  note(k, msg) { const C = this.company; const p = C.props[k]; C.feed.unshift({ k, prop: p.name, msg, t: p.sim.s.t }); C.feed.length = Math.min(C.feed.length, 30); },
  attach(sim, kind, opts = {}) {
    for (const p of this.company?.props || []) p.sim.joinCompany();
    this.ui?.rhythm?.stop();
    this.ui?.reserveWait?.stop('Session changed.');
    this.sim = sim; this.acc = 0; this.startTowns?.(); installTutorial(sim); // tutorial beats (Maple) + optional lessons (any non-scenario property)
    if (this.rend) { this.rend.siteName = this.company?.props?.[this.company.active]?.name || null; this.rend.setSim(sim); } // GP-10: name-led signs and setting
    if (this.ui) {
      this.ui.tool = null; this.ui.sel = null; this.ui.plan = null; this.ui.setTab(null); this.ui.resetSession(opts.view); this.ui.renderActionBar();
      const s = sim.s; this.ui.setMeta(this.metaName() || (s.mode === 'tutorial' ? 'Maple Street Storage' : s.creative ? 'Creative Lot' : 'Empty Lot'), modeLabel(s));
      this.ui.hF2 = null; this.ui.renderTut(true); this.ui.renderFeed(true);
    }
    this.lastCam = opts.cam || null;
    if (opts.cam) this.rend.applyCamState(opts.cam); // a restored player camera replaces the default framing and the phone re-fit
    else {
    const frontage=sim.frontage()?.desc;
    if(frontage) this.rend.lookAt(frontage.camera.x,frontage.camera.y);
    else this.rend.lookAt(sim.s.market.id === 'maple' ? (sim.s.mirror ? sim.s.W - 17 : 16) : Math.round(sim.s.W / 2) - 1, sim.s.market.id === 'maple' ? 16 : Math.round(sim.s.H * 0.6));
    this.rend.zoom = (sim.s.mode === 'tutorial' ? 1.05 : 0.95) * (window.innerWidth < 600 ? 0.8 : 1); this.rend.updateCamera();
    if (this.ui && this.ui.phone()) {
      // The delayed re-fit repeats the opening framing so the settled phone layout does not undo it.
      const fit = () => { if (!this.rend.fitOpening?.(this.ui.safeRect())) this.rend.fitProperty(this.ui.safeRect()); };
      fit(); setTimeout(fit, 60);
    }
    }
    sim.events.length = 0; sim.poll(); this.drain();
  },
  drain() {
    const shown = this.sim.presentation; // GP-07 sky, season and shopper notices (presentation only)
    if (shown?.length) { this.sim.presentation = []; if (this.ui && !this.ui.title) for (const event of shown) this.ui.onEvent(event); }
    const events = this.sim.events;
    if (!events.length) return;
    if (!this.ui?.title) this.refreshCompanyGoals?.();
    this.sim.events = [];
    if (this.sim === this.demo && this.ui && this.ui.title) return; // the living title screen stays quiet
    for (const event of events) this.ui.onEvent(event);
    // A campaign stop can pause time inside a simulation tick, without a UI command or a new day.
    if (events.some((event) => event.type === 'speed' && event.beat && event.v === 0)) this.autosavePaused();
  },
  saveJSON() {
    const C = this.company, view = this.ui && this.rend ? this.rend.view : null;
    const states = C && C.props.length > 0 ? C.props.map(p => p.sim.s) : [this.sim.s];
    if (states.some(s => s.saveGeneration !== Sim.saveGeneration)) throw new Error('Cannot save a property from a different build');
    // The selected floor/exterior view and the player camera ride beside (not inside) the simulation state.
    // Tour, follow, attract and photo cameras are not the player's: keep the last player-owned camera instead.
    const sc = this.showcase, transient = !!(sc && (sc.photo || sc.mode));
    if (view != null && this.rend.camState && !transient) this.lastCam = this.rend.camState();
    const cam = view != null ? this.lastCam || null : null;
    const own = (s) => view == null || s !== this.sim.s ? s : cam ? { ...s, uiView: view, uiCam: cam } : { ...s, uiView: view };
    return C && C.props.length > 0 ? JSON.stringify({ company: 1, saveGeneration: Sim.saveGeneration, active: C.active, ownerSite: C.ownerSite, feed: C.feed, ...(C.propertySales ? { propertySales: C.propertySales } : {}), props: C.props.map((p) => ({ name: p.name, s: own(p.sim.s) })) }) : JSON.stringify(own(this.sim.s));
  },
  rawSaveCode(json) { return 'SST0.' + btoa(unescape(encodeURIComponent(json))); },
  async saveCode(json = this.saveJSON()) {
    try {
      const cs = new CompressionStream('gzip'); const buf = await new Response(new Blob([json]).stream().pipeThrough(cs)).arrayBuffer();
      let bin = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
      return 'SST1.' + btoa(bin);
    } catch (e) { return this.rawSaveCode(json); }
  },
  async decodeSave(code) {
    code = (code || '').trim();
    if (code.startsWith('SST1.')) { const bin = atob(code.slice(5)); const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
    if (code.startsWith('SST0.')) return decodeURIComponent(escape(atob(code.slice(5))));
    return code;
  },
  // Validate the candidate save without touching the running game or any save slot.
  async prepareLoad(code, { requireUnified = false } = {}) {
    try {
      const st = sanitizeSave(JSON.parse(await this.decodeSave(code)));
      if (!st || typeof st !== 'object') return { ok: false, msg: 'Not a save' };
      // Check every property's save generation before constructing or replacing any simulation.
      if (!sameSaveGeneration(st)) return { ok: false, reason: 'save-generation', msg: 'This save was made in a different build. Load a save made in this build.' };
      // A property layout this build does not know would otherwise route as a classic lot. Refuse it whole.
      const states = st.company && Array.isArray(st.props) ? st.props.map(p => p?.s) : [st];
      if (requireUnified && states.some(state => !Array.isArray(state?.secure))) {
        return { ok: false, reason: 'retired-geometry', msg: 'This save uses an unsupported property format.' };
      }
      const layouts = states.map(state => state?.layout);
      if (!layouts.every((l) => Sim.knownLayout(l))) return { ok: false, reason: 'unknown-layout', msg: 'This save uses a property layout this build does not recognize. It was not loaded, and your current game is unchanged.' };
      let company, view, cam;
      if (st.company && Array.isArray(st.props) && st.props.length) {
        if (st.props.length > 12 || !st.props.every((p) => p && typeof p.name === 'string' && validState(p.s)) || !Number.isInteger(st.active ?? 0) || (st.active ?? 0) < 0 || (st.active ?? 0) >= st.props.length || (st.feed != null && !Array.isArray(st.feed))) return { ok: false, msg: 'Invalid portfolio save' };
        view = st.props[st.active ?? 0].s.uiView; cam = validCam(st.props[st.active ?? 0].s); for (const p of st.props) { delete p.s.uiView; delete p.s.uiCam; }
        const props = st.props.map((p) => ({ name: p.name, sim: new Sim(p.s) })); for (const p of props) p.sim.s.speed = 0;
        company = { props, active: st.active ?? 0, feed: st.feed || [] };
        if (st.propertySales != null) {
          if (!Sim.validPropertySales(st.propertySales, props)) return { ok: false, msg: 'Invalid property sales records' };
          company.propertySales = st.propertySales;
          if (props.length === 1) company.ownerSite = 0;
        }
        if (st.ownerSite != null && (!Number.isInteger(st.ownerSite) || !props[st.ownerSite])) return { ok: false, msg: 'Invalid Owner property' };
        this.restoreCompanyOwner(company, st.ownerSite);
      } else {
        if (!validState(st)) return { ok: false, msg: 'Invalid save' };
        view = st.uiView; cam = validCam(st); delete st.uiView; delete st.uiCam;
        st.speed = 0; const sim = new Sim(st);
        company = { props: [{ name: st.scenario ? st.scenario.name : st.mode === 'tutorial' ? 'Maple Street Storage' : st.creative ? 'Creative Lot' : sandboxName(st) || 'My Property', sim }], active: 0, feed: [] };
      }
      for (const p of company.props) { p.sim.ensure(); p.sim.events.length = 0; } // reconstruct derived state before replacing the running game
      const sim = company.props[company.active].sim, s = sim.s;
      const meta = { name: company.props[company.active].name, mode: modeLabel(s), day: sim.day, time: fmtTime(s.t), cash: Math.round(s.cash), props: company.props.length };
      return { ok: true, company, view, cam, meta };
    } catch (e) { console.warn(e); return { ok: false, msg: 'Unreadable save' }; }
  },
  applyLoad(prep, resume = false) {
    if (this.designer?.active) return false;
    this.beginSaveSession(!resume);
    this.company = prep.company;
    this.attach(prep.company.props[prep.company.active].sim, 'load', { view: prep.view, cam: prep.cam }); this.ui.title = false; return true;
  },
  async loadCode(code, resume = false, isCurrent, options) {
    const prep = await this.prepareLoad(code, options);
    if (!prep.ok || (isCurrent && !await isCurrent())) return false;
    return this.applyLoad(prep, resume);
  },
  saveMeta() {
    const C = this.company, s = this.sim.s, p = C && C.props[C.active];
    return { name: p ? p.name : 'Property', mode: modeLabel(s), day: this.sim.day, time: fmtTime(s.t), cash: Math.round(s.cash), props: C ? C.props.length : 1, build: BUILD.name, saveGeneration: Sim.saveGeneration };
  },
  // Paused actions cannot wait for the running-time timer or an unload event.
  // Reuse the synchronous leaving path, including its stale-compression fence.
  autosavePaused() {
    if (this.sim?.s.speed === 0) return this.autosave(true);
  },
  // autosave: during active play (including Pause); `hide` writes locally synchronously and uses a keepalive request
  async autosave(hide) {
    if (this.designer?.active || !this.ui || this.ui.title || (this.saving && !hide)) return false;
    if (this.saveWriterError) { this.ui.renderSaveStatus?.(); return false; }
    const seq = this.saveSeq = (this.saveSeq || 0) + 1;
    const company = this.company, sim = this.sim;
    // Capture both before compression yields. Leaving must reach local storage synchronously.
    const json = this.saveJSON(), meta = this.saveMeta(), day = sim.day;
    const ticket = this.durable?.ticket();
    if (hide && ticket) this.saveNotice = ticket.revision;
    this.saving = true;
    try {
      const code = hide ? this.rawSaveCode(json) : await this.saveCode(json);
      if (seq !== this.saveSeq || company !== this.company) return false;
      if (this.exitJournal) {
        const record = { code, meta, at: Math.floor(ticket.atMs / 1000), v: 1 };
        if (hide && this.durable.ok) this.exitJournal.stage(record, ticket, this.durable.snapshot?.control);
        const result = await this.durable.put(record, ticket);
        if (result.conflict) {
          this.saveWriterError = result.reason;
          this.exitJournal.retire();
          this.ui.renderSaveStatus?.();
        } else if (result.ok && seq === this.saveSeq) this.exitJournal.retire();
        return result.ok && !result.stale && seq === this.saveSeq;
      }
      const local = localsave.put(code, meta, ticket);
      // PX-02A: record whether this save reached browser storage, so the status can say so truthfully if IndexedDB fails.
      this.localSaved = { ok: !!local, revision: ticket?.revision ?? 0 };
      const committed = this.durable ? this.durable.put({ code, meta, at: Math.floor(ticket.atMs / 1000), v: 1 }, ticket) : Promise.resolve({ ok: false });
      if (hide) { if (cloud.ok !== false || !local) cloud.beacon(code, meta); return (await committed).ok || local; }
      const [durable, remote] = await Promise.all([committed, cloud.ok === false && local ? false : cloud.put(code, meta)]);
      this.ui.renderSaveStatus?.();
      return durable.ok || local || remote;
    }
    catch (e) { return false; } finally {
      if (seq === this.saveSeq) { this.saving = false; this.lastAuto = performance.now(); this.lastAutoDay = company === this.company ? day : -1; }
    }
  },
  cloud,
  // before New game / Load replaces what the player has: copy it to the kept slot (browser storage only).
  // Returns savearchive.keep()'s report: {ok} or {ok:false, reason, verified, unchanged, extras, lost}.
  async keepCurrent(fallback) {
    if (!localsave.ok) return { ok: false, reason: 'none', verified: false, unchanged: true, extras: [], lost: [] };
    const rec = await this.outgoingRecord(fallback); if (!rec) return { ok: true }; // nothing to keep
    return this.keepRecord(rec);
  },
  // The existing previous game is archived before the kept slot is overwritten (preservation first, see savearchive.js).
  // `hold` (restores) leaves the archive untidied until the restored game is saved.
  keepRecord(rec, hold) { return savearchive.keep(rec, (r) => localsave.keep(r), hold); },
  // Autosave the game just loaded and report whether it reached browser storage (not only the save server).
  async persistLoaded() {
    for (let i = 0; i < 100 && this.saving; i++) await new Promise((r) => setTimeout(r, 20)); // let an in-flight save finish
    const before = localsave.lastAt; const ok = await this.autosave(true);
    return !!ok && (this.durable?.ok ? this.durable.status === 'saved' : localsave.lastAt !== before);
  },
  // What would become the "previous game" if the running (or last autosaved) game were replaced now.
  async outgoingRecord(fallback) {
    if (this.playing()) { const meta = this.saveMeta(), json = this.saveJSON(); return { code: await this.saveCode(json), meta, at: Math.floor(Date.now() / 1000) }; }
    const L = localsave.get(); return (this.exitJournal ? fallback : L.main || fallback) || null;
  },
  outgoingMeta(fallback) { if (this.playing()) return this.saveMeta(); const L = localsave.get(); const r = this.exitJournal ? fallback : L.main || fallback; return r ? r.meta : null; },
  savearchive,
  modeLabel,
  playing() { return this.sim !== this.demo && this.ui && !this.ui.title; },
  async saveFile() {
    const code = await this.saveCode(); const fname = `self-storage-tycoon-day${Math.floor(this.sim.s.t / 1440) + 1}.sst`;
    try { // iPhone: the share sheet offers "Save to Files", which a download link does not do reliably
      const f = new File([code], fname, { type: 'text/plain' });
      if (navigator.canShare && navigator.share && navigator.canShare({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { await navigator.share({ files: [f], title: 'Self Storage Tycoon save' }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = fname; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
};

// initial world behind the title screen: a live, already-running Maple Street (not the tutorial copy the player gets)
function makeDemo() {
  const sim = catalogueMaple(4242); const s = sim.s;
  s.mode = 'sandbox'; s.tut = { on: false, beat: 99, flags: {}, done: true }; s.open = true; s.speed = 0;
  for (let i = 0; i < 200; i++) { sim.step(); sim.events.length = 0; } // warm up: morning traffic already on the lot
  return sim;
}
game.sim = game.demo = makeDemo();
game.company = { props: [{ name: 'Maple Street Storage', sim: game.sim }], active: 0, feed: [] };
const WORKING_FLOAT = 5000;
const FACILITY_NAMES = ['Oak Ridge Storage', 'Cedar Point Storage', 'Willow Creek Storage', 'Pine Hollow Storage'];
// GP-09 U1/U2: the four ordinary career listings, in catalogue order (fo1catalogue ordinary[k]). Each is a real,
// different purchase: its own tenancy (maple.js profile), equipment condition and asking price against Oak Ridge's
// accepted day price. Descriptions state only what the built property contains; the review reads the rest from it.
const ACQUISITION_SITES = [
  { id: 'oak-ridge', name: FACILITY_NAMES[0], label: 'Steady', adj: 0, profile: null, cond: null,
    desc: 'Neighborhood site, nearly full. Mostly 10x10 drive-ups and interior lockers; some older leases a little below market.' },
  { id: 'cedar-point', name: FACILITY_NAMES[1], label: 'Premium', adj: 20000, profile: { legacyShare: 0 }, cond: { gate: 0.92, lights: [0.92, 0.9, 0.94, 0.9] },
    desc: 'Trade-counter site with three 10x20 drive-ups. Every lease at market rent and equipment in good order. Most rent now, highest price.' },
  { id: 'willow-creek', name: FACILITY_NAMES[2], label: 'Under-rented', adj: -22000, profile: { legacyShare: 0.75, legacyRate: 0.78, ready: [3, 12] }, cond: null,
    desc: 'Household site with most leases on old rents about 22% below market and two units ready to let. Cheapest; it earns more only if you lease up and review rents.' },
  { id: 'pine-hollow', name: FACILITY_NAMES[3], label: 'Needs work', adj: 6000, profile: { unready: [1, 15, 20], legacyShare: 0.2 }, cond: { gate: 0.38, lights: [0.38, 0.38] },
    desc: 'Contractor court with five 10x20 drive-ups and the highest rent at full occupancy. Four units need preparing; the gate and two lights need repair.' },
];
// Save codes are user-supplied: neutralise markup characters in every string and drop prototype keys,
// so a crafted save cannot inject HTML into the UI (strings are rendered via template literals).
// Structural check for an imported property state: reject anything the simulation could not run safely.
function validState(st) {
  if (!st || typeof st !== 'object') return false;
  const W = st.W, H = st.H, isInt = (n) => Number.isInteger(n);
  if (!isInt(W) || !isInt(H) || W < 12 || H < 12 || W > 96 || H > 96) return false;
  const WH = W * H, arr = (a, n) => Array.isArray(a) && a.length === n && a.every((x) => typeof x === 'number');
  if (!arr(st.ground, WH)) return false;
  for (const k of ['hall', 'dirt']) if (st[k] && !(Array.isArray(st[k]) && st[k].length >= 2 && st[k].length <= 5 && (st[k].length===2 || st.floorModelVersion===1) && st[k].every((l) => arr(l, WH)))) return false;
  if(st.floorModelVersion!=null&&st.floorModelVersion!==1)return false;
  if(st.hall&&st.dirt&&st.hall.length!==st.dirt.length)return false;
  if (!st.objects || typeof st.objects !== 'object' || Array.isArray(st.objects)) return false;
  for (const o of Object.values(st.objects)) { if (!o || typeof o !== 'object' || typeof o.type !== 'string' || !isInt(o.x) || !isInt(o.y) || o.x < -2 || o.y < -2 || o.x > W + 2 || o.y > H + 2) return false; }
  for(const o of Object.values(st.objects)){if(o.f!=null&&(!isInt(o.f)||o.f<0||o.f>=(st.hall?.length||2)))return false;if(o.type==='shell'&&(!isInt(o.floors)||o.floors<1||o.floors>5||o.floors>(st.hall?.length||2)))return false;if(o.servedFloors&&(!Array.isArray(o.servedFloors)||!o.servedFloors.every(f=>isInt(f)&&f>=0&&f<(st.hall?.length||2))||new Set(o.servedFloors).size!==o.servedFloors.length))return false;if(o.type==='elevator'&&o.servedFloors&&(o.q?.length!==o.servedFloors.length||!Number.isFinite(o.pos)||o.pos<0||o.pos>Math.max(...o.servedFloors)))return false;}
  for (const k of ['orders', 'carts', 'vehicles', 'agents', 'staff', 'tasks', 'ledger', 'days']) if (st[k] != null && !Array.isArray(st[k])) return false;
  if (st.secure !== undefined && !validSecurity(st)) return false;
  // SL-1 §10: the security line row is optional; when present it lies inside the parcel with a yard row behind it.
  if (st.secLine != null && (!isInt(st.secLine) || !st.parcel || st.secLine < st.parcel.y0 + 1 || st.secLine > st.parcel.y1)) return false;
  for (const o of st.orders || []) if (o && o.prevSecLine != null && (!isInt(o.prevSecLine) || !st.parcel || o.prevSecLine < st.parcel.y0 + 1 || o.prevSecLine > st.parcel.y1)) return false;
  if(st.floorModelVersion===1){
    const N=st.hall.length, agents=new Map((st.agents||[]).map(a=>[a.id,a])), seen=new Set();
    if(agents.size!==(st.agents||[]).length)return false;
    if(!st.hall.every(l=>l.every(v=>v===0||v===1||v===2))||!st.dirt.every(l=>l.every(v=>Number.isFinite(v)&&v>=0)))return false;
    for(const a of [...st.agents||[],...st.carts||[],...st.tasks||[]])if(a.f!=null&&(!isInt(a.f)||a.f<0||a.f>=N))return false;
    for(const o of Object.values(st.objects)){
      if(o.type==='shell'&&o.plannedMaxFloors!=null&&(!isInt(o.plannedMaxFloors)||o.plannedMaxFloors<o.floors||o.plannedMaxFloors>5||!Number.isFinite(o.structuralRightsPaid)||o.structuralRightsPaid<0))return false;
      if(o.type!=='elevator')continue;
      const fs=o.servedFloors||[0,1];if(!fs.length||fs.some((f,k)=>f!==k)||!Array.isArray(o.q)||o.q.length!==fs.length||!o.q.every(Array.isArray)||!Array.isArray(o.riders)||!Number.isFinite(o.pos)||o.pos<0||o.pos>fs.at(-1)||o.tgt!=null&&!fs.includes(o.tgt)||!Number.isFinite(o.door)||o.door<0||o.door>3||o.cap!==4)return false;
      if(o.dispatchMode!=null&&o.dispatchMode!=='sweep-v1')return false;
      let slots=0;
      for(let f=0;f<o.q.length;f++)for(const id of o.q[f]){const a=agents.get(id);if(!a||seen.has(id)||a.elev!==o.id||a.inElev||a.f!==f||!fs.includes(a.elevDest)||!Number.isFinite(a.elevT0))return false;seen.add(id);}
      for(const r of o.riders){const a=agents.get(r.a);if(!a||seen.has(r.a)||a.elev!==o.id||!a.inElev||!fs.includes(r.dest)||r.slots!==(a.cart?2:1))return false;seen.add(r.a);slots+=r.slots;}
      if(slots>o.cap)return false;
    }
    for(const a of st.agents||[])if(a.elev&&!seen.has(a.id))return false;
    for(const ord of st.orders||[])if(ord.vertical){const v=ord.vertical;if(!st.objects[v.shell]||!isInt(v.f)||v.f<1||v.f>=N||!isInt(v.phase)||v.phase<0||v.phase>5||!Array.isArray(v.stages)||v.stages.length!==5||!v.stages.every((x,k)=>x&&x.kind===['reinforce','structure','fitout','shaft','test'][k]&&Number.isFinite(x.cost)&&x.cost>=0&&Number.isFinite(x.dur)&&x.dur>=0)||!Number.isFinite(v.elapsed)||v.elapsed<0||!Array.isArray(v.creates)||!Array.isArray(v.ids)||!Array.isArray(v.tiles)||v.tiles.some(t=>t.f!==v.f||!isInt(t.i)||t.i<0||t.i>=WH)||v.creates.some(c=>!c||!isInt(c.x)||!isInt(c.y)||c.x<0||c.y<0||c.x>=W||c.y>=H||c.f!=null&&(!isInt(c.f)||c.f<0||c.f>=N)))return false;
      if(!Number.isFinite(ord.cost)||ord.cost<0||!Number.isFinite(ord.dur)||ord.dur<=0||Math.abs(v.stages.reduce((n,x)=>n+x.cost,0)-ord.cost)>1e-6||Math.abs(v.stages.reduce((n,x)=>n+x.dur,0)-ord.dur)>1e-6||v.phase<5&&v.elapsed>Math.max(1,v.stages[v.phase].dur)||ord.st==='construction'&&v.phase===5)return false;
      if(v.phase>=4&&ord.st==='construction'&&st.objects[v.elevator]?.type!=='elevator')return false;
    }
  }
  if (!(st.staff || []).every((x) => x && typeof x.role === 'string' && ROLES[x.role])) return false;
  if (typeof st.t !== 'number' || st.t < 0 || typeof st.cash !== 'number') return false;
  if (!st.market || !MARKETS[st.market.id]) return false;
  if (st.finance) {
    const F = st.finance;
    if (F.version !== 1 || !isInt(F.lastDay) || F.lastDay < 0 || F.lastDay > Math.floor(st.t / MIN_PER_DAY) + 1 || !isInt(F.cycle) || F.cycle < 0 || F.cycle > 6) return false;
    if (!F.accrued || !['opex', 'payroll', 'interest'].every((k) => Number.isFinite(F.accrued[k]) && F.accrued[k] >= 0) || !Array.isArray(F.cashDays)) return false;
  }
  return true;
}
// A saved camera is accepted only whole and in range; anything else falls back to the default framing.
function validCam(s) {
  const c = s && s.uiCam, num = (v) => typeof v === 'number' && Number.isFinite(v);
  if (!c || typeof c !== 'object' || Array.isArray(c) || c.v !== 1 || ![c.x, c.z, c.zoom, c.rot].every(num) || !num(s.W) || !num(s.H)) return null;
  if (!Number.isInteger(c.rot) || c.rot < 0 || c.rot > 3 || c.zoom < 0.25 || c.zoom > 4.2 || c.x < -4 || c.x > s.W + 4 || c.z < -4 || c.z > s.H + 4) return null;
  return { v: 1, x: c.x, z: c.z, zoom: c.zoom, rot: c.rot };
}
function sameSaveGeneration(st) {
  if (st.saveGeneration !== Sim.saveGeneration) return false;
  if (!st.company) return true;
  return Array.isArray(st.props) && st.props.length > 0 && st.props.every(p => p?.s?.saveGeneration === Sim.saveGeneration);
}
// Preserve scenario comparison operators while sanitizing display text.
function goalCmp(v) { return v === '<' ? '<' : undefined; }
function sanitizeSave(v, depth = 0) {
  if (depth > 40) return null;
  if (typeof v === 'string') return v.replace(/[<>"`]/g, '').replace(/'/g, '\u2019').slice(0, 2000);
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (Array.isArray(v)) return v.map((x) => sanitizeSave(x, depth + 1));
  if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) { if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue; o[k.replace(/[<>"'`]/g, '')] = k === 'cmp' ? goalCmp(v[k]) : sanitizeSave(v[k], depth + 1); } return o; }
  return v;
}
function makeMapleSeedPrice(day) { return 95000 + (day % 7) * 1500; }
game.rend = createStartupRenderer(() => new Renderer(canvas, game.sim, readPrefs().quality));
// Failed graphics startup stops before UI, autosave, animation, or input setup.
if (game.rend) {
try { installPremium(game.rend); game.rend.premium.setAngle(readPrefs().camAngle); } catch (e) { console.warn('premium presentation unavailable', e); }
game.recordCareerCrossing = recordCareerCrossing;
game.recordCareerMoment = recordCareerMoment;
game.backfillCareerRecord = backfillCareerRecord;
game.refreshCompanyGoals = () => companyGoals(game.company);
game.goalOffer = () => companyGoalLevelOffer(game.company);
game.ui = new UI(game);
game.attach(game.sim, 'maple');
installShowcase(game);
installYardView(game);
installStreet(game); // street-level follow (js/streetcam.js)
game.foley = new Foley(game.audio, game.rend, () => game.sim); // sound follows the drawn motion (js/foley.js)
game.designer = new Designer(game);
window.__game = game;

// A slow font stylesheet must never hold up the first playable frame.
// Use system fonts immediately, then remeasure controls if web fonts arrive.
const fontSheet = document.getElementById('game-fonts');
if (fontSheet) {
  const remeasure = () => requestAnimationFrame(() => game.ui.syncControlLayout());
  fontSheet.addEventListener('load', remeasure, { once: true });
  document.fonts?.addEventListener?.('loadingdone', remeasure);
  fontSheet.media = 'all';
}


// ---------------------------------------------------------------- simulation stepping
const BG_EVENTS = { auction_start: (e, sm) => sm.s.auction?.host ? 'your auction is starting now; view this property to call it' : null, fault: (e, sm) => e.sev === 'critical' ? `${sm.objName(sm.s.objects[e.obj]) || 'Equipment'} failed` : null, cash_warn: (e) => e.msg, access_lost: (e) => `${e.n > 1 ? e.n + ' units' : e.name} lost customer access`, access_restored: (e) => `${e.n > 1 ? e.n + ' units' : e.name} regained customer access`, power_shed: (e) => `Power exceeded - ${e.name} shut off`, moveout: () => 'A tenant moved out', lease: () => 'New lease signed', scenario_end: (e) => e.won ? 'Scenario complete' : 'Scenario failed' };
function stepTicks(n) {
  const sim = game.sim, C = game.company;
  const others = C ? C.props.map((p, k) => ({ p, k })).filter((x) => x.p.sim !== sim) : [];
  for (let i = 0; i < n; i++) {
    // Review between minutes, not just between frames: 4x can batch many ticks.
    if (!game.ui.title && sim.s.convos.length) game.ui.renderFeed();
    if (!game.ui.title && sim.s.speed === 0 && !game.ui.rhythm?.run) break;
    if (C?.ownerSite != null) for (const { sim: property } of C.props) property.flushAdminWork();
    const eventStart=sim.events.length;
    sim.step(); const minuteEvents=sim.events.slice(eventStart);
    if (sim.events.length > 400) game.drain();
    let goalsChanged = minuteEvents.some(e => ['lease','complete','access_restored','repaired'].includes(e.type));
    for (const { p, k } of others) {
      p.sim.step();
      game.ui.rhythm?.background(p);
      if(game.ui.reserveWait?.active&&p.sim.events.some(e=>['access_lost','power_shed'].includes(e.type)||e.type==='fault'&&e.sev==='critical'))game.ui.reserveWait.interrupt('Another property needs attention.');
      for (const e of p.sim.events) { const f = BG_EVENTS[e.type]; const msg = f && f(e, p.sim); if (msg) { game.note(k, msg); if (e.type !== 'lease' && e.type !== 'moveout') game.ui.toast(`${p.name}: ${msg}`, 'bad'); } }
      goalsChanged ||= p.sim.events.some(e => ['lease','complete','access_restored','repaired'].includes(e.type));
      p.sim.events.length = 0;
    }
    if (sim.s.t % 60 === 0) { game.syncTier(); goalsChanged = true; }
    if (goalsChanged && !game.ui.title) game.refreshCompanyGoals?.();
    if (!game.ui.title && sim.s.convos.length) game.ui.renderFeed();
    game.ui.reserveWait?.check(sim,minuteEvents);
    game.ui.rhythm?.check(minuteEvents);
    // A short first offer can finish within one slow 4x draw.
    if(!game.ui.title && !sim.s.peopleIntro && sim.s.speed>0 &&
       minuteEvents.some(e=>e.type==='rollup'&&e.open))game.drain();
    if (!game.ui.title && sim.s.speed === 0 && !game.ui.rhythm?.run) break;
  }
  game.drain();
}
let last = performance.now(), weatherFxNext = performance.now() + 12000;
game.rdt = 0; game.lastDraw = 0; game.lastInput = performance.now(); game.battery = false; game.autoQ = true;
// adaptive graphics: if the device can't hold ~36 fps for a few seconds of active play, step quality down after measuring active play
// VA-01: a quality the player chose is remembered on this device; Auto keeps the adaptive step-down.
{ const q = readPrefs().quality; if (q !== 'auto') { game.autoQ = false; game.rend.setQuality(q); }
  else if(game.rend.mobile)game.rend.setQuality(1);
}
game.audio.onCaption = (text) => game.ui.soundCaption?.(text);
let autoPromoted = false;
let pwT = 0, pwN = 0, pwCool = performance.now() + 4000;
function perfWatch(dt, throttled) {
  if (throttled || document.hidden || !game.autoQ) { pwT = 0; pwN = 0; return; }
  pwT += dt; pwN++;
  if (pwT < 3) return;
  const fps = pwN / pwT; pwT = 0; pwN = 0;
  const now = performance.now(); if (now < pwCool) return;
  // Sample actual draw spacing, even below 4 fps. Give a fast phone
  // one opportunity to step up after the startup workload settles.
  if(!autoPromoted && fps>=55 && game.rend.mobile && game.rend.quality===1){
    game.rend.setQuality(2);autoPromoted=true;pwCool=now+5000;
  }
  if (fps < 36 && game.rend.quality > 0) { game.rend.setQuality(game.rend.quality - 1); pwCool = now + 5000; game.ui.toast(game.rend.quality === 1 ? 'Graphics lowered for smoother play' : 'Graphics set to low for smoother play'); }
}
for (const ev of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart']) window.addEventListener(ev, () => { game.lastInput = performance.now(); }, { capture: true, passive: true });
function loop(now) {
  try { tick(now); } catch (e) { game.ui?.rhythm?.stop(); console.error('loop', e && e.stack || e); }
  requestAnimationFrame(loop);
}
const diagnostics = new PerformanceStats();
game.performanceSnapshot = () => diagnostics.snapshot();
game.performanceText = () => diagnostics.text();
let diagnosticMode = null;
// Foreground play has its own accumulator. RAF animation may clamp its
// delta, but a slow draw must still pay each operating minute in order.
let clockState, clockSpeed, fraction = 0;
function operatingMinutes(state, speed, ms) {
  if (state !== clockState) { clockState = state; clockSpeed = 0; fraction = 0; }
  const previous = clockSpeed;
  clockSpeed = speed;
  // No time inherited from a hold, another site, or a suspended browser.
  if (!previous || !speed || ms <= 0 || ms > 10000) return 0;
  fraction += ms * TICKS_PER_SEC_1X * Math.min(previous, speed) / 1000;
  const whole = Math.floor(fraction + 1e-9);
  fraction -= whole;
  return whole;
}
function tick(now) {
  if (window.__qaHold) { clockSpeed = 0; last = now; return; } // test hook: automated screenshots drive frames manually
  const frameStart = game.showFps ? performance.now() : 0;
  if (diagnostics.enabled !== game.showFps) { diagnostics.enabled = game.showFps; diagnostics.reset(); }
  const rafMs = now - last;
  const dt = Math.max(0, Math.min(0.1, rafMs / 1000)); last = now;
  const s = game.sim.s;
  const running = !document.hidden && !game.ui.title && !game.ui.modalOpen() &&
    !game.ui.rhythm?.run && !game.ui.reserveWait?.active;
  const minutes = operatingMinutes(s, running ? s.speed : 0, rafMs);
  if(game.ui.rhythm?.run){
    if(document.hidden)game.ui.rhythm.stop();
    else game.ui.rhythm.batch(()=>stepTicks(1));
  } else if (s.speed > 0 && !game.ui.title && !game.ui.modalOpen()) {
    if (game.ui.reserveWait?.active && !document.hidden) {
      game.acc = 0;
      game.ui.reserveWait.advance(game.sim, () => stepTicks(1));
    } else {
      if (minutes) stepTicks(minutes);
      if (!s.speed || game.ui.modalOpen()) clockSpeed = 0;
    }
  } else if (game.ui.title && game.sim === game.demo && !document.hidden) { // living title screen: the demo property keeps operating
    game.acc += dt * TICKS_PER_SEC_1X; const n = Math.min(Math.floor(game.acc), 40); game.acc -= n; if (n) stepTicks(n);
  } else { game.sim.poll(); game.drain(); }
  game.ui.rhythm?.paint();
  if (!game.ui.title) { // autosave each in-game day and at least once a minute of play
    if (game.lastAutoDay == null) { game.lastAutoDay = game.sim.day; game.lastAuto = now; }
    else if (!game.saving && (game.sim.day !== game.lastAutoDay || (now - game.lastAuto > 60000 && s.speed > 0))) game.autosave();
  }
  const simMs = game.showFps ? performance.now() - frameStart : 0;
  // battery: when nothing is moving (paused, title or a dialog) and the player is idle, redraw ~4x a second;
  // battery saver caps drawing at ~30 fps. Simulation timing is unaffected.
  game.rdt += dt;
  const idle = (s.speed === 0 || game.ui.title || game.ui.modalOpen()) && now - game.lastInput > 1500 && Math.abs(game.rend.targetAz - game.rend.azimuth) < 1e-3 && game.rend.camV === game.drawCamV;
  // Let an untouched, paused record rest. The operating clock has
  // already run above. Input and camera changes wake immediately.
  const reading=idle && !s.speed && !game.ui.title && !game.rend.fpCam &&
    game.ui.modalOpen() && game.ui.$('modal').querySelector('.move-panel');
  const minGap = reading ? 1500 : idle ? 250 : game.battery ? 32 : 0;
  const mode = idle ? 'idle' : game.battery ? 'battery' : 'active';
  const transition = diagnosticMode !== mode;
  if (now - game.lastDraw < minGap) {
    if (game.showFps) diagnostics.record({ at: now, mode, drawn: false, rafMs, simMs });
    return;
  }
  diagnosticMode = mode;
  const drawInterval = now - game.lastDraw;
  const rdt = Math.min(0.25, game.rdt); game.rdt = 0; game.lastDraw = now; game.drawCamV = game.rend.camV;
  // On severely fill-limited Low devices, protect active yard interaction.
  // Use a window rather than a single expensive site change. Restore full
  // detail for inspection, Pause and photography. CSS and picking stay 1:1.
  const R = game.rend;
  if (R.quality === 0) {
    const moving = running && s.speed && !R.fpCam && !game.showcase?.photo && !game.ui.tool;
    R.yardPacing ||= new YardPacing();
    const ratio = R.yardPacing.update(s, moving && !document.hidden && !transition, drawInterval);
    if (R.r.getPixelRatio() !== ratio) {
      R.r.setPixelRatio(ratio);
      R.post?.resize();
    }
  }
  const info = game.rend.r.info, autoReset = info.autoReset;
  const renderStart = game.showFps ? performance.now() : 0;
  if (game.showFps) { info.autoReset = false; info.reset(); }
  try { game.rend.frame(rdt); } finally { info.autoReset = autoReset; }
  const renderMs = game.showFps ? performance.now() - renderStart : 0;
  const uiStart = game.showFps ? performance.now() : 0;
  game.ui.update(rdt);
  if (game.showFps) {
    diagnostics.record({ at: now, mode, drawn: true, rafMs, frameMs: transition ? null : drawInterval, simMs, renderMs, uiMs: performance.now() - uiStart,
      info: { calls: info.render.calls, triangles: info.render.triangles, geometries: info.memory.geometries, textures: info.memory.textures },
      quality: game.rend.quality, dpr: game.rend.r.getPixelRatio(), throttled: minGap > 0 });
    if (now - diagnostics.updatedAt > 1000) { const panel = document.getElementById('fps'); if (panel) panel.textContent = diagnostics.text(); diagnostics.updatedAt = now; }
  }
  perfWatch(drawInterval/1000, transition || minGap > 0 || drawInterval<=0);
  const night = game.rend.nightK != null ? game.rend.nightK : (game.rend.ambient.intensity / 0.45);
  const sc = game.showcase, amode = game.ui.title ? 'title' : sc && sc.photo ? 'photo' : (s.speed === 0 || game.ui.modalOpen()) ? 'quiet' : game.ui.tool ? 'build' : night > 0.6 ? 'night' : 'day';
  // GP-07: rain sound for rain and storms; thunder and lightning only in storms; wind adds a little air.
  // VA-01: while walking the facility the clock is held, but the weather outside is still audible (paused walks stay quiet).
  const walk = game.ui.hub && game.ui.hub.play, walking = !!(walk && !walk.closed && !walk.paused), inside = walking && game.rend.fpInside === true;
  const wx = game.rend.wxKind || (s.weather === 'rain' ? 'rain' : 'clear'), audible = (s.speed > 0 || walking) && !game.ui.modalOpen();
  const raining = wx === 'rain' || wx === 'storm', weatherPlaying = raining && audible, storming = wx === 'storm' && audible;
  game.audio.update({ night, rain: weatherPlaying ? (wx === 'storm' ? 1.5 : 1) : 0, wind: audible && (wx === 'wind' || wx === 'storm') ? 1 : 0, hvac: game.sim.objs('hvac').filter((h) => game.sim.works(h)).length, speed: s.speed, mode: amode, inside });
  game.foley?.update(rdt, { speed: s.speed || 1, inside, live: !game.ui.modalOpen() && !game.ui.title });
  const yardCue = game.rend.premium?.vehicles?.yard?.sound;
  if (yardCue && audible && s.speed>0 && !inside) game.audio.yardSound(yardCue);
  if (audible && s.speed > 0 && !game.ui.title) {
    const vIds = game._seenVeh ||= new Set();
    if (s.vehicles.length === 0) vIds.clear();
    else for (const v of s.vehicles) if (!vIds.has(v.id)) { vIds.add(v.id); if (vIds.size > 1 || s.t > 480) game.audio.play('vehArrive'); }
    const ePos = game._seenElev ||= new Map();
    for (const el of game.sim.objs('elevator')) {
      const prev = ePos.get(el.id);
      if (prev != null && Math.abs((el.pos || 0) - prev) >= 0.45) game.audio.play('elev');
      ePos.set(el.id, el.pos || 0);
    }
  }
  if (!game.ui.title && storming && now >= weatherFxNext) {
    game.rend.lightning();
    game.audio.thunder(0.45 + Math.random() * 1.25);
    weatherFxNext = now + 9000 + Math.random() * 19000;
  } else if (!storming && now >= weatherFxNext) weatherFxNext = now + 8000;
}
requestAnimationFrame(loop);
window.addEventListener('resize', () => game.rend.resize());
window.addEventListener('pagehide', () => { game.ui.rhythm?.stop(); game.ui.reserveWait?.interrupt('Page left active play.'); if (!document.hidden) game.autosave(true); });
// Offer Continue after checking this build's durable and browser checkpoints.
game.localsave = localsave; game.BUILD = BUILD;
game.saveStartup = true; game.ui.showTitle();
localsave.onClear = () => game.beginSaveSession();
game.startupReady = (async () => {
  const claim = await claimCheckpointWriter();
  game.saveWriterError = claim || '';
  if (claim === null) game.exitJournal = createExitJournal();
  localsave.canClear = () => !game.saveWriterError;
  localsave.clearShared = !game.exitJournal;
  const durablesave = game.durable = createDurableSave(undefined, game.exitJournal?.writer);
  durablesave.onChange = () => game.ui.renderSaveStatus?.();
  await durablesave.ready;
  const initialSession = game.saveSeq;
  const sameSession = () => game.ui.title && game.saveSeq === initialSession;
  const titleVisible = () => !!game.ui.root.querySelector('#modal > .title');
  const select = (snapshot, remote, clean = false) => {
    const local = localsave.get(), control = snapshot?.control;
    const journal = recoverExitJournal(exitJournalRecords(clean ? control : undefined), control, local.main);
    const pick = (record, src) => checkpointRecord(record) && durablesave.allows(record, control)
      ? { ...record, src } : null;
    const records = [pick(snapshot?.main, 'durable'), pick(journal, 'browser'), pick(local.main, 'browser'),
      pick(remote, 'server'), pick(snapshot?.backup, 'backup'), pick(local.backup, 'backup')];
    return { records, local, journal };
  };
  const recover = selection => recoverCheckpoints(selection.records, code => game.prepareLoad(code, { requireUnified: true }));
  const offer = (selection, recovered, check) => {
    game.ui.contSave = recovered.main; game.ui.contBackup = recovered.backup;
    game.ui.contRecovery = recovered.damaged ? 'The latest autosave could not be read, so an earlier valid save was used. ' : '';
    game.ui.contLateCheck = check;
    durablesave.observe([selection.local.main, selection.local.backup, selection.journal]);
    durablesave.accept(recovered.main);
  };
  let timer;
  const remote = await Promise.race([cloud.get(), new Promise(resolve => { timer = setTimeout(() => resolve(null), 2000); })]);
  clearTimeout(timer);
  const initial = select(durablesave.snapshot, remote, true);
  const recovered = await recover(initial);
  if (sameSession()) offer(initial, recovered);
  game.saveStartup = false;
  if (sameSession() && titleVisible()) game.ui.showTitle();

  if (durablesave.ok) return;
  game.lateStartupRecovery = (async () => {
    // Startup already released the title. A late open may refresh it, but may
    // not rebase the writer or replace any game the player has since started.
    await durablesave.lateOpen;
    if (!sameSession()) return;
    const signature = (snapshot, selection) => JSON.stringify([snapshot.control, selection.records]);
    try {
      const snapshot = await durablesave.readRecovery();
      const selection = select(snapshot, remote);
      const late = await recover(selection);
      const expected = signature(snapshot, selection);
      const stillCurrent = async () => {
        if (!sameSession()) return false;
        try {
          const fresh = await durablesave.readRecovery();
          return sameSession() && expected === signature(fresh, select(fresh, remote));
        } catch { return false; }
      };
      if (!await stillCurrent() || !sameSession()) return;
      durablesave.adoptRecovery(snapshot);
      offer(selection, late, async () => titleVisible() && await stillCurrent() && titleVisible());
      if (titleVisible()) game.ui.showTitle();
    } catch { /* Keep the title usable if the late database read fails. */ }
  })();
})();

// ---------------------------------------------------------------- input
const ptrs = new Map(); let drag = null; let pinch = null; let buildHold = null; let lastMapTap = null; let mapTapTimer = null;
const BUILD_HOLD_MS = 240;
const DOUBLE_TAP_MS = 320, DOUBLE_TAP_PX = 28;
const cancelMapTap = () => { if (mapTapTimer) clearTimeout(mapTapTimer); mapTapTimer = null; lastMapTap = null; };
const mapOpen = () => !game.ui.title && !game.ui.modalOpen();
const normalMap = () => !game.ui.tool && mapOpen();
const stamp = (e) => Number.isFinite(e.timeStamp) ? e.timeStamp : performance.now();
const mapTap = (e) => {
  if (!mapOpen()) { cancelMapTap(); return; }
  const now = performance.now(), prev = lastMapTap;
  const isDouble = prev && now - prev.t <= DOUBLE_TAP_MS && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) <= DOUBLE_TAP_PX;
  if (isDouble) {
    cancelMapTap();
    // Double-tap zooms even while a build tool is armed. It never selects or places.
    game.rend.doubleTapZoom(e.clientX, e.clientY, game.ui.safeRect());
    return;
  }
  if (game.ui.tool) {
    if (prev) {clearTimeout(mapTapTimer);if(game.ui.isLiving?.())game.ui.livingMapTap(game.rend.cellAt(prev.x,prev.y));}
    const tap = { t: now, x: e.clientX, y: e.clientY }; lastMapTap = tap;
    const lane=game.ui.drawnLane;
    const cell=lane && game.rend.cellAt(tap.x,tap.y);
    mapTapTimer = setTimeout(() => {
      if(lastMapTap===tap && mapOpen()){if(game.ui.isLiving?.())game.ui.livingMapTap(game.rend.cellAt(tap.x,tap.y));else if(lane)game.ui.previewBank(lane,cell);}
      if (lastMapTap === tap) lastMapTap = null;
      mapTapTimer = null;
    }, DOUBLE_TAP_MS);
    return;
  }
  // Delay selection until a second tap is ruled out. A double-tap never opens an inspector.
  if (prev) { clearTimeout(mapTapTimer); const c=game.rend.cellAt(prev.x,prev.y);if(!game.ui.isLiving?.()||!game.ui.livingMapTap(c))game.ui.tapMap(c,prev.x,prev.y); }
  const tap = { t: now, x: e.clientX, y: e.clientY }; lastMapTap = tap;
  mapTapTimer = setTimeout(() => {
    mapTapTimer = null;
    if (lastMapTap === tap && normalMap()) {const c=game.rend.cellAt(tap.x,tap.y);if(!game.ui.isLiving?.()||!game.ui.livingMapTap(c))game.ui.tapMap(c,tap.x,tap.y);}
    lastMapTap = null;
  }, DOUBLE_TAP_MS);
};
// A UI interaction breaks the map gesture sequence; the listener never intercepts controls.
document.addEventListener('pointerdown', e => { if (e.target !== canvas) cancelMapTap(); }, { capture: true, passive: true });
const cancelBuildHold = () => { if (buildHold) clearTimeout(buildHold); buildHold = null; };
canvas.addEventListener('pointerdown', (e) => {
  game.audio.unlock(); canvas.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
  game.ui.pointerBusy = true;
  if (ptrs.size >= 2) { if(game.ui.isLiving?.()&&game.ui.buildPlacing)game.ui.cancelPlacement(); cancelMapTap(); cancelBuildHold(); const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; drag = null; return; }
  const panBtn = e.button === 1 || e.button === 2 || e.shiftKey;
  const building = !!game.ui.tool && !panBtn;
  if (panBtn || !mapOpen()) cancelMapTap();
  const holdBuild = building && (e.pointerType === 'touch' || e.pointerType === 'pen');
  drag = { mode: holdBuild ? 'buildPending' : building ? 'build' : 'pan', moved: false, x: e.clientX, y: e.clientY, pointerId: e.pointerId, navigation: !panBtn && !building && (e.button == null || e.button === 0), downStamp: stamp(e), holdArmed: false };
  if (building && !holdBuild) game.ui.placeStart(game.rend.cellAt(e.clientX, e.clientY));
  if (holdBuild) {
    cancelBuildHold();
    buildHold = setTimeout(() => {
      buildHold = null;
      const p = ptrs.get(e.pointerId);
      if (!p || !drag || drag.pointerId !== e.pointerId || drag.mode !== 'buildPending') return;
      drag.mode = 'build';
      drag.holdArmed = true;
      cancelMapTap();
      game.ui.placeStart(game.rend.cellAt(p.x0, p.y0));
      game.ui.placeMove(game.rend.cellAt(p.x, p.y));
    }, BUILD_HOLD_MS);
  }
});
canvas.addEventListener('pointermove', (e) => {
  const p = ptrs.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (pinch && ptrs.size >= 2) {
    const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    if (pinch.d > 0) game.rend.zoomBy(d / pinch.d); game.rend.pan(cx - pinch.cx, cy - pinch.cy); pinch = { d, cx, cy }; return;
  }
  if (!drag) return;
  const dist = Math.hypot(e.clientX - p.x0, e.clientY - p.y0);
  if (dist > 7) { drag.moved = true; cancelMapTap(); }
  // A queued move can arrive after the hold timer despite an early swipe.
  // Use the contact timestamp before letting it update the placement preview.
  if (drag.holdArmed && drag.moved && stamp(e) - drag.downStamp < BUILD_HOLD_MS) {
    game.ui.cancelPlacement();
    drag.holdArmed = false;
    drag.mode = 'buildPending';
  }
  if (drag.mode === 'buildPending') {
    if (drag.moved) { cancelBuildHold(); drag.mode = 'pan'; game.rend.pan(p.x - p.x0, p.y - p.y0); }
    return;
  }
  if (drag.mode === 'pan') { if (drag.moved) game.rend.pan(dx, dy); }
  else game.ui.placeMove(game.rend.cellAt(e.clientX, e.clientY));
});
function up(e) {
  if (!ptrs.has(e.pointerId)) return; // implicit capture release after a completed tap is harmless
  const cancelled = e.type === 'pointercancel' || e.type === 'lostpointercapture';
  if (cancelled) cancelMapTap();
  ptrs.delete(e.pointerId);
  if (pinch) { if (ptrs.size < 2) pinch = null; cancelBuildHold(); drag = null; return; }
  // A hitch can fire the hold timer before a short tap's pointerup is handled. Judge the
  // finger's real contact time, and put a tap back so double-tap can still zoom.
  if (drag && drag.pointerId === e.pointerId && drag.holdArmed && drag.mode === 'build' && e.type === 'pointerup') {
    if (stamp(e) - drag.downStamp < BUILD_HOLD_MS) {
      game.ui.cancelPlacement();
      drag.mode = 'buildPending';
      drag.moved = false;
      drag.holdArmed = false;
    }
  }
  if (ptrs.size === 0) { game.ui.pointerBusy = false; if (cancelled) game.ui.cancelPlacement(); else game.ui.finishPlacement(); }
  // A completed touch/pen hold that left a review open arms the one-click release guard.
  if (!cancelled && e.type === 'pointerup' && (e.pointerType === 'touch' || e.pointerType === 'pen') && drag && drag.pointerId === e.pointerId && drag.holdArmed && drag.mode === 'build' && game.ui.tool && game.ui.plan && !game.ui.buildPlacing) game.releaseGuard?.arm(e.clientX, e.clientY, e.pointerId, e.pointerType);
  if (drag && drag.pointerId === e.pointerId && drag.mode === 'buildPending') cancelBuildHold();
  if (drag && drag.pointerId === e.pointerId && !drag.moved && e.type === 'pointerup' && ((drag.mode === 'pan' && drag.navigation) || drag.mode === 'buildPending')) mapTap(e);
  drag = null;
}
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('lostpointercapture', up);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
// Swallow only the browser's click from the hold release that opened a review (see releaseguard.js).
game.releaseGuard = createReleaseGuard({ now: () => performance.now(), isReviewTarget: (t) => !!(t && t.closest && t.closest('#abar .unit-review')), isReviewOpen: () => !!document.querySelector('#abar .unit-review') });
// Closing the review (Confirm, Stop building, cancel, tool change) disarms explicitly.
{ const abar = document.getElementById('abar'); if (abar) new MutationObserver(() => { if (!abar.querySelector('.unit-review')) game.releaseGuard.clear(); }).observe(abar, { childList: true, subtree: true }); }
for (const ev of ['pointerdown', 'keydown', 'pointercancel']) window.addEventListener(ev, () => game.releaseGuard.clear(), { capture: true, passive: true });
window.addEventListener('blur', (e) => { if (e.target === window) game.releaseGuard.clear(); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => game.releaseGuard.clear());
window.addEventListener('click', (e) => { if (game.releaseGuard.click(e)) { e.preventDefault(); e.stopPropagation(); } }, { capture: true, passive: false });
// Leave native page magnification available over management controls.
// Only the world canvas owns camera pinches and double taps.
for (const ev of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) {
  canvas.addEventListener(ev, e => e.preventDefault(), { passive: false });
}
// iOS only unlocks WebAudio from touchend/click, and suspends ("interrupted") it when the app is backgrounded
for (const ev of ['touchend', 'click', 'keydown']) document.addEventListener(ev, () => game.audio.unlock(), { capture: true, passive: true });
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* Safari 17+ only */ }
window.addEventListener('blur', () => { game.ui.rhythm?.stop(); game.ui.reserveWait?.interrupt('App lost focus.'); game.audio.setBackground(true); });
window.addEventListener('focus', () => { if (!document.hidden) game.audio.setBackground(false); });
document.addEventListener('visibilitychange', () => {
  cancelMapTap(); cancelBuildHold(); ptrs.clear(); drag = null; pinch = null; game.ui.pointerBusy = false;
  if (document.hidden) { clockSpeed = 0; game.ui.rhythm?.stop(); game.ui.reserveWait?.interrupt('App backgrounded.'); game.wasSpeed = game.sim.s.speed; game.sim.s.speed = 0; game.audio.setBackground(true); game.autosave(true); }
  else { game.audio.setBackground(false); if (game.wasSpeed != null && game.sim.s.speed === 0 && game.designer?.mode !== 'build') game.sim.s.speed = game.wasSpeed; game.wasSpeed = null; last = performance.now(); game.lastDraw = last; diagnostics.reset(); diagnosticMode = null; if (game.ui) game.ui.update && game.ui.update(true); }
});
// iOS can drop the WebGL context under memory pressure; rebuild the scene when it comes back
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); });
canvas.addEventListener('webglcontextrestored', () => { const r = game.rend; r.lastStruct = -1; r.lastGroundT = -1e9; r.scene.traverse((o) => { const m = o.material; if (m) for (const mm of [].concat(m)) if (mm.map) mm.map.needsUpdate = true; }); });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); game.rend.zoomBy(e.deltaY < 0 ? 1.1 : 0.9); }, { passive: false });
window.addEventListener('keydown', (e) => {
  if (e.target.closest?.('#rhythm') && e.key === ' ' && !game.ui.rhythm?.run) return;
  if (e.key === 'Escape' && (game.ui.rhythm?.menu || game.ui.rhythm?.run)) return game.ui.rhythm.stop('Stopped');
  if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
  const ui = game.ui;
  const runSpeed = (v) => ui.requestSpeed(v); // keyboard obeys exactly the same rules as the buttons
  if (e.key === 'Escape' && !ui.title && ui.verticalPreviewing) { ui.onClick({ target: { closest: () => ({ dataset: { a: 'verticalCancel' } }) } }); return; }
  if (e.key === 'Escape' && !ui.title && ui.modalOpen()) { ui.closeModal(); return; }
  if (e.key === ' ') { e.preventDefault(); ui.spaceKey(); }
  else if (e.key === '1' || e.key === '2' || e.key === '3') runSpeed([1, 2, 4][+e.key - 1]);
  else if (e.key === 'q' || e.key === 'Q') game.rend.rotate(-1);
  else if (e.key === 'e' || e.key === 'E') game.rend.rotate(1);
  else if ((e.key === 'p' || e.key === 'P') && !ui.title) { const sc = game.showcase; if (sc.photo) sc.exitPhoto(); else sc.enterPhoto(); }
  else if (e.key === 'Escape' && game.showcase && game.showcase.photo) game.showcase.exitPhoto();
  else if (e.key === 'Escape' && game.showcase && (game.showcase.mode === 'tour' || game.showcase.mode === 'follow')) { game.showcase.stopTour(); game.showcase.stopFollow(); }
  else if (e.key === 'Escape') { if (ui.tool) ui.pickTool(null); else ui.select(null); }
  else if (e.key === 'Enter' && ui.plan) ui.confirmPlan();
  else if (e.key === 'f' || e.key === 'F') { game.showFps = !game.showFps; game.ui.showMenu(); }
  else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) { const k = 40; game.rend.pan(e.key === 'ArrowLeft' ? k : e.key === 'ArrowRight' ? -k : 0, e.key === 'ArrowUp' ? k : e.key === 'ArrowDown' ? -k : 0); }
});

// ---------------------------------------------------------------- test hooks
window.render_game_to_text = () => {
  const t = JSON.parse(game.sim.toText());
  t.view = game.rend.view; t.tab = game.ui.tab; t.tool = game.ui.tool; t.zoom = game.rend.zoom; t.plan = game.ui.plan ? { status: game.ui.plan.status, reasons: game.ui.plan.reasons, missing: game.ui.plan.missing, cost: game.ui.plan.cost } : null;
  t.selected = game.ui.sel; t.title = game.ui.title;
  return JSON.stringify(t);
};
window.advanceTime = (ms) => {
  const s = game.sim.s; const n = Math.round((ms / 1000) * TICKS_PER_SEC_1X * Math.max(1, s.speed));
  stepTicks(n); game.rend.frame(ms / 1000); game.ui.update(ms / 1000);
};
} // successful renderer startup

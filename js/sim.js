import { houseBlocks } from './houserules.js';
import { lgDemand, lgClimate, lgStay, lgTolerance, lgCrewHours, lgDay, lgRentRaised, lgMovedOut, lgShift, act_longevity } from './longevity.js';
import { finishWelcome } from './welcome.js';
import { settleMove } from './moving.js';
import { onCall, finishCall, blocksReply } from './tenantcare.js';
import { recoverLeasing, startLeaseConsult, tourLeaseUnit, quoteLeaseUnit, finishLeaseConsult, leaveLeaseConsult } from './leasingconsult.js'; // MG-HUB-5R3 The Art of Leasing
import { marketReach, shopperReach } from './careerscale.js';
import { expandOffice } from './officeexpansion.js';
import { gateGeom, buildSecurity, driveStep, boundaryLane, planArea, planGate, updatePanels, vehicleStepAllowed, releaseClearedLaneLocks, releaseStalledLaneLocks, recovering, startRecovery, settleRecovery, opposingGateRoute, laneNear, accessNotices } from './security.js';
import { closeInvestmentDay, recordAcquiredFacility, recordFinishedImprovement, recordUnitRenovation, validPropertySales } from './propertysales.js';
import { DELEGATED_HOURS, POLICY_MINUTES, availableDelegate } from './delegation.js';
import { normalizePP, ensurePP, policyScope, bandsOn, activeStrategy, delegatedBand, strategyPlan, policyReviewTick, ppNote, STRATEGIES, STRATEGY_IDS, REVIEW_IDS, REVIEW_POLICIES, } from './pricingpolicy.js'; // PX-02D3
import { OFFICE_SERVE_MIN, toMin, fromMin, fmtHours } from './worktime.js';
import { spendCompanyGoalCredit } from './companygoals.js';
import { recordUnitBuild, dropUnitBuild, noteUnitRent, noteUnitsRemoved, noteBuildCredit } from './investmentresults.js';
import { recordDevelopment, noteDevCancelled, normalizeDevLog } from './reinvestment.js';
import { explainOfficeRefusal } from './openingguide.js';
import { accessState, classicOfficeAccess, classicOfficeParking, classicOfficeWalkingField, lostMapleAccess, publicDrive, recessed, staffLanding, publicOfficeAccess, publicOfficeBays } from './mapleaccess.js';
import { frontageOf, knownLayout } from './frontage.js';
import { applyRemovalState } from './removal.js';
import { SAVE_GENERATION } from './savegeneration.js';
import { addUpgrades, attachmentCoverage, upgradeStamp, upgradePower, retrofitPlan, mountedOn, mountFor } from './unitupgrades.js';
import { freshNumbering, normalizeNumbering, numberCapacity, reserveNumbers, nameUnit } from './unitnumbering.js';
import { normalizeRescueOperation, chooseRescuePricing, recordRescueLease } from './rescueoperations.js';
import { normalizeYardLoop, yardFocus, yardLease, updateYardLoop } from './yardloop.js';
import { normalizeProjects, projectOffers, matchesProject, startProject, reconcileProject, projectLease } from './propertyprojects.js';
import { ensureWorkReport, recordWork, recordWorkCategory, recordTaskMinutes, recordPayroll } from './workreport.js';
import { lessonAllowed, lessonById, syncTutBeat, beatOwnsRequest } from './tutorial.js';
import { normalizeComeback, checkComeback, recordComebackWork, mapComebackReplacements, isComeback } from './comeback.js';
import { monthReviewExtras, standingAnswer, decisionBefore, decisionAfter, act_decision as decisionAct } from './gp11mgmt.js';
import { upperAsk, upperFloorDiscount, UPPER_MODES } from './upperfloor.js';
import { isKit, kitCheck, kitMetric, kitChoose, kitProject } from './scenariokit.js';
import { ensureScenarioResult } from './scenarioresults.js';
import { calendar as seasonCalendar, regionOf, weatherDay, kindAt, wetChance, forecastDays, shelterMinute, sizeMix, climateShift, accessSeason, shopperReason, seasonStart, seedOf as weatherSeed } from './seasons.js'; // GP-07 // PX-02C2 immutable ending snapshot
import { climateInventory, climateCauseKey, climateSuggestion } from './climateavailability.js';
import {floorCount,ensureFloors,served,verticalPlan,beginVertical,tickVertical,cancelVertical,sweepElevator,verticalRefund,freightPath} from './vertical.js';
import { complaintContext, complaintKey, canonComplaintKey } from './complaints.js';
import { analyzePlaceableRemoval } from './placeableops.js';
import { lineRow, fenceRow, publicRows, linePolyline, lineState, splitAt, hasPublicLot, apronCells, secureSide, sideFor, classicVehicleEdge, classicPedEdge, gateColumns, isPublicOffice, yardLanding, storageOnPublicSide, officeDoorEnclosed, cancelLineOutcome, cancelLineNotice } from './securityline.js';
import { normalizeGateAccess, registerGateAccess, unregisterGateAccess, primaryGateId, gateQueue, gateServing, enqueueGate, shiftGate, setGateServing, removeGateAgent, gateConnection, gateStatus } from './gateaccess.js';
// AUTHORITATIVE SIMULATION (GDD §51). No DOM, no rendering, no audio.
// Presentation reads `sim.s` (state) + `sim.D` (derived caches) and consumes `sim.events`.
// All mutations go through sim.dispatch(action). Deterministic given seed + action script.
import {
  MIN_PER_DAY, ROUTINE_VISIT_CHANCE, BILLING_CYCLE_DAYS, OFFICE_HOURS, ACCESS_HOURS, G, VEH_GROUND, PED_GROUND,
  SIZES, TOOLS, MARKETS, CART_COST, CLIMATE_COST_MULT, ROLES, OPEX, WORK, NAMES_FIRST, NAMES_LAST, POWER,
} from './data.js';

import { financeState, FINANCIAL_MINUTE, cents, committed, position, reserve, outlook, recordCash, cashWindow, firstFinancialDay, financialTime, termInstallment, termBalanceFloor } from './finance.js';
import { operations, diagnostics, staffingEvidence, investment, growthReadiness, planDailyCost } from './economics.js';
import { rollingShopperPeriod, lossesInPeriod } from './reporting.js';
import {room,returnVisit,visitMean,enroll,experience,outcome,dress,noteArrival} from './connection.js';
import { ensureCustomerAccounts, customerHistory, returningAccount } from './customeraccounts.js';
import { normalizeSupplies, sellAtCounter } from './supplies.js';
import { normalizeShop, retailTick, retailTaskCell, finishRetailTask, recordRetailWork, shopAction, RETAIL_TASKS, RETAIL, retailRand, retailRoleCan } from './retail.js';
import { isRetailKind, officeBound, retailTenantEvent, shopTripStart, parkingFull, planShopper, planSigner, commitCheckout, shopperLeaveWithNothing, shopperGaveUp, VISITS } from './retailvisits.js';
import { scenarioRules, demandFactor, turnoverWork, hourlyTick, closeDay, scenarioMetric, extraFail, holdStep, cashText } from './scenariorules.js';
import { recoverMoveOut, noteMoveOutJob, moveOutClaimed, startMoveOut, leaveMoveOut, finishMoveOut, handoffMoveOut } from './moveout.js';
import { recoverHub, hubClaimed, hubClaimMsg, startCartJob, leaveCartJob, finishCartJob, startLockJob, leaveLockJob, finishLockJob, startRetailJob, leaveRetailJob, finishRetailJob } from './hub.js';
import { recoverYard, startYard, finishYard, settleYardStop, queueCurb } from './yardwork.js'; // The Art of Play: MG-18/19/20/21/25
import { recoverPlan, planAct, planTick, planWorked, planCleared } from './ownerplan.js'; // The Art of Play: the Owner's plan
import { drawLot, settleLot, closeAuction, hostAuction, openLot, askLot, hammerLot } from './auctionhost.js'; // The Art of Play: MG-11/12
import { lostKeyAt, lockedOut, lostKeyTick, lostKeyDay, finishLockout, bookLostKey, declineLostKey, lostKeyRoleCan } from './lostkey.js'; // MG-HUB-3 Lost-Key Service
import { MAINT, doorAt, jammedUnit, doorTick, doorDay, finishDoor, powerOnly, powerText, startMaintJob, leaveMaintJob, finishMaintJob } from './maint.js'; // MG-HUB-4 Maintenance Service (MG-07/08/09)
import { ADMIN_MINUTES, CONVO_WORK_OPS, adminRecord, adminSeq, asActor, applyAdminCharges, adminNewDay, pendingAdmin, closePendingAdmin } from './adminwork.js';
import { walkTick, WALK_FREQ, WALKERS } from './walks.js';
import { managerRound, noteServiceIssue, serviceRequestTick, answerServiceRequest, bookService, leavingReason, noteLeaving, LEAVING_TEXT } from './dailyops.js'; // GP-08

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const sMode = (sim, dir, gate = null) => sim.s.secure ? { dir, gate } : gate;
// OPS-01: a vehicle refused every step for this many minutes is stalled; departures stop waiting for it.
const STALL_MIN = 30;
export const LIFT_WAIT = { days: 3 }; // GV-02: passenger elevator waits are averaged over this many recent riding days (see elevWaitStatus)
// The mark is transient (not enumerable, so never saved): ordinary saves stay byte-identical, and after a load a
// vehicle that is still blocked starts its count again.
const markStall = (v, t) => Object.defineProperty(v, 'stall', { value: t, writable: true, configurable: true, enumerable: false });
// The grid cell a vehicle stands on.
const vehicleCell = (sim, v) => sim.idx(Math.floor(v.x), Math.floor(v.y));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const productKey = (size, env) => `${size}|${env}`;
export const fmtTime = (t) => {
  const m = t % MIN_PER_DAY, h = Math.floor(m / 60), mm = m % 60;
  const ap = h >= 12 ? 'PM' : 'AM'; const hh = ((h + 11) % 12) + 1;
  return `${hh}:${String(mm).padStart(2, '0')} ${ap}`;
};
export const dayOf = (t) => Math.floor(t / MIN_PER_DAY) + 1;

// ---------------------------------------------------------------- state factory
export function newState({ mode = 'tutorial', creative = false, seed = 1234, market = 'maple', W = 44, H = 34, unified = false, parcelWidth, parcelDepth } = {}) {
  if (parcelWidth != null || parcelDepth != null) {
    if (![parcelWidth, parcelDepth].every(n => Number.isInteger(n) && n >= 8 && n <= 80))
      throw new RangeError('Buildable parcel dimensions must be whole numbers from 8 through 80.');
    W = parcelWidth + 4;
    H = parcelDepth + 6;
  }
  const WH = W * H;
  const s = {
    v: 1, saveGeneration: SAVE_GENERATION, mode, creative, seed, rngS: seed >>> 0, W, H,
    parcel: { x0: 2, y0: 2, x1: W - 3, y1: H - 5 },
    t: 7 * 60, speed: 0,
    cash: mode === 'tutorial' ? 26000 : 60000,
    ground: new Array(WH).fill(G.GRASS),
    hall: [new Array(WH).fill(0), new Array(WH).fill(0)], // 0 none, 1 built, 2 under construction
    dirt: [new Array(WH).fill(0), new Array(WH).fill(0)],
    objects: {}, orders: [], leases: {}, tenants: {}, customerAccounts: {}, cr01: { lastOfferDay: -100000, pending: null }, carts: [], vehicles: [], agents: [], staff: [], tasks: [],
    visits: [], gateAccess: { v: 1, gateIds: [], connections: {}, queues: {}, serving: {}, migration: { legacy: false, issues: [] } }, officeQ: [],
    market: { id: market, ask: {} },
    ledger: [], days: [], today: null, finance: financeState(),
    exp: { access: 0.85, convenience: 0.8, cleanliness: 0.85, security: 0.7, climate: 0.9, service: 0.85, value: 0.8, comfort: 0.8 },
    powerBase: POWER.base[market] ?? 30, loan: { bal: 0, warnT: -1e9 }, debt: [], auction: null, mgrLog: [],
    thoughts: [], convos: [], lost: {}, lostToday: {}, mkt: { comp: [], nextComp: null, reviews: [], lostLog: [], reports: [], ad: null, adHistory: [] },
    milestones: {}, tut: { on: mode === 'tutorial', beat: 0, flags: {}, done: false },
    open: mode === 'tutorial', policies: { preventive: false, porterCarts: true, ownerChores: true, lateFee: 20, autoNotice: false, resolution: 'auction', retention: true, overlock: true, supplies: true },
    supplies: { v: 1, n: 0, sold: 0, revenue: 0, cost: 0, log: [] },
    weather: 'fair', nextId: 1, structV: 1, unitNumbering: freshNumbering(), unitRoles: {},
    lastCommit: null,
  };
  if (unified) {
    s.secure = Array(WH).fill(0);
    s.gateAccess = { v: 2, gateIds: [], queues: {}, serving: {} };
  }
  const M = MARKETS[market];
  for (const sz of Object.keys(M.rent)) {
    s.market.ask[productKey(sz, 'std')] = M.rent[sz];
    s.market.ask[productKey(sz, 'climate')] = Math.round(M.rent[sz] * M.climatePremium / 5) * 5;
  }
  // street + sidewalks outside the front fence
  const { y1 } = s.parcel;
  for (let x = 0; x < W; x++) {
    s.ground[(y1 + 1) * W + x] = G.SIDEWALK;
    s.ground[(y1 + 2) * W + x] = G.STREET;
    s.ground[(y1 + 3) * W + x] = G.STREET;
    if (y1 + 4 < H) s.ground[(y1 + 4) * W + x] = G.SIDEWALK;
  }
  s.today = blankDay(1);
  return s;
}
const COMP_NAMES = ['StorQuik Self Storage', 'Carlsbad Box & Lock', 'SecureSpace on 5th', 'Coastline Storage Co.', 'Depot Self Storage'];
const M_open_comps = (sim) => sim.openComps().length > 0;
function blankDay(day) { return { day, rent: 0, anc: 0, other: 0, opex: 0, payroll: 0, service: 0, marketing: 0, capex: 0, debt: 0, interest: 0, fin: 0, leases: 0, moveouts: 0, prospects: 0, lost: 0 }; }

// ---------------------------------------------------------------- Sim
function hasExteriorFootprint(o) {
  return o.type === 'shell' || o.type === 'office' || o.type === 'hvac' ||
    o.type === 'power' || o.type === 'water' || (o.type === 'unit' && o.access === 'drive');
}

export class Sim {
  static saveGeneration = SAVE_GENERATION;
  constructor(state) {
    this.s = state; this.events = []; this.D = null; this.dirty = true;
    if (!knownLayout(state.layout)) throw new Error('Unknown property layout: ' + String(state.layout));
    this._fl = state.layout; this._fK = frontageOf(state.layout);
    ensureCustomerAccounts(state);
    // forward-compatible defaults for older saves
    state.policies ||= {}; if (state.policies.ownerChores === undefined) state.policies.ownerChores = true;
    state.loan ||= { bal: 0, warnT: -1e9 };
    if (state.powerBase == null) state.powerBase = POWER.base[state.market && state.market.id] ?? 30;
    if (state.exp && state.exp.comfort == null) state.exp.comfort = 0.8;
    state.mgrLog ||= []; state.debt ||= []; if (state.auction === undefined) state.auction = null;
    const P = state.policies; if (P.lateFee == null) P.lateFee = 20; if (P.autoNotice == null) P.autoNotice = false; if (!P.resolution) P.resolution = 'auction'; if (P.retention == null) P.retention = true; if (P.overlock == null) P.overlock = true;
    for (const L of Object.values(state.leases || {})) { if (L.fees == null) L.fees = 0; }
    if (state.pp !== undefined) normalizePP(state); // PX-02D3: only games that opted in carry s.pp
    if (state.devLog !== undefined) normalizeDevLog(state); // PX-02D4: only games with a recorded renovation or retrofit
    normalizeSupplies(state); // older saves: sales on from the next counter lease; nothing retroactive
    if (state.shop !== undefined) normalizeShop(state); // Office Retail A1: only games that set up the shop carry s.shop
    // saves from before Round 11 (no market state) used the 12-part tutorial; move them to the matching part of the 8-part one
    if (!state.mkt && state.tut && state.tut.on && !state.tut.done && state.tut.beat > 4) {
      state.tut.beat = [0, 1, 2, 3, 4, 5, 5, 6, 7, 7, 7, 7][Math.min(11, state.tut.beat)] ?? 7; state.tut.entered = false; state.tut.migrated = 11;
    }
    syncTutBeat(state.tut); // after the 12-part remap: an active tutorial is identified by beat id
    if (Array.isArray(state.tasks) && Array.isArray(state.dirt)) state.tasks = state.tasks.filter((t) => t.f == null || (Number.isInteger(t.f) && t.f >= 0 && t.f < state.dirt.length)); // heal saves hit by the old ownerClean bug
    state.mkt ||= { comp: [], nextComp: null, reviews: [], lostLog: [], reports: [] }; state.mkt.adHistory ||= []; if (state.mkt.ad === undefined) state.mkt.ad = null; if (state.coTier == null) state.coTier = 1;
    // Legacy expenses and billing already ran at midnight. Do not run that day again.
    if (!state.finance) {
      state.finance = financeState(dayOf(state.t));
      // Information-only rows never count as cash movement, nor toward the old 250-row cap or the first cash row.
      const cashRows = state.ledger.filter((row) => !row.info);
      const truncated = cashRows.length >= 250;
      state.finance.cashCompleteFrom = truncated && cashRows.length ? dayOf(cashRows[0].t) + 1 : 1;
      for (const row of cashRows) {
        const d = dayOf(row.t); let bucket = state.finance.cashDays.find((x) => x.day === d);
        if (!bucket) { bucket = { day: d, incoming: 0, outgoing: 0, categories: {}, complete: d >= state.finance.cashCompleteFrom }; state.finance.cashDays.push(bucket); }
        if (row.amt >= 0) bucket.incoming = cents(bucket.incoming + row.amt); else bucket.outgoing = cents(bucket.outgoing - row.amt);
        bucket.categories[row.cat] = cents((bucket.categories[row.cat] || 0) + row.amt);
      }
    }
    normalizeNumbering(state);
    ensureFloors(state,floorCount(state));
    normalizeComeback(state);
    ensureWorkReport(state);
    normalizeProjects(state);
    normalizeRescueOperation(state);
    normalizeYardLoop(state);
    normalizeGateAccess(state);
    if (state.lessonOffer === 'financing') state.lessonOffer = null;
    this.rebuild();
    recoverMoveOut(this);
    recoverHub(this);
    recoverYard(this);
    recoverPlan(this);
    recoverLeasing(this); // MG-HUB-5R3: a consultation never survives a reload
  }
  // deterministic rng (mulberry32) stored in state
  rnd() {
    let t = (this.s.rngS = (this.s.rngS + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  pick(arr) { return arr[Math.floor(this.rnd() * arr.length)]; }
  id() { return this.s.nextId++; }
  emit(type, data = {}) { this.events.push({ type, t: this.s.t, ...data }); }
  get day() { return dayOf(this.s.t); }
  get mod() { return this.s.t % MIN_PER_DAY; }
  get hour() { return this.mod / 60; }
  idx(x, y) { return y * this.s.W + x; }
  inb(x, y) { return x >= 0 && y >= 0 && x < this.s.W && y < this.s.H; }
  inParcel(x, y) { const p = this.s.parcel; return x >= p.x0 && x <= p.x1 && y >= p.y0 && y <= p.y1; }
  objs(type) { return (this.D && this.D.byType[type]) || []; }
  obj(id) { return this.s.objects[id]; }
  // Public-office frontage descriptor for this property, or null for a classic layout.
  frontage() { const l = this.s.layout; if (l !== this._fl) { this._fK = frontageOf(l); this._fl = l; } return this._fK; }
  static knownLayout(layout) { return knownLayout(layout); }
  // SL-1 boundary reads (js/securityline.js owns the geometry).
  lineState() { return lineState(this); }
  securityLine() { return this.frontage() ? null : lineRow(this.s); }
  // Drawing reads (render.js): line polyline [[x0,z],[x1,z]] and public-lot rows {y0,y1} for the current or a proposed line row.
  lineGeometry(L = lineRow(this.s)) { return this.frontage() ? null : linePolyline(this.s, L); }
  publicLotRows(L = lineRow(this.s)) { return this.frontage() ? null : publicRows(this.s, L); }
  hasPublicLot() { return hasPublicLot(this); }
  apronCells() { return apronCells(this); }
  secureSide(x, y) { return secureSide(this, x, y); }
  yardLanding(office) { return yardLanding(this, office); }
  // Classic office whose door landing is in the public lot (customers never enter the yard).
  publicOffice() { if (this.s.secure) return this.objs('office').find(o => o.cstate === 'operating' && o.door && !this.s.secure[this.idx(o.door.x,o.door.y)]) || null; if (this.frontage()) return null; const o = this.objs('office')[0]; return o && o.cstate === 'operating' && o.generalPlacement && isPublicOffice(this, o) ? o : null; }
  // Opening issues for a classic general-placement office (SL-1 §5 items 3 and 4).
  classicOfficeIssues(office, solids) {
    const side = isPublicOffice(this, office) ? 'public' : secureSide(this, office.door.x, office.door.y);
    if (side === 'public') return publicOfficeAccess(this, office, solids);
    if (side == null) return [];
    const issue = classicOfficeAccess(this, office, solids); // OFF-11 legacy yard office (D2), unchanged
    return issue ? [issue] : [];
  }
  placeableRemoval(targetId) { return analyzePlaceableRemoval(this, targetId); }
  gateQueue(id = primaryGateId(this.s)) { return gateQueue(this.s, id); }
  gateServing(id = primaryGateId(this.s)) { return gateServing(this.s, id); }
  gateConnection(id = primaryGateId(this.s)) { return gateConnection(this.s, id); }
  gateStatus(id = primaryGateId(this.s)) { return gateStatus(this.s, id); }
  connectedGate(g,c) {
    return recessed(this.s,g) ? c?.kind==='maple-yard' : c?.kind==='front-street' && c.boundary==='front';
  }
  gateApproach(g) { if (this.s.secure) return this.D.security.gateLanes.get(g.id).find(l => l.direction !== 'out')?.middle.outside; return this.idx(g.x, recessed(this.s,g) ? g.y+1 : (this.frontage() ? this.s.parcel.y1 : fenceRow(this.s))+1); }
  routeGateIds() {
    const s = this.s, ids = s.gateAccess?.gateIds || [];
    if (s.secure) {
      const connected = [...new Set(this.D.security.lanes.filter(l => l.direction !== 'out' && !l.gate.obstructed &&
        this.D.publicDrive.has(l.middle.outside)).map(l => l.gate.id))];
      const healthy = connected.filter(id => this.works(this.obj(id)));
      return healthy.length ? healthy : connected;
    }
    const connected = ids.filter((id) => {
      const g = s.objects[id], c = gateConnection(s, id);
      return !!g && g.type === 'gate' && g.cstate === 'operating' && this.connectedGate(g,c);
    });
    const healthy = connected.filter((id) => gateStatus(s, id) === 'operating');
    if (healthy.length) return healthy;
    // Preserve established single-gate failure/buzz behavior until Stage 3B owns rerouting.
    return connected.length === 1 ? connected : [];
  }
  vehicleReachForGate(id) {
    this.ensure(); const D = this.D, k = String(id);
    D.gateReach ||= {}; if (D.gateReach[k]) return D.gateReach[k];
    const seen = new Uint8Array(this.s.W * this.s.H), p = this.s.parcel, q = [];
    for (let x = 0; x < this.s.W; x++) { const i = this.idx(x, p.y1 + 2); seen[i] = 1; q.push(i); }
    while (q.length) { const i = q.pop(); for (const j of this.vehNbr(i, sMode(this, 'in', id))) if (!seen[j]) { seen[j] = 1; q.push(j); } }
    return (D.gateReach[k] = seen);
  }
  gateCanServeVisit(id, visit) {
    if (!visit) return true;
    const s = this.s, reach = this.vehicleReachForGate(id), u = visit.unit && s.objects[visit.unit];
    if (u) {
      if (u.access === 'drive') return this.unitFront(u).some((c) => reach[this.idx(c.x, c.y)]);
      const fc = this.unitFront(u).find((c) => s.hall[u.f || 0][this.idx(c.x, c.y)] === 1);
      if (!fc) return false;
      const d = this.distField([this.node(u.f || 0, fc.x, fc.y)], (n) => this.pedNbr(n));
      for (let i = 0; i < s.ground.length; i++) if (reach[i] && d.has(i) && (s.ground[i] === G.LOADING || s.ground[i] === G.PARKING || s.ground[i] === G.ASPHALT)) return true;
      return false;
    }
    if (visit.kind === 'prospect') {
      if (this.frontage()) return !!accessState(this).parking;
      if (this.publicOffice()) return true; // SL-1 C1: prospects use the public lot, not a gate
      const office = this.objs('office')[0]; if (!office) return false;
      if (office.generalPlacement) return classicOfficeParking(this, reach, classicOfficeWalkingField(this, office)).length > 0;
      const d = this.distField([this.idx(office.door.x, office.door.y)], (n) => this.pedNbr(n));
      for (let i = 0; i < s.ground.length; i++) if (reach[i] && d.has(i) && (s.ground[i] === G.PARKING || s.ground[i] === G.ASPHALT)) return true;
      return false;
    }
    return true;
  }
  selectGateForTrip(start, visit = null) {
    const ids = this.routeGateIds(), rows = [];
    for (const id of ids) {
      const g = this.s.objects[id], approach = this.gateApproach(g);
      const inside = this.s.secure ? this.D.security.gateLanes.get(id).find(l => l.direction !== 'out').middle.inside : this.idx(g.x, g.y);
      const path = this.bfs([start], (n) => n === approach, (n) => this.vehNbr(n, sMode(this, 'in', id)));
      if (!path || !this.vehicleReachForGate(id)[inside] || ((this.s.secure || ids.length > 1) && !this.gateCanServeVisit(id, visit))) continue;
      rows.push({ id, n: path.length });
    }
    rows.sort((a, b) => (a.n - b.n) || (a.id - b.id));
    return rows[0]?.id ?? null;
  }
  queuedGateAlternate(ag, veh) {
    const s = this.s, start = this.idx(Math.floor(veh.x), Math.floor(veh.y)), rows = [];
    const visit = { kind: ag.vt, tenant: ag.tenant, unit: ag.unit, size: ag.size, climate: ag.climate, keen: ag.keen, ad: ag.ad };
    for (const id of s.gateAccess?.gateIds || []) {
      if (id === ag.gateId || gateStatus(s, id) !== 'operating') continue;
      const g = s.objects[id], c = gateConnection(s, id);
      if (!g || g.type !== 'gate' || g.cstate !== 'operating' || !this.connectedGate(g,c)) continue;
      const approach = this.gateApproach(g), inside = this.idx(g.x, g.y);
      const path = this.bfs([start], (n) => n === approach, (n) => this.vehNbr(n, id));
      if (!path || !this.vehicleReachForGate(id)[inside] || !this.gateCanServeVisit(id, visit)) continue;
      rows.push({ id, path, n: path.length });
    }
    rows.sort((a, b) => (a.n - b.n) || (a.id - b.id));
    return rows[0] || null;
  }
  reassignFailedQueuedGate(ag, veh, gate) {
    const s = this.s;
    if (ag.st !== 'gateq' || ag.gateRerouted || gateStatus(s, gate.id) !== 'failed' || gateServing(s, gate.id) === ag.id) return false;
    if (!gateQueue(s, gate.id).includes(ag.id)) return false;
    const alt = this.queuedGateAlternate(ag, veh); if (!alt) return false;
    removeGateAgent(s, gate.id, ag.id);
    ag.gateId = alt.id; ag.gateRerouted = true; ag.gateT = 0; ag.gateFail = false; ag.gateCalled = false; ag.buzzed = false;
    enqueueGate(s, alt.id, ag.id);
    this.setVehPath(veh, alt.path); veh.moving = true; ag.st = 'gateroute';
    return true;
  }
  isDaylight() { const h = this.hour; return h >= 6.5 && h < 19; }

  static validPropertySales(...args) { return validPropertySales(...args); }
  recordPropertyAcquisition(...args) { recordAcquiredFacility(this, ...args); }
  money(amt, cat, note) {
    const s = this.s; s.cash += amt;
    s.ledger.push({ t: s.t, amt: Math.round(amt * 100) / 100, cat, note });
    recordCash(this, amt, cat);
    if (s.ledger.length > 2000) s.ledger.splice(0, s.ledger.length - 2000);
    const d = s.today;
    if (cat === 'rent') d.rent += amt; else if (cat === 'opex') d.opex -= amt; else if (cat === 'payroll') d.payroll -= amt;
    else if (cat === 'capex') d.capex -= amt; else if (cat === 'anc') d.anc = (d.anc || 0) + amt; else if (cat === 'service') d.service = (d.service || 0) - amt; else if (cat === 'marketing') d.marketing = (d.marketing || 0) - amt;
    else if (cat === 'debt') d.debt = (d.debt || 0) - amt; else if (cat === 'interest') d.interest = (d.interest || 0) - amt; else if (cat === 'loan') d.fin = (d.fin || 0) + amt;
    else if (cat === 'inject' || cat === 'subsidy') d.inject = (d.inject || 0) + amt; // sandbox money: never income
    else if (cat === 'retail') d.retail = (d.retail || 0) + amt; else if (cat === 'retailExp') d.retailExp = (d.retailExp || 0) - amt; else if (cat === 'inventory') d.inv = (d.inv || 0) - amt; // Office Retail §12: inventory purchases are excluded from the operating result, like capex
    else if (!cat.startsWith('settle_')) d.other += amt;
    if (amt > 0 && cat === 'rent') this.emit('rent', { amt });
    // Free Build: spending is recorded normally; when it would take cash below zero, sandbox funds cover the gap
    if (amt < 0 && s.sb && s.sb.unlimited && s.cash < 0) { const top = Math.ceil(-s.cash); s.sb.subsidy = (s.sb.subsidy || 0) + top; this.money(top, 'subsidy', 'Free Build funds'); }
  }
  // ---- sandbox configuration (sandbox only; other modes read the defaults)
  unlimited() { const s = this.s; return !!(s.creative || (s.sb && s.sb.unlimited)); }
  instantOn() { const s = this.s; return !!(s.creative || (s.sb && s.sb.instant)); }
  sbLog(msg, modifies) { const B = this.s.sb; if (!B) return; (B.log ||= []).push({ day: this.day, msg }); if (B.log.length > 40) B.log.shift(); if (modifies) B.modified = true; }
  // trailing operating result: rent and fees in, operating costs, payroll, services and interest out.
  // Construction, loans, transfers and sandbox funds are excluded.
  opResult(n = 30) { const ds = this.s.days.slice(-n); return { n: ds.length, amt: Math.round(ds.reduce((a, d) => a + (d.rent || 0) + (d.anc || 0) - (d.opex || 0) - (d.payroll || 0) - (d.service || 0) - (d.marketing || 0) - (d.interest || 0) + (d.retail || 0) - (d.cogs || 0) - (d.retailExp || 0), 0)) }; }
  sbGoalProgress() {
    const s = this.s, B = s.sb, g = B && B.goal; if (!g) return null;
    const units = this.objs('unit'), op = units.filter((u) => u.cstate === 'operating');
    if (g.k === 'occ') { const occ = op.length ? op.filter((u) => u.lease).length / op.length : 0; return { cur: occ, target: g.target, met: op.length >= 5 && occ >= g.target, text: `${Math.round(occ * 100)}% of ${op.length} rentable units leased (needs at least 5 units)` }; }
    if (g.k === 'profit') { const since = this.day - (g.from || 1); const R = this.opResult(30); const ok = since >= 30 && R.n >= 30; return { cur: R.amt, target: g.target, met: ok && R.amt >= g.target, text: ok ? `${R.amt < 0 ? '-' : ''}$${Math.abs(R.amt).toLocaleString()} operating result over the last 30 days` : `Measuring: ${Math.max(0, since)} of 30 days since the goal was set` }; }
    if (g.k === 'units') return { cur: op.length, target: g.target, met: op.length >= g.target, text: `${op.length} units built and open for rent` };
    if (g.k === 'backlog') { const open = s.tasks.filter((t) => /repair|clean/.test(t.kind || t.type || '')).length; const clear = open === 0 ? (B.clearSince ??= this.day) : (B.clearSince = null); return { cur: open, target: 0, met: open === 0 && clear != null && this.day - clear >= 7, text: open ? `${open} repair and cleaning jobs open` : `Backlog clear for ${this.day - (B.clearSince ?? this.day)} of 7 days` }; }
    return null;
  }

  // ============================================================ DERIVED CACHES
  rebuild(previewSolids = []) {
    const s = this.s, W = s.W, H = s.H, WH = W * H, layers = Type => Array.from({length:floorCount(s)},()=>new Type(WH));
    const D = {
      byType: {}, shellAt: new Int32Array(WH), solid: new Uint8Array(WH), unitAt: layers(Int32Array),
      at: new Map(), doorEdge: new Map(), elevAt: new Int32Array(WH), walk: layers(Uint8Array),
      lit: layers(Float32Array), cam: layers(Uint8Array),
      hvac: {}, vehReach: new Uint8Array(WH), pendingGround: new Map(),
      stairAt: new Int32Array(WH), roomAt: layers(Int32Array), water: new Set(), power: null,
      lineL: this.frontage() ? null : lineRow(s),
    };
    this.D = D;
    for (const o of Object.values(s.objects)) {
      (D.byType[o.type] ||= []).push(o);
      const f = o.f || 0;
      const addAt = (i) => { const k = f * WH + i; if (!D.at.has(k)) D.at.set(k, []); D.at.get(k).push(o.id); };
      if (o.type === 'shell') {
        for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) { D.shellAt[this.idx(x, y)] = o.id; D.solid[this.idx(x, y)] = 1; }
      } else if (o.type === 'unit' || o.type === 'office' || o.type === 'hvac' || o.type === 'power' || o.type === 'water') {
        for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) {
          const i = this.idx(x, y); addAt(i);
          if (o.type === 'unit') D.unitAt[f][i] = o.id;
          if (hasExteriorFootprint(o)) D.solid[i] = 1;
        }
      } else if (o.type === 'restroom') {
        const i = this.idx(o.x, o.y); addAt(i); D.roomAt[f][i] = o.id;
      } else if (o.type === 'canopy') {
        for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) addAt(this.idx(x, y));
      } else if (o.type === 'gate') {
        if (s.secure) for (const { row } of gateGeom(s, o)) for (const c of row) addAt(c.inside);
        else for (let x = recessed(s,o) ? this.frontage().desc.gate.lanes.x0 : o.x-1; x <= o.x+1; x++) addAt(this.idx(x, o.y));
      } else addAt(this.idx(o.x, o.y));
    }
    for (const o of this.objs('stairs')) { D.stairAt[this.idx(o.x, o.y)] = o.id; for (const f of served(this,o)) { const k = f * WH + this.idx(o.x, o.y); if (!D.at.has(k)) D.at.set(k, []); if (!D.at.get(k).includes(o.id)) D.at.get(k).push(o.id); } }
    for (const o of this.objs('water')) if (o.cstate === 'operating') D.water.add(o.serves);
    this.computePower();
    for (const o of this.objs('elevator')) { D.elevAt[this.idx(o.x, o.y)] = o.id; for (const f of served(this,o)) { const k = f * WH + this.idx(o.x, o.y); if (!D.at.has(k)) D.at.set(k, []); if (!D.at.get(k).includes(o.id)) D.at.get(k).push(o.id); } }
    for (const o of this.objs('door')) if (o.cstate === 'operating') {
      const i = this.idx(o.x, o.y), j = this.idx(o.x + o.dir[0], o.y + o.dir[1]);
      D.doorEdge.set(Math.min(i, j) + ',' + Math.max(i, j), o.id);
    }
    // pending ground from active orders (for validation + display)
    for (const ord of s.orders) if (ord.st === 'construction') for (const tl of ord.tiles) if (tl.k === 'ground') D.pendingGround.set(tl.i, tl.v);
    for (const i of previewSolids) D.solid[i] = 1;
    if (s.secure) {
      D.securityWalls = new Uint8Array(WH);
      D.securityOffices = new Uint8Array(WH);
      for (const o of [...this.objs('shell'), ...this.objs('office'), ...this.objs('unit').filter(o => o.access === 'drive')]) {
        if (o.cstate === 'construction') continue;
        for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) {
          const i = this.idx(x, y);
          D.securityWalls[i] = 1;
          if (o.type === 'office') D.securityOffices[i] = 1;
        }
      }
      D.security = buildSecurity(s, D.solid, D.securityWalls, D.securityOffices);
    }
    // walkability
    const p = s.parcel;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = this.idx(x, y); const sh = D.shellAt[i];
      if (sh) {
        const shell = s.objects[sh];
        if (shell.cstate !== 'operating') continue;
        for (let f = 0; f < shell.floors; f++) if (s.hall[f][i] === 1 || (D.elevAt[i] && this.obj(D.elevAt[i]).cstate === 'operating' && served(this,this.obj(D.elevAt[i])).includes(f)) || (D.stairAt[i] && this.obj(D.stairAt[i]).cstate === 'operating' && served(this,this.obj(D.stairAt[i])).includes(f))) D.walk[f][i] = 1;
      } else if (y <= p.y1 + 1 && PED_GROUND.has(s.ground[i]) && !D.solid[i]) D.walk[0][i] = 1;
    }
    if (s.secure) {
      const office = this.objs('office').find(o => o.cstate === 'operating' && o.door);
      if (office && !s.secure[this.idx(office.door.x, office.door.y)]) {
        const { x, y, w, h } = office;
        const candidates = [...Array(w)].flatMap((_, k) => [[x+k, y-1, 0,-1], [x+k, y+h, 0,1]])
          .concat([...Array(h)].flatMap((_, k) => [[x-1,y+k,-1,0], [x+w,y+k,1,0]]));
        const rear = candidates.find(([rx,ry]) => s.secure[this.idx(rx,ry)] && D.walk[0][this.idx(rx,ry)]);
        if (rear) {
          const [rx, ry, dx, dy] = rear;
          D.staffPassage = new Map();
          D.classicPassage = { office: office.id, rear: { x: rx, y: ry, dir: [dx,dy] } };
          let cx = office.door.x, cy = office.door.y;
          const link = (nx,ny) => {
            const i = this.idx(cx,cy), j = this.idx(nx,ny);
            for (const [a,b] of [[i,j],[j,i]]) D.staffPassage.set(a, [...(D.staffPassage.get(a) || []), b]);
            cx = nx; cy = ny;
          };
          link(cx - office.door.dir[0], cy - office.door.dir[1]);
          while (cx !== rx-dx) link(cx+Math.sign(rx-dx-cx), cy);
          while (cy !== ry-dy) link(cx, cy+Math.sign(ry-dy-cy));
          link(rx,ry);
        }
      }
    } else if (this.frontage()) {
      D.staffGate = this.objs('gate').find(g => recessed(s,g) && g.cstate === 'operating');
      const office = this.objs('office').find(o => o.staffDoor && o.cstate === 'operating');
      if (office) {
        // Join the two real door landings through the office, one grid step at a time.
        D.staffPassage = new Map();
        let {x,y} = office.door;
        const rear = office.staffDoor;
        const link = (nx,ny) => {
          const a = this.idx(x,y), b = this.idx(nx,ny);
          for (const [from,to] of [[a,b],[b,a]]) {
            if (!D.staffPassage.has(from)) D.staffPassage.set(from,[]);
            D.staffPassage.get(from).push(to);
          }
          x=nx; y=ny;
        };
        if (office.generalPlacement) {
          link(x - office.door.dir[0], y - office.door.dir[1]);
          const ix = rear.x - rear.dir[0], iy = rear.y - rear.dir[1];
          while (x !== ix) link(x + Math.sign(ix-x),y);
          while (y !== iy) link(x,y + Math.sign(iy-y));
        }
        while (x !== rear.x) link(x + Math.sign(rear.x-x),y);
        while (y !== rear.y) link(x,y + Math.sign(rear.y-y));
      }
    } else if (splitAt(s, D.lineL)) {
      // SL-1 §4.2 P2: staff cross the line only at operating gate columns or through a
      // public office backed onto the line (door landing in the public lot, rear landing in the yard).
      D.gateCols = gateColumns(this);
      const office = this.objs('office').find(o => o.cstate === 'operating' && o.generalPlacement && isPublicOffice(this, o, D.lineL));
      const rear = office && yardLanding(this, office, D.lineL);
      if (rear) {
        D.staffPassage = new Map(); D.classicPassage = { office: office.id, rear };
        let { x, y } = office.door;
        const link = (nx, ny) => {
          const a = this.idx(x, y), b = this.idx(nx, ny);
          for (const [from, to] of [[a, b], [b, a]]) { if (!D.staffPassage.has(from)) D.staffPassage.set(from, []); D.staffPassage.get(from).push(to); }
          x = nx; y = ny;
        };
        link(x - office.door.dir[0], y - office.door.dir[1]);
        const ix = rear.x - rear.dir[0], iy = rear.y - rear.dir[1];
        while (x !== ix) link(x + Math.sign(ix - x), y);
        while (y !== iy) link(x, y + Math.sign(iy - y));
        link(rear.x, rear.y);
      }
    }
    // lighting + camera coverage
    for (const L of this.objs('light')) {
      if (!this.works(L)) continue;
      if(L.mount){for(const c of attachmentCoverage(this,L))D.lit[c.f][c.i]=Math.max(D.lit[c.f][c.i],c.v);continue;}
      const r = TOOLS.light.radius, f = L.f || 0, sh = D.shellAt[this.idx(L.x, L.y)];
      for (let y = Math.floor(L.y - r); y <= L.y + r; y++) for (let x = Math.floor(L.x - r); x <= L.x + r; x++) {
        if (!this.inb(x, y)) continue; const i = this.idx(x, y);
        if (D.shellAt[i] !== sh) continue;
        const d = Math.hypot(x - L.x, y - L.y); if (d > r) continue;
        const v = d < r * 0.7 ? 1 : 1 - (d - r * 0.7) / (r * 0.3) * 0.5;
        D.lit[f][i] = Math.max(D.lit[f][i], v * (L.cond < 0.45 ? 0.75 : 1));
      }
    }
    for (const C of this.objs('camera')) {
      if (!this.works(C)) continue;
      if(C.mount){for(const c of attachmentCoverage(this,C))D.cam[c.f][c.i]=1;continue;}
      const r = TOOLS.camera.radius, f = C.f || 0, sh = D.shellAt[this.idx(C.x, C.y)];
      for (let y = Math.floor(C.y - r); y <= C.y + r; y++) for (let x = Math.floor(C.x - r); x <= C.x + r; x++) {
        if (!this.inb(x, y)) continue; const i = this.idx(x, y);
        if (D.shellAt[i] !== sh) continue;
        if (Math.hypot(x - C.x, y - C.y) <= r) D.cam[f][i] = 1;
      }
    }
    // HVAC capacity/load per shell
    for (const hv of this.objs('hvac')) {
      if (hv.cstate !== 'operating') continue;
      const cap = hv.unpowered ? 0 : TOOLS.hvac.capacity * (hv.cond < 0.2 ? 0.25 : hv.cond < 0.45 ? 0.8 : 1);
      const e = (D.hvac[hv.serves] ||= { cap: 0, load: 0, plants: [] }); e.cap += cap; e.plants.push(hv.id);
    }
    for (const u of this.objs('unit')) if (u.env === 'climate' && u.cstate === 'operating') {
      const sh = D.shellAt[this.idx(u.x, u.y)]; const e = (D.hvac[sh] ||= { cap: 0, load: 0, plants: [] }); e.load += SIZES[u.size].sqft / 25;
    }
    // vehicle reachability from street (through the gate)
    const gate = s.objects[primaryGateId(s)] || null;
    D.gate = gate && gate.cstate === 'operating' ? gate : null;
    const start = [];
    for (let x = 0; x < W; x++) start.push(this.idx(x, p.y1 + 2));
    if (s.secure) {
      D.publicDrive = this.distField(start, n => this.vehNbr(n, { dir: 'public', ignoreLaneDirection: true }));
      D.exitReach = this.distField(start, n => this.vehNbr(n, { dir: 'out', reverse: true }));
    }
    const seen = D.vehReach; const q = [...start]; for (const i of start) seen[i] = 1;
    while (q.length) { const i = q.pop(); for (const j of this.vehNbr(i, sMode(this, 'in'))) if (!seen[j]) { seen[j] = 1; q.push(j); } }
    // pedestrian "exterior access" = cells reachable from any vehicle-reachable ped cell
    this.D = D;
    this.computeUnitReqs();
    this.dirty = !!this.redoRebuild; this.redoRebuild = false;
  }
  works(o) { return !!o && o.cstate === 'operating' && (o.cond ?? 1) >= 0.2 && !o.unpowered; }
  powerKey(o) {
    if (o.type === 'unitLight') return 'light';
    if (o.type === 'door') return o.kind === 'auto' ? 'doorAuto' : null;
    return POWER.load[o.type] != null ? o.type : null;
  }
  computePower() { // GDD §22: capacity vs demand; lowest-priority loads are shed when demand exceeds service
    const s = this.s, D = this.D;
    const cap = (s.powerBase ?? 30) + this.objs('power').filter((o) => o.cstate === 'operating').length * TOOLS.power.kw;
    const loads = [];
    for (const o of Object.values(s.objects)) {
      if (o.cstate !== 'operating') continue;
      const k = this.powerKey(o);
      if (k) loads.push({ o, k, kw: o.type==='unitLight' ? 0.02 : POWER.load[k] });
      if (o.type === 'door' && o.keypad === 'operating') loads.push({ o: null, k: 'keypad', kw: POWER.load.keypad });
    }
    const pr = (k) => POWER.priority.indexOf(k);
    loads.sort((a, b) => (pr(a.k) - pr(b.k)) || ((a.o ? a.o.id : 0) - (b.o ? b.o.id : 0)));
    let used = 0, demand = 0; const shed = [];
    for (const L of loads) {
      demand += L.kw;
      if (used + L.kw <= cap + 1e-9) { used += L.kw; if (L.o) { if (L.o.unpowered && !this.previewing) this.emit('power_restored', { obj: L.o.id }); L.o.unpowered = false; } }
      else if (L.o) { if (!L.o.unpowered && !this.previewing && s.t > 0) this.emit('power_shed', { obj: L.o.id, name: this.objName(L.o), x: L.o.x, y: L.o.y, f: L.o.f || 0 }); L.o.unpowered = true; shed.push(L.o.id); }
    }
    for (const o of Object.values(s.objects)) if (o.unpowered && (o.cstate !== 'operating' || !this.powerKey(o))) o.unpowered = false;
    D.power = { cap, used, demand, shed };
  }
  hasWater(shellId) { return shellId && this.D.water.has(shellId); }
  amenityWorks(o) { return this.works(o) && this.hasWater(this.D.shellAt[this.idx(o.x, o.y)]); }
  powerAdd(tool, count = 1) { // kW a planned build would add (negative = capacity)
    const k = tool === 'doorAuto' ? 'doorAuto' : tool === 'keypad' ? 'keypad' : POWER.load[tool] != null ? tool : null;
    return k ? POWER.load[k] * count : 0;
  }
  accessImpact({ ground = [], solids = [] }) { // count currently open units cut off by the proposed layout
    this.ensure();
    const units = this.objs('unit');
    const snap = units.map((u) => [u, u.cstate, u.missing, u.blocked, u.conv, u.dist, u.accessHold]);
    const before = new Set(units.filter((u) => u.cstate === 'operating' && !u.blocked).map((u) => u.id));
    if (!before.size) return 0;
    const evLen = this.events.length;
    const oldGround = ground.map(t => [t.i, this.s.ground[t.i]]);
    this.previewing = true;
    try {
      for (const t of ground) this.s.ground[t.i] = t.v;
      this.rebuild(solids);
      return units.filter(u => before.has(u.id) && u.blocked).length;
    } finally {
      for (const [i, value] of oldGround) this.s.ground[i] = value;
      this.rebuild();
      this.previewing = false;
      for (const [u, c, m, b, cv, d, hd] of snap) {
        u.cstate = c; u.missing = m; u.blocked = b; u.conv = cv; u.dist = d;
        if (hd == null) delete u.accessHold; else u.accessHold = hd;
      }
      this.events.length = evLen;
    }
  }
  markDirty() { this.dirty = true; this.s.structV++; }
  ensure() { if (this.dirty) this.rebuild(); }

  vehNbr(i, gateId = null) {
    const s = this.s, W = s.W, D = this.D, out = [];
    const x = i % W, y = (i / W) | 0, p = s.parcel, K = this.frontage();
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy; if (!this.inb(nx, ny)) continue;
      const j = this.idx(nx, ny);
      if (s.secure) {
        const mode = gateId === publicDrive ? { dir: 'public', visitor: true } : typeof gateId === 'number' ? { gate: gateId } : gateId || {};
        if (!driveStep(this, i, j, mode)) continue;
      } else if (K) {
        if (!VEH_GROUND.has(s.ground[j]) || D.solid[j]) continue;
        if (!K.vehicleEdge(this,x,y,nx,ny,gateId)) continue;
      } else if (!classicVehicleEdge(this, x, y, nx, ny, gateId, publicDrive, () => this.routeGateIds())) continue; // SL-1 §4.1
      if (ny <= p.y1 && (nx < p.x0 || nx > p.x1)) continue;
      out.push(j);
    }
    return out;
  }
  // pedestrian graph node = f*WH + i
  pedNbr(n, actor = null) {
    const s = this.s, W = s.W, WH = W * s.H, D = this.D, out = [];
    const f = (n / WH) | 0, i = n % WH, x = i % W, y = (i / W) | 0;
    const K = this.frontage(), staff = f === 0 && actor?.kind === 'staff' && (!!K || !!D.classicPassage);
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy; if (!this.inb(nx, ny)) continue;
      const j = this.idx(nx, ny);
      if (staff && D.staffPassage?.get(i)?.includes(j) && (D.solid[j] || D.walk[0][j])) {
        out.push(j); continue;
      }
      if (!D.walk[f][j] || (staff && D.solid[i] && D.staffPassage?.has(i))) continue;
      if (s.secure && f === 0) {
        if (ny > s.parcel.y1 + 1 || y > s.parcel.y1 + 1) continue;
        if (s.secure[i] !== s.secure[j] && !(actor?.kind === 'staff' && boundaryLane(D.security, i, j))) continue;
      } else if (K && f===0) {
        if (!K.pedestrianEdge(x,y,nx,ny,staff ? !!D.staffGate : null)) continue;
      } else if (f === 0 ? !classicPedEdge(this, x, y, nx, ny, actor?.kind === 'staff') : (ny > s.parcel.y1 || y > s.parcel.y1)) continue; // fence / security line (SL-1 §4.2)
      const sa = D.shellAt[i], sb = D.shellAt[j];
      if (sa !== sb) { if (f > 0) continue; if (!D.doorEdge.has(Math.min(i, j) + ',' + Math.max(i, j))) continue; }
      out.push(f * WH + j);
    }
    const e = D.elevAt[i];
    if (e&&!this.navNoVertical) { const el = s.objects[e]; if (this.works(el) && !el.extensionDrain && !(el.serviceTestUntil>s.t)) for (const g of served(this,el)) if (g !== f && served(this,el).includes(f) && D.walk[g][i]) out.push(g * WH + i); }
    const st = D.stairAt[i]; // stairs: people only, never carts (GDD §21)
    if (st && !this.navNoVertical && !this.navCart && s.objects[st].cstate === 'operating') for (const g of served(this,s.objects[st])) if (Math.abs(g-f)===1 && served(this,s.objects[st]).includes(f) && D.walk[g][i]) out.push(g * WH + i);
    return out;
  }
  bfs(starts, isGoal, nbr, maxN = Math.max(20000,this.s.W*this.s.H*floorCount(this.s))) {
    const prev = new Map(); const q = [];
    for (const st of starts) { prev.set(st, -1); q.push(st); }
    let head = 0;
    while (head < q.length && head < maxN) {
      const n = q[head++];
      if (isGoal(n)) { const path = []; let c = n; while (c !== -1) { path.push(c); c = prev.get(c); } return path.reverse(); }
      for (const m of nbr(n)) if (!prev.has(m)) { prev.set(m, n); q.push(m); }
    }
    return null;
  }
  distField(starts, nbr) { // BFS distances
    const dist = new Map(); const q = [];
    for (const st of starts) { dist.set(st, 0); q.push(st); }
    let h = 0; while (h < q.length) { const n = q[h++]; const d = dist.get(n); for (const m of nbr(n)) if (!dist.has(m)) { dist.set(m, d + 1); q.push(m); } }
    return dist;
  }
  pedPath(fromNode, toNode, actor = null) { return this.bfs([fromNode], (n) => n === toNode, (n) => this.pedNbr(n,actor)); }
  node(f, x, y) { return f * this.s.W * this.s.H + this.idx(x, y); }
  unnode(n) { const WH = this.s.W * this.s.H, f = (n / WH) | 0, i = n % WH; return { f, x: i % this.s.W, y: (i / this.s.W) | 0, i }; }

  // ------------------------------------------------------------ unit geometry + requirements
  unitFront(u) { // cells directly in front of the door face
    const out = [];
    const [dx, dy] = u.dir; // outward door direction
    if (dx !== 0) { const fx = dx > 0 ? u.x + u.w : u.x - 1; for (let y = u.y; y < u.y + u.h; y++) out.push({ x: fx, y }); }
    else { const fy = dy > 0 ? u.y + u.h : u.y - 1; for (let x = u.x; x < u.x + u.w; x++) out.push({ x, y: fy }); }
    return out.filter((c) => this.inb(c.x, c.y));
  }
  // A short detour under cover is worthwhile, but not a trek across the lot.
  shelteredLoading(i) {
    return this.s.ground[i]===G.LOADING && (this.D.at.get(i)||[]).some(id=>{
      const roof=this.s.objects[id];
      return roof?.type==='canopy' && roof.cstate==='operating';
    });
  }
  computeUnitReqs() {
    const s = this.s, D = this.D, WH = s.W * s.H;
    // distance field from loading/parking/asphalt vehicle-reachable ped cells (exterior access)
    const accessStarts = [];
    const unitAccess = i => D.vehReach[i] && (!s.secure || s.secure[i] && D.exitReach.has(i));
    for (let i = 0; i < WH; i++) if (unitAccess(i) && D.walk[0][i] && (s.ground[i] === G.LOADING || s.ground[i] === G.PARKING || s.ground[i] === G.ASPHALT)) accessStarts.push(i);
    const loadStarts = accessStarts.filter((i) => s.ground[i] === G.LOADING);
    this.navCart = true; // units must be reachable with a cart (freight path), not just by stairs
    const dAccess = this.distField(accessStarts, (n) => this.pedNbr(n));
    const covered=loadStarts.filter(i=>this.shelteredLoading(i)&&(!s.secure||
      !D.security.lanes.some(l=>laneNear(l,i%s.W+.5,Math.floor(i/s.W)+.5,2.5))));
    D.courtCells=new Set(covered);
    D.courtUnits=new Set();
    const dryRoutes=covered.length?this.distField(covered,n=>this.pedNbr(n)):null;
    const dLoad = loadStarts.length ? this.distField(loadStarts, (n) => this.pedNbr(n)) : new Map();
    this.navCart = false;
    D.dAccess = dAccess;
    // an office whose door faces grass swings its entrance to a side customers can actually reach
    for (const of of this.previewing || s.secure ? [] : this.objs('office')) {
      if (of.generalPlacement || of.staffDoor || of.cstate !== 'operating' || !of.door) continue;
      const di = this.idx(of.door.x, of.door.y); if (D.vehReach[di] || dAccess.has(di)) continue;
      let best = null;
      for (const d of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
        const cells = d[0] ? [...Array(of.h)].map((_, k) => ({ x: d[0] > 0 ? of.x + of.w : of.x - 1, y: of.y + k })) : [...Array(of.w)].map((_, k) => ({ x: of.x + k, y: d[1] > 0 ? of.y + of.h : of.y - 1 }));
        const c = cells.find((c) => this.inb(c.x, c.y) && this.inParcel(c.x, c.y) && (D.vehReach[this.idx(c.x, c.y)] || dAccess.has(this.idx(c.x, c.y))));
        if (c) { best = { x: c.x, y: c.y, dir: d }; break; }
      }
      if (best) { of.door = best; s.structV++; this.redoRebuild = true; this.emit('office_door', { x: best.x, y: best.y }); }
    }
    const newlyBlocked = [];
    // Shells whose freight elevator is legitimately suspended for a vertical-order handover (drain + service test).
    // Access loss there is construction topology in transition, not a customer complaint; it is re-validated at handover.
    const handover = new Map();
    for (const o of s.orders) if (o.st === 'construction' && o.vertical) { const el = s.objects[o.vertical.elevator]; if (el && (el.extensionDrain || el.serviceTestUntil > s.t)) handover.set(o.vertical.shell, o.id); }
    for (const u of this.objs('unit')) {
      const miss = [];
      const fronts = this.unitFront(u);
      if (s.secure) {
        for (let y = u.y; y < u.y + u.h; y++) for (let x = u.x; x < u.x + u.w; x++)
          if (!s.secure[this.idx(x,y)] && !miss.length) miss.push('Storage must be inside the secure area');
        if (fronts.some(c => !s.secure[this.idx(c.x,c.y)])) miss.push('Unit doors must face secure ground');
      }
      if (u.access === 'drive') {
        const ok = fronts.some((c) => { const i = this.idx(c.x, c.y); return unitAccess(i) && VEH_GROUND.has(s.ground[i]); });
        if (!ok) miss.push(s.secure && fronts.some(c => D.vehReach[this.idx(c.x,c.y)] && s.secure[this.idx(c.x,c.y)])
          ? 'No exit gate reachable' : 'Door must face a drive aisle connected to the gate');
        u.conv = 1; u.dist = 0;
      } else {
        const f = u.f || 0;
        const fc = fronts.find((c) => s.hall[f][this.idx(c.x, c.y)] === 1) || fronts[0];
        if (!fc) { u.missing = ['Unit door faces the property edge']; u.blocked = u.cstate === 'operating'; if (u.cstate === 'ready') u.cstate = 'built'; continue; }
        const n = this.node(f, fc.x, fc.y);
        const shell = s.objects[D.shellAt[this.idx(u.x, u.y)]];
        const routeIssue = this.interiorRouteIssue(u, fc, dAccess);
        if (routeIssue) miss.push(routeIssue);
        if (D.lit[f][this.idx(fc.x, fc.y)] < 0.5 && u.cstate !== 'operating') miss.push('Hallway is dark - add a light');
        if (u.env === 'climate') {
          const hv = D.hvac[shell.id];
          const extra = u.cstate === 'operating' ? 0 : SIZES[u.size].sqft / 25;
          if (!hv || hv.cap <= 0) miss.push('Climate zone has no HVAC capacity');
          else if (hv.load + extra > hv.cap + 1e-6) miss.push('HVAC capacity exceeded for this zone');
        }
        const dl = dLoad.get(n), da = dAccess.get(n);
        u.dist = dl ?? da ?? 99;
        if(dl!=null && dryRoutes?.get(n)<=dl+4)D.courtUnits.add(u.id);
        u.conv = clamp(1.04 - u.dist * 0.011, 0.55, 1) * (f > 0 ? 0.93 : 1) * (loadStarts.length ? 1 : 0.9);
      }
      u.missing = miss;
      if (u.cstate === 'built' || u.cstate === 'ready') u.cstate = miss.length ? 'built' : 'ready';
      // operating units keep their status, but lose access when their route or frontage breaks
      const wasBlocked = !!u.blocked && !u.accessHold;
      // SI-1: outside-only installs on occupied units (tenantSafe) never hold the unit; vacant retrofits keep their rental hold.
      if(u.retrofitOrder&&!s.orders.find(o=>o.id===u.retrofitOrder)?.tenantSafe)miss.push('Unit lighting/security installation in progress');
      u.missing=miss;
      u.blocked = u.cstate === 'operating' && miss.some((m) => !/dark|HVAC/.test(m));
      const hold = u.blocked && (u.f || 0) > 0 && u.access !== 'drive' && handover.get(D.shellAt[this.idx(u.x, u.y)]);
      if (hold) u.accessHold = hold; // reported only if still disconnected after the handover
      else { if (u.accessHold != null) delete u.accessHold; if (u.blocked && !wasBlocked) newlyBlocked.push(u); }
    }
    if (this.repairWatch && !this.previewing) { // transient (never saved): report units a completed repair genuinely reconnected
      for (const w of this.repairWatch) {
        const back = w.units.map((id) => s.objects[id]).filter((u) => u && u.type === 'unit' && u.cstate === 'operating' && !u.blocked);
        if (back.length) {
          if (w.companyBreakdown && this.works(s.objects[w.obj])) s.companyRestoredAccess = true;
          this.emit('access_restored', { n: back.length, obj: w.obj, equip: w.name, unit: back[0].id, name: back[0].name });
        }
      }
      this.repairWatch = null;
    }
    if (newlyBlocked.length && s.t > 0) this.emit('access_lost', { n: newlyBlocked.length, unit: newlyBlocked[0].id, name: newlyBlocked[0].name, x: newlyBlocked[0].x, y: newlyBlocked[0].y, f: newlyBlocked[0].f || 0, why: newlyBlocked[0].missing[0] });
  }
  unitLit(u) { const fc = this.unitFront(u)[0]; if (!fc) return 1; if (u.access === 'drive') return this.isDaylight() ? 1 : Math.max(0.35, this.D.lit[0][this.idx(fc.x, fc.y)]); return this.D.lit[u.f || 0][this.idx(fc.x, fc.y)]; }
  // Read-only access reason shared by readiness and the purchase preview.
  interiorRouteIssue(u, fc, dAccess = this.D.dAccess) {
    const s = this.s, D = this.D, f = u.f || 0;
    if (s.hall[f][this.idx(fc.x, fc.y)] !== 1) return 'Unit door must face a hallway';
    if (dAccess.has(this.node(f, fc.x, fc.y))) return null;
    const sh = D.shellAt[this.idx(u.x, u.y)];
    const els = this.objs('elevator').filter(e => e.cstate === 'operating' && D.shellAt[this.idx(e.x, e.y)] === sh);
    if (f > 0 && !els.length) return 'Floor '+(f+1)+' has no elevator connection';
    if (f > 0 && !els.some(e => this.works(e))) return els.some(e => e.unpowered) ? 'Elevator has no power' : 'Elevator is out of service';
    return 'Hallway has no route to a building entrance';
  }
  // SI-1 (owner rule, Nov 24 2026): a unit's vulnerability is its door, not its walls. Door cells are the cells
  // directly in front of the door that customers use: open ground for drive-up units, hallway for interior units.
  doorCells(u) {
    const f = u.f || 0, fr = this.unitFront(u);
    return fr.filter((c) => u.access === 'drive' ? !this.D.shellAt[this.idx(c.x, c.y)] : this.s.hall[f]?.[this.idx(c.x, c.y)] === 1);
  }
  // Shared by thefts, the Security map and the unit panel. 'full' only when every door cell is lit (>= 0.5) or on camera.
  doorCover(u) {
    const f = u.f || 0, cells = this.doorCells(u);
    let lit = 0, cam = 0, covered = 0;
    for (const c of cells) { const i = this.idx(c.x, c.y), l = this.D.lit[f][i] >= 0.5, k = !!this.D.cam[f][i]; if (l) lit++; if (k) cam++; if (l || k) covered++; }
    const state = !cells.length ? 'nodoor' : covered === cells.length ? 'full' : covered ? 'partial' : 'exposed';
    return { cells, total: cells.length, covered, lit, cam, state };
  }
  // A theft target: any door that is not fully lit or watched (partial and no-door units included).
  doorExposed(u) { return this.doorCover(u).state !== 'full'; }
  unitSecurity(u) {
    const fc = this.unitFront(u)[0]; const f = u.f || 0; const i = fc ? this.idx(fc.x, fc.y) : this.idx(u.x, u.y);
    const zone = this.D.security?.zone[i];
    const secureGate = this.s.secure ? zone && this.D.security.lanes.some(l => l.direction !== 'out' &&
      this.works(l.gate) && !l.gate.obstructed && this.D.publicDrive.has(l.middle.outside) && this.D.security.zone[l.middle.inside] === zone) : this.D.gate;
    let sc = 0.35 + (secureGate ? 0.15 : 0) + (this.D.cam[f][i] ? 0.3 : 0) + Math.min(1, this.unitLit(u)) * 0.12;
    if (u.access === 'interior') { const sh = this.D.shellAt[this.idx(u.x, u.y)]; if (this.objs('door').some((d) => d.keypad && this.D.shellAt[this.idx(d.x, d.y)] === sh)) sc += 0.1; }
    return clamp(sc, 0, 1);
  }

  // ============================================================ BUILD PLANNING (validation)
  groundAt(i) { return this.D.pendingGround.has(i) ? this.D.pendingGround.get(i) : this.s.ground[i]; }
  cellFree(i, f = 0) { // no solid object / shell / unit on this cell
    const D = this.D; if (D.shellAt[i]) return false; if (D.unitAt[f][i]) return false; if (D.solid[i]) return false;
    const at = D.at.get(f * this.s.W * this.s.H + i) || [];
    return !at.some((id) => { const t = this.s.objects[id].type; return t === 'hvac' || t === 'office' || t === 'unit'; });
  }
  plan(a) { // Validate the whole footprint before quoting utility capacity.
    const R = a.tool==='unitRetrofit' ? retrofitPlan(this,a) : this.planCore(a);
    if (R && R.cost && !R.price && a.tool !== 'demolish') R.price = [{ k: 'item', amt: R.cost }]; // CT-01: single-price items
    if (a.tool === 'office') explainOfficeRefusal(this, R);
    if (!R || R.status === 'invalid') return R;
    const solids = [];
    for (const object of R.creates || []) {
      if (!hasExteriorFootprint(object)) continue;
      for (let y = object.y; y < object.y + object.h; y++) {
        for (let x = object.x; x < object.x + object.w; x++) {
          const i = this.idx(x, y);
          if (this.D.walk[0][i] || this.D.vehReach[i]) solids.push(i);
        }
      }
    }
    const accessReasons = [];
    if (this.s.secure && solids.length) {
      for (const g of this.objs('gate')) if (gateGeom(this.s,g).some(l => l.row.some(c => solids.includes(c.inside) || solids.includes(c.outside))))
        accessReasons.push('Keep the built gate opening clear.');
      const stranded = this.staffRouteLost(solids);
      if (stranded) accessReasons.push(stranded);
    }
    const lost = solids.length && this.accessImpact({ solids });
    if (lost) accessReasons.push(`Choose another spot. Building here would block customer access to ${lost} existing unit${lost === 1 ? '' : 's'}.`);
    const clear = this.frontage()?.desc.keepClearRule === 'refuse' && a.tool !== 'demolish' && this.keepClearHit(R.creates);
    if (clear) accessReasons.push(`Keep this area clear for the ${clear.why}.`);
    if (this.frontage() && a.tool !== 'demolish' && (R.tiles?.length || R.creates?.length)) {
      const reason = lostMapleAccess(accessState(this), accessState(this,R)) ||
        (this.D.pendingGround.size && lostMapleAccess(accessState(this,null,false),accessState(this,R,false)));
      if (reason) accessReasons.push(reason);
    }
    if (accessReasons.length) {
      R.status = 'invalid';
      // The build bar and a refused purchase both display the first reason.
      R.reasons.push(accessReasons.join(' '));
      return R;
    }
    if (!this.D.power) return R;
    const P = this.D.power, n = R.count || 1;
    if (a.tool === 'power') { R.power = { cap: P.cap + TOOLS.power.kw, demand: P.demand }; return R; }
    let add = this.powerAdd(a.tool === 'units' ? '' : a.tool, n) + upgradePower(R);
    if (a.tool === 'units' && R.climate) add = 0;
    if (!add) { if(R.upgrades)R.upgradeStamp=upgradeStamp(R);return R; }
    const after = P.demand + add; R.power = { cap: P.cap, demand: after, add };
    R.warn = R.warn || [];
    if (after > P.cap + 1e-9) R.warn.push(`Power: ${after.toFixed(1)} of ${P.cap} kW - over capacity, lowest-priority equipment will shut off. Add an Electrical Service Upgrade.`);
    else if (after > P.cap * 0.85) R.warn.push(`Power near limit: ${after.toFixed(1)} of ${P.cap} kW`);
    if(R.upgrades)R.upgradeStamp=upgradeStamp(R);
    return R;
  }
  planCore(a) {
    this.ensure();
    const s = this.s, D = this.D, T = TOOLS[a.tool]; const f = a.f || 0;
    if(!Number.isInteger(f)||f<0||f>=s.hall.length)return {tool:a.tool,status:'invalid',reasons:['No floor here'],items:[],creates:[],tiles:[]};
    const R = { tool: a.tool, status: 'valid', reasons: [], missing: [], cost: 0, count: 0, dur: 0, opex: 0, items: [], creates: [], tiles: [], label: T ? T.name : a.tool };
    if (a.tool === 'secure') return s.secure && f === 0 ? planArea(this, a, R) :
      { ...R, status: 'invalid', reasons: ['Secure Area is available on unified parcels at ground level.'] };
    if (a.tool === 'gate' && s.secure) return f === 0 ? planGate(this, a, R) :
      { ...R, status: 'invalid', reasons: ['Vehicle gates belong at ground level.'] };
    if (!T) return { ...R, status: 'invalid', reasons: ['Unknown tool'] };
    if(s.orders.some(o=>o.st==='construction'&&o.vertical&&(()=>{const sh=s.objects[o.vertical.shell],a0=a.a||{},b=a.b||a0;return sh&&Math.max(a0.x,b.x)>=sh.x&&Math.min(a0.x,b.x)<sh.x+sh.w&&Math.max(a0.y,b.y)>=sh.y&&Math.min(a0.y,b.y)<sh.y+sh.h||o.vertical.creates.some(c=>c.f===0&&c.x>=Math.min(a0.x,b.x)&&c.x<=Math.max(a0.x,b.x)&&c.y>=Math.min(a0.y,b.y)&&c.y<=Math.max(a0.y,b.y));})()))return {...R,status:'invalid',reasons:['Reserved by the committed vertical package. Finish it before editing this building.']};
    const bad = (m) => { R.status = 'invalid'; if (!R.reasons.includes(m)) R.reasons.push(m); };
    const inc = (m) => { if (R.status === 'valid') R.status = 'incomplete'; if (!R.missing.includes(m)) R.missing.push(m); };
    const x0 = Math.min(a.a.x, a.b.x), x1 = Math.max(a.a.x, a.b.x), y0 = Math.min(a.a.y, a.b.y), y1 = Math.max(a.a.y, a.b.y);
    const rectCells = () => { const out = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push({ x, y }); return out; };
    const needParcel = (c) => { if (!this.inParcel(c.x, c.y)) { bad('Outside the property line'); return false; } return true; };

    if (T.shape === 'rect' && a.tool !== 'canopy' && !a.tool.startsWith('shell') && a.tool !== 'hall') {
      const target = { aisle: G.ASPHALT, loading: G.LOADING, parking: G.PARKING, walk: G.CONCRETE }[a.tool];
      // A hand-drawn lane is one connected construction order. Revalidate
      // every step here, including crossings, before the normal cost/access pass.
      let cells;
      if(a.trace!=null){
        const path=a.trace;
        if(s.mode!=='sandbox' || !['aisle','walk'].includes(a.tool) || f!==0 || s.tut?.on || s.lesson ||
           s.orders.some(o=>o.st==='construction' && o.vertical) ||
           !Array.isArray(path) || !path.length || path.length>s.W*s.H*2){
          bad('Trace unavailable. Use a rectangular placement.');return R;
        }
        const unique=new Map();
        let prev;
        for(const c of path){
          if(!Number.isInteger(c?.x)||!Number.isInteger(c?.y)||!this.inParcel(c.x,c.y)||
             (prev && Math.abs(prev.x-c.x)+Math.abs(prev.y-c.y)!==1)){
            bad('Keep one continuous path inside the property');return R;
          }
          unique.set(this.idx(c.x,c.y),{x:c.x,y:c.y});
          prev=c;
        }
        if(path[0].x!==a.a.x||path[0].y!==a.a.y||prev.x!==a.b.x||prev.y!==a.b.y){
          bad('Trace endpoints changed');return R;
        }
        cells=unique.values();
      }else cells=rectCells();
      let n = 0;
      for (const c of cells) {
        const it = { ...c, f: 0, ok: true }; R.items.push(it);
        if (!needParcel(c)) { it.ok = false; continue; }
        const i = this.idx(c.x, c.y), g = this.groundAt(i);
        if (!this.cellFree(i)) { it.ok = false; bad('Blocked: overlaps a building or unit'); continue; }
        if (g === target) { it.ok = true; it.skip = true; continue; }
        if (a.tool === 'loading' || a.tool === 'parking') { if (g !== G.ASPHALT && g !== G.LOADING && g !== G.PARKING) { it.ok = false; bad(`${T.name} must be painted on a drive aisle`); continue; } }
        else if (g !== G.GRASS && g !== G.CONCRETE && !(a.tool === 'walk' && g === G.ASPHALT)) { it.ok = false; bad('Blocked: surface already paved'); continue; }
        n++; R.tiles.push({ k: 'ground', i, v: target });
      }
      R.count = n; R.cost = n * T.costPerCell; R.dur = 60 + n * 6; R.price = [{ k: 'cells', n, each: T.costPerCell, amt: R.cost }];
      if (n === 0 && R.status !== 'invalid') bad('Nothing to change here');
      if (a.tool === 'aisle' && R.status !== 'invalid') {
        // AIS-3: a public-lot aisle on the front row meets the street through a driveway (SL-1 V2).
        const touches = R.tiles.some((t) => { const x = t.i % s.W, y = (t.i / s.W) | 0; return (y === s.parcel.y1 && hasPublicLot(this)) || DIRS.some(([dx, dy]) => { const j = this.idx(x + dx, y + dy); return D.vehReach[j] || (D.pendingGround.get(j) === G.ASPHALT); }); });
        if (!touches) inc(this.objs('gate').length ? 'Not connected to an existing drive aisle' : 'Not connected yet - add an Entrance Gate where this aisle meets the street');
      }
      if (R.status !== 'invalid' && R.tiles.length && (a.tool === 'walk' || a.tool === 'loading' || a.tool === 'parking')) {
        const n = this.accessImpact({ ground: R.tiles });
        if (n) R.warn = [`${n} open unit${n > 1 ? 's' : ''} will lose access and stop renting`];
      }
      if (a.tool === 'loading' && R.status !== 'invalid') {
        const nearDoor = this.objs('door').some((d) => Math.abs(d.x - x0) + Math.abs(d.y - y0) < 8 || Math.abs(d.x - x1) + Math.abs(d.y - y1) < 8);
        if (!nearDoor) inc('No building entrance nearby');
      }
      return R;
    }
    if (a.tool === 'canopy') {
      let touches = false;
      for (const c of rectCells()) {
        const it = { ...c, f: 0, ok: true }; R.items.push(it);
        if (!needParcel(c)) { it.ok = false; continue; }
        const i = this.idx(c.x, c.y), g = this.groundAt(i);
        if (!(g === G.LOADING || g === G.CONCRETE || g === G.ASPHALT || g === G.PARKING) || !this.cellFree(i)) { it.ok = false; bad('Canopy must cover paved loading or walkway cells'); }
        if ((D.at.get(i) || []).some((id) => s.objects[id].type === 'canopy')) { it.ok = false; bad('Already covered'); }
        if (DIRS.some(([dx, dy]) => this.inb(c.x + dx, c.y + dy) && D.shellAt[this.idx(c.x + dx, c.y + dy)])) touches = true;
      }
      if (!touches) bad('Canopy must touch a building');
      const n = R.items.length; R.count = n; R.cost = n * T.costPerCell; R.dur = 300 + n * 20; R.price = [{ k: 'cells', n, each: T.costPerCell, amt: R.cost }];
      R.creates.push({ type: 'canopy', x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, f: 0 });
      return R;
    }
    if (a.tool.startsWith('shell')) {
      const floors = a.tool === 'shell2' ? a.shellFloors ?? T.floors : T.floors;
      if (!Number.isInteger(floors) || floors < T.floors || floors > 5) {
        bad('Choose a shell height from two through five floors.');
        return R;
      }
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      if (w < 3 || h < 3) bad('Buildings must be at least 3x3 cells');
      for (const c of rectCells()) {
        const it = { ...c, f: 0, ok: true }; R.items.push(it);
        if (!needParcel(c)) { it.ok = false; continue; }
        const i = this.idx(c.x, c.y), g = this.groundAt(i);
        if (!this.cellFree(i) || (D.at.get(i) || []).length) { it.ok = false; bad('Blocked: overlaps another structure'); continue; }
        if (g !== G.GRASS && g !== G.CONCRETE) { it.ok = false; bad('Blocked: would sit on a drive aisle'); }
        if (secureSide(this, c.x, c.y) === 'public') { it.ok = false; bad('Storage buildings go inside the secured yard.'); } // SHL-5
      }
      R.count = w * h; R.cost = R.count * (T.costPerCell + 26 * (floors - T.floors)); R.dur = 600 + R.count * 14 * floors;
      // CT-01: the same terms as R.cost, itemised for the review (display only).
      R.price = [{ k: 'cells', n: R.count, each: T.costPerCell, amt: R.count * T.costPerCell }];
      if (floors !== T.floors) R.price.push({ k: 'floors', floors, extra: floors - T.floors, n: R.count, each: 26 * (floors - T.floors), amt: R.count * 26 * (floors - T.floors) });
      R.creates.push({ type: 'shell', x: x0, y: y0, w, h, floors, f: 0 });
      R.label = `${floors > 2 ? `Building Shell (${floors} floors)` : T.name} ${w}x${h}`;
      inc('Needs hallway, units, a door and lights to earn rent');
      return R;
    }
    if (a.tool === 'hall') {
      let shellId = null, n = 0;
      for (const c of rectCells()) {
        const it = { ...c, f, ok: true }; R.items.push(it);
        if (!this.inb(c.x, c.y)) { it.ok = false; continue; }
        const i = this.idx(c.x, c.y), sh = D.shellAt[i];
        if (!sh) { it.ok = false; bad('Hallways must be inside a building'); continue; }
        const shell = s.objects[sh];
        if (shellId && sh !== shellId) { it.ok = false; bad('Hallway spans two buildings'); continue; }
        shellId = sh;
        if (shell.cstate === 'construction') R.waitShell = shell.id;
        if (f >= shell.floors) { it.ok = false; bad('This building has no floor ' + (f + 1)); continue; }
        if (D.unitAt[f][i] || D.elevAt[i] || D.stairAt[i] || D.roomAt[f][i]) { it.ok = false; bad('Blocked: overlaps a unit, elevator, stairwell or restroom'); continue; }
        if (s.hall[f][i]) { it.skip = true; continue; }
        n++; R.tiles.push({ k: 'hall', f, i });
      }
      if (!n && R.status !== 'invalid') bad('Nothing to change here');
      R.count = n; R.cost = n * T.costPerCell; R.dur = 60 + n * 5; R.price = [{ k: 'cells', n, each: T.costPerCell, amt: R.cost }];
      return R;
    }
    if (T.unit) return this.planUnits(a, R, bad, inc);
    // ---- tap tools
    const x = a.a.x, y = a.a.y; if (!this.inb(x, y)) { bad('Off the map'); return R; }
    const i = this.idx(x, y);
    R.items.push({ x, y, f, ok: true });
    const failItem = (m) => { R.items[0].ok = false; bad(m); };
    const atHere = (D.at.get(f * s.W * s.H + i) || []).map((id) => s.objects[id]);
    switch (a.tool) {
      case 'office': {
        if (f !== 0) { failItem('Offices must be built on the ground floor.'); return R; }
        R.items = [];
        const rotated = Number.isInteger(a.rotation), turn = rotated ? ((a.rotation % 4)+4)%4 : 0;
        const custom = !!s.secure && a.officeFootprint != null;
        const w = custom ? a.officeFootprint.w : turn % 2 ? T.fd : T.fw;
        const h = custom ? a.officeFootprint.h : turn % 2 ? T.fw : T.fd;
        const ox = custom || rotated ? x : x - 2, oy = custom || rotated ? y : y - 1;
        if (custom && (!Number.isInteger(w) || !Number.isInteger(h) || Math.min(w,h) < 2 || Math.max(w,h) < 3 || w > 10 || h > 10)) {
          bad('Office footprint must be at least 2 × 3 tiles in either orientation, and at most 10 × 10'); return R;
        }
        for (let yy = oy; yy < oy + h; yy++) for (let xx = ox; xx < ox + w; xx++) {
          const it = { x: xx, y: yy, f: 0, ok: true }; R.items.push(it);
          if (!this.inParcel(xx, yy)) { it.ok = false; bad('Outside the property line'); continue; }
          const j = this.idx(xx, yy);
          if (!this.cellFree(j) || (D.at.get(j) || []).length || (this.groundAt(j) !== G.GRASS && this.groundAt(j) !== G.CONCRETE)) { it.ok = false; bad('Blocked: office needs clear unpaved land'); }
        }
        if (this.objs('office').length) bad('This property already has an office');
        R.cost = custom ? Math.round(T.cost * w * h / (T.fw * T.fd)) : T.cost; R.dur = 1440; R.count = 1;
        R.price = [{ k: 'office', w, h, std: T.cost, stdW: T.fw, stdH: T.fd, custom, amt: R.cost }];
        if (R.status === 'invalid') return R;
        const K = this.frontage();
        if (K && R.items.some(c => K.lanes(c.x,c.y))) {
          bad('Keep the vehicle lanes and gate approach clear.'); return R;
        }
        const sides = [[0,-1],[1,0],[0,1],[-1,0]];
        const facing = custom && a.dir ? sides.filter(d => d[0] === a.dir[0] && d[1] === a.dir[1]) : rotated ? [sides[turn]] : a.dir ? [a.dir] : sides;
        if (!facing.length) { bad('Choose a valid office entrance side'); return R; }
        const landings = dirs => dirs.flatMap(dir => {
          const [dx,dy] = dir;
          return Array.from({length: dx ? h : w}, (_, k) => ({
            x: dx ? (dx > 0 ? ox+w : ox-1) : ox+k,
            y: dy ? (dy > 0 ? oy+h : oy-1) : oy+k, dir
          }));
        }).filter(c => this.inParcel(c.x,c.y) && D.walk[0][this.idx(c.x,c.y)] && !D.shellAt[this.idx(c.x,c.y)]);
        const office = { type:'office', x:ox, y:oy, w, h, f:0, generalPlacement:true };
        const doors = landings(facing);
        const footprint = new Set(R.items.map(c => this.idx(c.x,c.y)));
        const occupying = o => footprint.has(this.idx(Math.floor(o.x),Math.floor(o.y)));
        if (s.vehicles.some(occupying) || s.agents.some(o => !o.hidden && o.f === 0 && occupying(o))) {
          bad('Wait for people and vehicles to clear the office footprint.'); return R;
        }
        let reason = 'Office entrance needs a clear outdoor pedestrian landing on the selected side.';
        if (s.secure) {
          const [dx,dy] = facing[0];
          const chosen = custom ? a.officeFootprint.door : null;
          const onSide = chosen && ((dx === 0 && chosen.y === (dy > 0 ? oy+h : oy-1) && chosen.x >= ox && chosen.x < ox+w) ||
            (dy === 0 && chosen.x === (dx > 0 ? ox+w : ox-1) && chosen.y >= oy && chosen.y < oy+h));
          if (chosen && (!onSide || !Number.isInteger(chosen.x) || !Number.isInteger(chosen.y) ||
            !this.inParcel(chosen.x,chosen.y) || D.solid[this.idx(chosen.x,chosen.y)])) {
            bad('Office door must have a clear outdoor landing on the selected wall'); return R;
          }
          office.door = chosen ? { x:chosen.x, y:chosen.y, dir:facing[0] } : doors.find(d => !s.secure[this.idx(d.x,d.y)]) || doors[0] || {
            x: dx ? (dx > 0 ? ox+w : ox-1) : ox+Math.floor(w/2),
            y: dy ? (dy > 0 ? oy+h : oy-1) : oy+Math.floor(h/2), dir: facing[0] };
          reason = this.inb(office.door.x,office.door.y) ? null : 'Office needs an outdoor door landing.';
          if (!doors.length) inc('Provide a walkable office entrance before opening.');
        } else if (!K) {
          // SL-1 §3.2: parking and staff access are opening requirements (OFF-9/10/11), not placement rules.
          // OFF-8: with a security line, the door landing must be in the public lot. Authored scenario
          // prebuilds (s.creative while building a scenario) are scripted content and keep their accepted
          // yard offices. Player properties never get this exemption, including legacy Creative Lot saves.
          const scripted = !!s.creative && s.mode === 'scenario';
          const L = lineRow(s), cands = L != null && !scripted ? doors.filter(d => sideFor(s, L, d.x, d.y) === 'public') : doors;
          if (doors.length && !cands.length) reason = 'Face the office door into the public lot, in front of the security line.';
          else if (cands.length) {
            // Cat 3 preference only: the first landing that already meets its opening access check.
            office.door = cands.find(d => { office.door = d; return !this.classicOfficeIssues(office, footprint).length; }) || cands[0];
            reason = null;
          }
        }
        for (const door of K ? doors : []) {
          office.door = door;
          reason = 'Connect the office entrance to the public sidewalk.';
          if (!K.pocket(door.x,door.y)) continue;
          const rears = landings(sides).filter(c => !K.pocket(c.x,c.y) && !K.approach(c.x,c.y));
          // Project public paths even when there is no eligible staff landing.
          office.staffDoor = rears[0] || door;
          const projection = { creates:[office] };
          const access = accessState(this,projection);
          if (!access.pedestrian) continue;
          reason = 'Provide a public parking bay with vehicle entry and exit and a walk to the office.';
          if (!access.parking) continue;
          reason = 'Connect a separate staff door to the secured yard.';
          for (const rear of rears) {
            office.staffDoor = rear;
            if (accessState(this,projection).staff) { reason = null; break; }
          }
          if (!reason) break;
        }
        if (!doors.length) {
          const [dx,dy] = facing[0];
          office.door = { x:dx ? (dx > 0 ? ox+w : ox-1) : ox+Math.floor(w/2),
            y:dy ? (dy > 0 ? oy+h : oy-1) : oy+Math.floor(h/2), dir:facing[0] };
        }
        R.creates.push(office);
        if (reason) bad(reason);
        return R;
      }
      case 'gate': {
        const p = s.parcel, classicLot = !this.frontage();
        let lineMove = null;
        if (!classicLot) { if (y !== p.y1) { failItem('Gates go on the front fence line, facing the street'); return R; } }
        else {
          // SL-1 §3.1: a gate may sit on any row; the first gate's row sets the security line.
          const L = lineRow(s), gates = this.objs('gate');
          if (!this.inParcel(x, y)) { failItem('Outside the property line'); return R; }
          if (gates.length) {
            if (y !== L) { failItem(`For now all gates sit on one security line. Place this gate on row ${p.y1 - L + 1}, or remove every gate to move the line.`); return R; }
          } else {
            R.proposedLine = y; // preview ghost (SL-1 §7 F4)
            if (y < p.y0 + 1) { failItem('For now a gate needs at least one yard row behind it.'); return R; }
            if (L != null && y !== L && (s.vehicles.some(v => this.inParcel(Math.floor(v.x), Math.floor(v.y))) || s.agents.some(a => !a.hidden && this.inParcel(Math.floor(a.x), Math.floor(a.y))))) {
              failItem('For now the line can only move while the lot is empty of vehicles and people.'); return R;
            }
            if (storageOnPublicSide(this, y)) { failItem('Storage must stay inside the secured yard. Choose a row in front of your storage.'); return R; }
            if (officeDoorEnclosed(this, y, L)) { failItem('This line would put the office door inside the secured yard.'); return R; }
            lineMove = { to: y, from: L };
            if (y === p.y1) (R.warn ||= []).push('A gate on the front row leaves no public lot for the office and customer Parking.');
          }
        }
        const noGate = this.frontage()?.desc.gatePlacementBlocked;
        if (noGate && x+1 >= noGate.x0 && x-1 <= noGate.x1) {
          failItem('A yard gate needs a secure street-facing spot outside the public office and gate approaches.'); return R;
        }
        if (this.objs('gate').length >= 2) failItem('This property already has two entrance gates');
        if (x - 1 < p.x0 || x + 1 > p.x1) failItem('Too close to the property corner');
        R.items = [-1, 0, 1].map((k) => ({ x: x + k, y, f: 0, ok: R.status !== 'invalid' }));
        for (let k = -1; k <= 1; k++) {
          const j = this.idx(x + k, y), a = this.idx(x + k, y + 1);
          if (!this.cellFree(j) || (D.at.get(j) || []).length) { bad('Blocked: gate lane overlaps a structure'); }
          if (y < p.y1 && classicLot) {
            // Approach inside the public lot: keep existing driving surfaces (Parking, Loading).
            if (!this.cellFree(a) || (D.at.get(a) || []).length) bad('Blocked: gate lane overlaps a structure');
            R.tiles.push({ k: 'ground', i: j, v: G.ASPHALT });
            if (!VEH_GROUND.has(this.groundAt(a))) R.tiles.push({ k: 'ground', i: a, v: G.ASPHALT });
          } else R.tiles.push({ k: 'ground', i: j, v: G.ASPHALT }, { k: 'ground', i: a, v: G.ASPHALT });
        }
        const inside = [-1, 0, 1].some((k) => { const j = this.idx(x + k, y - 1); return this.groundAt(j) === G.ASPHALT; });
        if (!inside) inc('Gate has no drive aisle behind it yet');
        if (classicLot && y < p.y1 && R.status !== 'invalid' && !this.streetDriveTo(x, y, R.tiles)) inc('No drive from the street to this gate yet.');
        if (lineMove && R.status !== 'invalid') R.lineMove = lineMove;
        R.cost = T.cost; R.dur = 480; R.count = 1;
        R.creates.push({ type: 'gate', x, y, f: 0, cond: 1 });
        return R;
      }
      case 'doorStd': case 'doorWide': case 'doorAuto': {
        const sh = D.shellAt[i];
        if (!sh) { failItem('Doors go on a building wall, on a hallway cell'); return R; }
        if (f !== 0) { failItem('Exterior doors are on the ground floor'); return R; }
        if (!s.hall[0][i]) { failItem('The inside of this door needs a hallway (build one first)'); return R; }
        if (s.objects[sh].cstate === 'construction') R.waitShell = sh;
        const outs = DIRS.filter(([dx, dy]) => this.inb(x + dx, y + dy) && D.shellAt[this.idx(x + dx, y + dy)] !== sh);
        if (!outs.length) { failItem('Not on an exterior wall'); return R; }
        let dir = outs.find((d) => a.dir && d[0] === a.dir[0] && d[1] === a.dir[1]) || outs.find(([dx, dy]) => PED_GROUND.has(this.groundAt(this.idx(x + dx, y + dy)))) || outs[0];
        if (this.objs('door').some((d) => d.x === x && d.y === y && d.dir[0] === dir[0] && d.dir[1] === dir[1])) { failItem('A door is already here'); return R; }
        const oi = this.idx(x + dir[0], y + dir[1]);
        if (secureSide(this, x + dir[0], y + dir[1]) === 'public') { failItem('Storage doors must open into the secured yard.'); return R; } // DOR-6
        if (!PED_GROUND.has(this.groundAt(oi)) || !this.cellFree(oi)) inc('Door opens onto grass - pave a walkway or loading zone');
        R.cost = T.cost; R.dur = 240; R.count = 1;
        R.creates.push({ type: 'door', kind: T.doorKind, x, y, f: 0, dir, cond: 1 });
        R.opex = T.doorKind === 'auto' ? OPEX.doorAuto : 0;
        return R;
      }
      case 'elevator': {
        const sh = D.shellAt[i]; const shell = sh && s.objects[sh];
        if (!shell) { failItem('Elevators go inside a building'); return R; }
        if (shell.floors < 2) { failItem('This building has only one floor'); return R; }
        if (shell.cstate === 'construction') R.waitShell = shell.id;
        for (let g = 0; g < shell.floors; g++) if (D.unitAt[g][i] || D.roomAt[g][i]) { failItem('Blocked on floor ' + (g + 1) + ' by a unit'); return R; }
        if (D.elevAt[i]) { failItem('An elevator is already here'); return R; }
        for (let g = 0; g < shell.floors; g++) if (!DIRS.some(([dx, dy]) => this.inb(x + dx, y + dy) && s.hall[g][this.idx(x + dx, y + dy)] === 1)) inc(`No hallway beside the shaft on floor ${g + 1}`);
        R.items = Array.from({length:shell.floors},(_,f)=>({x,y,f,ok:true}));
        R.cost = T.cost + Math.max(0,shell.floors-2)*1900; R.dur = 2160 + Math.max(0,shell.floors-2)*720; R.count = 1; R.opex = OPEX.elevator;
        R.price = [{ k: 'base', amt: T.cost }]; if (shell.floors > 2) R.price.push({ k: 'floorsAbove', n: shell.floors - 2, each: 1900, amt: (shell.floors - 2) * 1900 });
        R.creates.push({ type: 'elevator', x, y, f: 0, cond: 1, ...(shell.floors>2?{servedFloors:Array.from({length:shell.floors},(_,f)=>f),dispatchMode:'sweep-v1'}:{}) });
        return R;
      }
      case 'stairs': {
        const sh = D.shellAt[i]; const shell = sh && s.objects[sh];
        if (!shell) { failItem('Stairwells go inside a building'); return R; }
        if (shell.floors < 2) { failItem('This building has only one floor'); return R; }
        if (shell.cstate === 'construction') R.waitShell = shell.id;
        for (let g = 0; g < shell.floors; g++) if (D.unitAt[g][i] || D.roomAt[g][i]) { failItem('Blocked on floor ' + (g + 1)); return R; }
        if (D.elevAt[i] || D.stairAt[i]) { failItem('Already a shaft or stairwell here'); return R; }
        for (let g = 0; g < shell.floors; g++) if (!DIRS.some(([dx, dy]) => this.inb(x + dx, y + dy) && s.hall[g][this.idx(x + dx, y + dy)] === 1)) inc(`No hallway beside the stairs on floor ${g + 1}`);
        R.items = Array.from({length:shell.floors},(_,f)=>({x,y,f,ok:true}));
        R.cost = T.cost + Math.max(0,shell.floors-2)*560; R.dur = 720 + Math.max(0,shell.floors-2)*240; R.count = 1;
        R.price = [{ k: 'base', amt: T.cost }]; if (shell.floors > 2) R.price.push({ k: 'floorsAbove', n: shell.floors - 2, each: 560, amt: (shell.floors - 2) * 560 });
        R.creates.push({ type: 'stairs', x, y, f: 0, cond: 1, ...(shell.floors>2?{servedFloors:Array.from({length:shell.floors},(_,f)=>f)}:{}) });
        return R;
      }
      case 'power': case 'water': {
        if (!this.inParcel(x, y) || !this.cellFree(i) || (D.at.get(i) || []).length) { failItem('Blocked'); return R; }
        const g = this.groundAt(i); if (g !== G.GRASS && g !== G.CONCRETE) { failItem('Utility pads go on open ground'); return R; }
        let serves = null;
        if (a.tool === 'water') { serves = DIRS.map(([dx, dy]) => this.inb(x + dx, y + dy) && D.shellAt[this.idx(x + dx, y + dy)]).find((v) => v); if (!serves) { failItem('Water service must sit directly beside a building'); return R; } if (D.water.has(serves)) { failItem('This building already has water service'); return R; } }
        R.cost = T.cost; R.dur = a.tool === 'power' ? 1440 : 480; R.count = 1; R.opex = a.tool === 'power' ? OPEX.power : 0;
        R.creates.push({ type: a.tool, x, y, w: 1, h: 1, f: 0, serves, cond: 1 });
        return R;
      }
      case 'restroom': {
        const sh = D.shellAt[i]; const shell = sh && s.objects[sh];
        if (!shell) { failItem('Restrooms go inside a building, off a hallway'); return R; }
        if (f >= shell.floors) { failItem('No floor here'); return R; }
        if (s.hall[f][i] || D.unitAt[f][i] || D.elevAt[i] || D.stairAt[i] || D.roomAt[f][i]) { failItem('Needs an empty cell beside a hallway (not on it)'); return R; }
        if (s.hall[f][i] === 2) { failItem('Hallway under construction here'); return R; }
        if (!DIRS.some(([dx, dy]) => this.inb(x + dx, y + dy) && s.hall[f][this.idx(x + dx, y + dy)] === 1)) { failItem('The restroom door must open onto a hallway'); return R; }
        if (shell.cstate === 'construction') R.waitShell = shell.id;
        if (!D.water.has(sh)) inc('Building has no water service - add a Water Service hookup');
        R.cost = T.cost; R.dur = 1080; R.count = 1; R.opex = OPEX.restroom;
        R.creates.push({ type: 'restroom', x, y, f, cond: 1, dirt: 0 });
        return R;
      }
      case 'fountain': {
        const sh = D.shellAt[i];
        if (!sh || s.hall[f][i] !== 1) { failItem('Fountains go on a built hallway'); return R; }
        if (atHere.some((o) => o.type === 'fountain' || o.type === 'corral')) { failItem('Something is already here'); return R; }
        if (!D.water.has(sh)) inc('Building has no water service - add a Water Service hookup');
        R.cost = T.cost; R.dur = 240; R.count = 1; R.opex = OPEX.fountain;
        R.creates.push({ type: 'fountain', x, y, f, cond: 1 });
        return R;
      }
      case 'light': case 'camera': {
        if (!this.inParcel(x, y)) { failItem('Outside the property line'); return R; }
        const sh = D.shellAt[i];
        if (sh) { const shell = s.objects[sh]; if (f >= shell.floors) { failItem('No floor here'); return R; } if (D.unitAt[f][i]) { failItem('Mount it in a hallway, not inside a unit'); return R; } }
        else if (f > 0) { failItem('Exterior fixtures go on the ground level'); return R; }
        else if (D.solid[i] && !atHere.some((o) => o.type === 'unit' || o.type === 'office')) { failItem('Blocked'); return R; }
        if (atHere.some((o) => o.type === a.tool)) { failItem('Already one here'); return R; }
        R.cost = T.cost; R.dur = 120; R.count = 1; R.opex = a.tool === 'light' ? OPEX.light : OPEX.camera;
        R.creates.push({ type: a.tool, x, y, f: sh ? f : 0, cond: 1 });
        return R;
      }
      case 'keypad': {
        const door = this.objs('door').find((d) => (d.x === x && d.y === y) || (d.x + d.dir[0] === x && d.y + d.dir[1] === y));
        if (!door) { failItem('Tap a building door'); return R; }
        if (door.keypad) { failItem('This door already has a keypad'); return R; }
        R.cost = T.cost; R.dur = 120; R.count = 1; R.opex = OPEX.keypad;
        R.creates.push({ type: 'keypadUpgrade', door: door.id });
        return R;
      }
      case 'hvac': {
        if (!this.inParcel(x, y) || !this.cellFree(i) || (D.at.get(i) || []).length) { failItem('Blocked'); return R; }
        const g = this.groundAt(i); if (g !== G.GRASS && g !== G.CONCRETE) { failItem('HVAC pads go on open ground beside a building'); return R; }
        const adj = DIRS.map(([dx, dy]) => this.inb(x + dx, y + dy) && D.shellAt[this.idx(x + dx, y + dy)]).find((v) => v);
        if (!adj) { failItem('HVAC must sit directly beside a building'); return R; }
        R.cost = T.cost; R.dur = 720; R.count = 1; R.opex = OPEX.hvacPlant;
        R.creates.push({ type: 'hvac', x, y, w: 1, h: 1, f: 0, serves: adj, cond: 1 });
        return R;
      }
      case 'corral': {
        if (!Number.isInteger(x) || !Number.isInteger(y) || !this.inParcel(x, y)) { failItem('Outside the property line'); return R; }
        const walkable = D.walk[f][i] || (f === 0 && !D.shellAt[i] && PED_GROUND.has(this.groundAt(i)) && this.cellFree(i));
        if (!walkable) { failItem('Corrals go on a walkway, loading pad or hallway'); return R; }
        if (atHere.some((o) => o.type === 'corral')) { failItem('Already a corral here'); return R; }
        R.cost = T.cost; R.dur = 60; R.count = 1;
        R.creates.push({ type: 'corral', x, y, f: D.shellAt[i] ? f : 0, target: 3 });
        return R;
      }
      case 'demolish': {
        const priorities={light:0,camera:0,unitLight:0,corral:1,door:2,unit:3,office:4,shell:5};
        const candidate=atHere.filter(o=>o&&o.type!=='unitLight').sort((p,q)=>(priorities[p.type]??2)-(priorities[q.type]??2))[0];
        const shell=D.shellAt[i]&&s.objects[D.shellAt[i]];
        // D3: viewing a numbered floor, a completed hallway cell with nothing on it is the exact target;
        // the whole building stays reachable from the building panel (and from the exterior view).
        const hallCell=a.floorView&&shell&&!candidate&&s.hall[f]?.[i]===1&&!D.elevAt[i]&&!D.stairAt[i];
        const target=a.removalTarget || (a.targetId!=null ? Number(a.targetId) : candidate?.id ?? (hallCell ? {kind:'surface',x,y,f,layer:'hall'} : shell?.id) ?? {kind:'surface',x,y,f,layer:D.shellAt[i]?'hall':'ground'});
        const operation=this.placeableRemoval(target);
        R.operation=operation; R.target=operation.target?.id; R.label='Remove '+operation.name;
        R.cost=operation.cost;R.count=1;R.dur=0;R.items=operation.items?.length?operation.items:R.items;
        if(operation.classification==='blocked'){failItem(operation.prerequisites[0]);return R;}
        R.missing.push(...operation.effects);R.warn=operation.effects.length>1?[...operation.effects]:[];
        return R;
      }
    }

    return R;
  }
  // GAT-11: a driving route from the street, through the public lot, to the approach of a gate at (gx, row).
  streetDriveTo(gx, row, tiles = []) {
    const s = this.s, D = this.D, p = s.parcel, planned = new Map(tiles.filter(t => t.k === 'ground').map(t => [t.i, t.v]));
    const drive = (x, y) => { if (x < p.x0 || x > p.x1 || y <= row || y > p.y1) return false; const i = this.idx(x, y); return !D.solid[i] && VEH_GROUND.has(planned.get(i) ?? D.pendingGround.get(i) ?? s.ground[i]); };
    const seen = new Set(), q = [];
    for (let x = p.x0; x <= p.x1; x++) if (drive(x, p.y1)) { seen.add(this.idx(x, p.y1)); q.push([x, p.y1]); }
    for (let k = 0; k < q.length; k++) {
      const [x, y] = q[k];
      if (y === row + 1 && Math.abs(x - gx) <= 1) return true;
      for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy, j = this.idx(nx, ny); if (!seen.has(j) && drive(nx, ny)) { seen.add(j); q.push([nx, ny]); } }
    }
    return false;
  }
  // VT-01: the tutorial's two coached interior-unit placements (Act III climate units, Act IV Beat 13 upstairs unit) end
  // in a step that waits for the unit to open. In a secured yard a door facing no hallway is otherwise amber unfinished
  // construction that can never open by itself, so while one of those beats is current it is refused (red), as on classic
  // lots. Everywhere else (free play, scenarios, sandbox, a graduated Maple, every other beat) the secured-yard rule stands.
  coachedDoorRule() { const t = this.s.tut; return this.s.mode === 'tutorial' && !!t?.on && !t.done && (t.beatId === 'climate' || t.beatId === 'vertical'); }
  planUnits(a, R, bad, inc) {
    const s = this.s, D = this.D, T = TOOLS[a.tool], f = T.access === 'drive' ? 0 : (a.f || 0);
    const size = SIZES[T.size];
    const sz = s.secure && T.access === 'drive' && a.wideFace ? { ...size, w:size.d, d:size.w } : size; const dx = a.b.x - a.a.x, dy = a.b.y - a.a.y;
    const turn = Number.isInteger(a.rotation) ? ((a.rotation % 4)+4)%4 : null;
    const axisX = turn !== null ? turn % 2 === 0 : a.axis ? a.axis === 'x' : Math.abs(dx) >= Math.abs(dy);
    const len = (axisX ? Math.abs(dx) : Math.abs(dy)) + 1;
    const n = Math.max(1, Math.floor(len / sz.w));
    const step = axisX ? Math.sign(dx) || 1 : Math.sign(dy) || 1;
    const climate = T.access === 'interior' && !!a.climate;
    // two orientations: door on -perp side or +perp side of the drag line
    const build = (sideSign) => {
      const units = [];
      for (let k = 0; k < n; k++) {
        const along = (axisX ? a.a.x : a.a.y) + (step > 0 ? k * sz.w : -(k + 1) * sz.w + 1);
        let ux, uy, uw, uh, dir;
        if (axisX) { uw = sz.w; uh = sz.d; ux = along; uy = sideSign < 0 ? a.a.y : a.a.y - sz.d + 1; dir = [0, sideSign]; }
        else { uw = sz.d; uh = sz.w; uy = along; ux = sideSign < 0 ? a.a.x : a.a.x - sz.d + 1; dir = [sideSign, 0]; }
        units.push({ x: ux, y: uy, w: uw, h: uh, dir, f });
      }
      return units;
    };
    const frontScore = (units) => units.reduce((acc, u) => acc + this.unitFront({ ...u }).filter((c) => {
      const i = this.idx(c.x, c.y);
      return T.access === 'drive' ? VEH_GROUND.has(this.groundAt(i)) : !!s.hall[f][i];
    }).length, 0);
    const A = build(-1), B = build(1);
    let units = frontScore(B) > frontScore(A) ? B : A;
    if (a.flip) units = units === A ? B : A;
    // Explicit rotation anchors the footprint at the touched corner. Never move
    // it to the opposite side of the finger to guess an access direction.
    if (turn !== null) {
      // The touched cell sits on the door edge; the row grows from it in the drag direction.
      const dir = [[0,-1],[1,0],[0,1],[-1,0]][turn];
      units = Array.from({length:n}, (_,k) => {
        const along = (axisX ? a.a.x : a.a.y) + (step > 0 ? k * sz.w : -(k + 1) * sz.w + 1);
        const perp = (axisX ? a.a.y : a.a.x) - ((axisX ? dir[1] : dir[0]) > 0 ? sz.d - 1 : 0);
        return axisX ? {x:along, y:perp, w:sz.w, h:sz.d, dir:[...dir], f} : {x:perp, y:along, w:sz.d, h:sz.w, dir:[...dir], f};
      });
    }
    let anyBad = false;
    for (const u of units) {
      let ok = true;
      for (let y = u.y; y < u.y + u.h; y++) for (let x = u.x; x < u.x + u.w; x++) {
        R.items.push({ x, y, f, ok: true, unit: true });
        const it = R.items[R.items.length - 1];
        if (!this.inb(x, y)) { it.ok = false; ok = false; bad('Off the map'); continue; }
        const i = this.idx(x, y);
        if (T.access === 'drive') {
          if (!this.inParcel(x, y)) { it.ok = false; ok = false; bad('Outside the property line'); continue; }
          if (!this.cellFree(i) || (D.at.get(i) || []).length) { it.ok = false; ok = false; bad('Blocked: overlaps another structure'); continue; }
          const g = this.groundAt(i); if (g !== G.GRASS && g !== G.CONCRETE) { it.ok = false; ok = false; bad('Blocked: would sit on a drive aisle'); continue; }
        } else {
          const sh = D.shellAt[i]; const shell = sh && s.objects[sh];
          if (!shell) { it.ok = false; ok = false; bad('Interior units must be inside a building'); continue; }
          if (shell.cstate === 'construction') R.waitShell = shell.id;
          if (f >= shell.floors) { it.ok = false; ok = false; bad('This building has no floor ' + (f + 1)); continue; }
          if (s.hall[f][i] || D.unitAt[f][i] || D.elevAt[i] || D.stairAt[i] || D.roomAt[f][i]) { it.ok = false; ok = false; bad('Blocked: overlaps a hallway, unit, elevator, stairwell or restroom'); continue; }
          if (units[0] && D.shellAt[this.idx(units[0].x, units[0].y)] !== sh) { it.ok = false; ok = false; bad('Row spans two buildings'); }
        }
      }
      const fronts = this.unitFront(u);
      // UNT-7 (SL-1 §3.3): storage only inside the secured yard.
      const pub = (c) => secureSide(this, c.x, c.y) === 'public';
      const cells = []; for (let yy = u.y; yy < u.y + u.h; yy++) for (let xx = u.x; xx < u.x + u.w; xx++) cells.push({ x: xx, y: yy });
      if (cells.some(pub) || fronts.some(pub)) { ok = false; bad('Storage units go inside the secured yard.'); }
      if (T.access === 'interior') {
        if (!fronts.some((c) => s.hall[f][this.idx(c.x, c.y)])) {
          if (s.secure && !this.coachedDoorRule()) inc('Install a hallway at the unit door before opening.');
          else { ok = false; bad('Unit door must face a hallway (build the hallway first)'); }
        }
      } else if (!fronts.some((c) => VEH_GROUND.has(this.groundAt(this.idx(c.x, c.y))))) inc('Door faces no drive aisle yet');
      u.ok = ok; if (!ok) anyBad = true;
    }
    R.count = units.length;
    const unitCost = T.cost * (climate ? CLIMATE_COST_MULT : 1);
    R.cost = Math.round(unitCost * units.length);
    // CT-01: base price per unit, and the climate construction premium as the exact remainder of the rounded quote.
    R.price = [{ k: 'units', n: units.length, each: T.cost, amt: T.cost * units.length }];
    if (climate) R.price.push({ k: 'climate', pct: Math.round((CLIMATE_COST_MULT - 1) * 100), amt: R.cost - T.cost * units.length });
    R.dur = 240 + 110 * units.length * (sz.sqft / 50) ** 0.5;
    R.opex = OPEX.perUnit * units.length + (climate ? OPEX.hvacPerClimateCell * sz.sqft / 25 * units.length : 0);
    R.units = units; R.label = `${units.length} x ${climate ? 'Climate ' : ''}${T.name}`;
    R.sqft = sz.sqft * units.length;
    R.doorDir = units[0] && units[0].dir;
    if (!anyBad && T.access === 'interior') {
      const sh = D.shellAt[this.idx(units[0].x, units[0].y)];
      if (f > 0 && !this.objs('elevator').some((e) => D.shellAt[this.idx(e.x, e.y)] === sh)) inc('Floor '+(f+1)+' has no elevator connection');
      for (const u of units) {
        const fronts = this.unitFront(u);
        const fc = fronts.find(c => s.hall[f][this.idx(c.x, c.y)] === 1) || fronts[0];
        const routeIssue = fc && this.interiorRouteIssue(u, fc);
        if (routeIssue) inc(routeIssue);
      }
      const dark = units.some((u) => { const c = this.unitFront(u).find((c) => s.hall[f][this.idx(c.x, c.y)] === 1); return c && D.lit[f][this.idx(c.x, c.y)] < 0.5; });
      if (dark) inc('Hallway is dark - add a light');
      if (climate) { const hv = D.hvac[sh]; const need = units.length * sz.sqft / 25; if (!hv || hv.cap <= 0) inc('Climate zone has no HVAC capacity'); else if (hv.load + need > hv.cap) inc('HVAC capacity would be exceeded'); }
      if (!this.objs('door').some((d) => D.shellAt[this.idx(d.x, d.y)] === sh)) inc('Building has no entrance door');
    }
    for (const u of units) R.creates.push({ type: 'unit', x: u.x, y: u.y, w: u.w, h: u.h, dir: u.dir, f, size: T.size, access: T.access, env: climate ? 'climate' : 'std' });
    addUpgrades(this,a,R,units);
    return R;
  }

  // ============================================================ ACTIONS
  dispatch(a) {
    this.ensure();
    const fn = this['act_' + a.type];
    if (!fn) return { ok: false, msg: 'Unknown action ' + a.type };
    const track = isComeback(this.s) && ['build', 'renovate'].includes(a.type);
    const before = track ? new Set(Object.keys(this.s.objects)) : null;
    const dPre = this.decisionHook(a); // GP-12B: does this action answer an open management decision?
    const r = fn.call(this, a) || { ok: true };
    this.ensure();
    if (dPre) decisionAfter(this, dPre, a, r);
    if (track && r.ok) {
      const added=Object.keys(this.s.objects).filter(id => !before.has(id)).map(Number);
      mapComebackReplacements(this, added);
      if(a.type==='build') {
        const units=added.filter(id=>this.s.objects[id].type==='unit');
        if(units.length)yardFocus(this,units,{append:true,label:this.s.orders.find(o=>o.id===r.order)?.label||'New spaces'});
      }
    }
    { const was = this.s.scenario?.status; checkComeback(this); ensureScenarioResult(this, was); }
    reconcileProject(this);
    updateYardLoop(this);
    return r;
  }
  verticalPlan(id,options) { return verticalPlan(this,id,options); }
  act_verticalUpgrade(a) { return beginVertical(this,a); }
  act_expandOffice(a) { return expandOffice(this, a); }
  act_speed(a) { this.s.speed = a.v; this.emit('speed', { v: a.v }); return { ok: true }; }
  // CT-01: the amount Confirm charges for a construction plan (the planner's quote, plus the rush premium when rush
  // contractors apply). act_build uses exactly this, so the review can show the same total the player pays.
  payable(R, a = {}) {
    const rush = !!a.rush && (this.s.coTier || 1) >= 2 && !this.instantOn();
    const total = rush ? Math.round(R.cost * 1.25) : R.cost;
    return { rush, quote: R.cost, premium: total - R.cost, total, charged: this.s.creative ? 0 : total };
  }
  act_build(a) {
    if (a.projectKey && (!matchesProject(a, a.projectKey) || !projectOffers(this).some(p => p.key === a.projectKey))) return { ok: false, msg: 'That project has changed. Review the yard again.' };
    const s = this.s, R = this.plan(a);
    if (a.tool === 'demolish' && (a.targetId != null || a.removalTarget || R.status !== 'invalid') && (typeof a.quoteStamp !== 'string' || R.operation?.stamp !== a.quoteStamp)) { this.emit('refuse'); return { ok: false, msg: 'Removal review changed. Review the exact asset, cost and consequences again.' }; }
    if (R.status === 'invalid') { this.emit('refuse'); return { ok: false, msg: R.reasons[0] }; }
    if(R.upgrades && (a.lighting&&a.lighting!=='none'||a.outsideCameras) && a.upgradeStamp!==R.upgradeStamp)return {ok:false,msg:'Fixture package changed. Review positions and cost before confirming.'};
    if (a.tool === 'demolish') {
      if (!this.unlimited() && s.cash < R.cost) { this.emit('refuse'); return { ok: false, msg: `Not enough cash (${Math.round(R.cost).toLocaleString()} needed)` }; }
      return this.demolish(R);
    }
    const pay = this.payable(R, a); if (pay.rush) { R.cost = pay.total; R.dur = R.dur * 0.5; }
    if (!this.unlimited() && s.cash < R.cost) { this.emit('refuse'); return { ok: false, msg: `Not enough cash (${Math.round(R.cost).toLocaleString()} needed)` }; }
    const capacity=numberCapacity(s,R.creates);if(!capacity.ok)return capacity;
    const newFloors = R.creates.find(o => o.type === 'shell')?.floors;
    if (newFloors > 2) { ensureFloors(s,newFloors); s.floorModelVersion=1; }
    reserveNumbers(s,R.creates);
    const ord = { id: this.id(), label: R.label, tool: a.tool, cost: R.cost, dur: Math.max(30, Math.round(R.dur)), prog: 0, st: 'construction', objs: [], tiles: R.tiles, t0: s.t, cells: R.items.filter((it) => !it.skip).map((it) => ({ x: it.x, y: it.y, f: it.f })) };
    if (!s.creative) this.money(-R.cost, 'capex', R.label);
    if (R.waitShell) ord.waitShell = R.waitShell;
    if (R.lineMove) {
      // SL-1 §2: confirming the first gate sets (or moves) the security line. A front-row line on a
      // lot that never had one stays implicit, exactly as before SL-1 (gates alone define L = y1).
      const { to, from } = R.lineMove;
      if (!(s.secLine == null && from == null && to === s.parcel.y1)) { ord.prevSecLine = from ?? null; s.secLine = to; }
    }
    const hostIds=[];
    for (const c of R.creates) {
      if (c.type === 'keypadUpgrade') { const d = s.objects[c.door]; d.keypad = 'pending'; d.keypadOrder = ord.id; ord.keypadDoor = d.id; continue; }
      const o = { id: this.id(), ...c, cstate: 'construction', order: ord.id, cond: c.cond ?? 1 };
      if(o.mount)o.mount={...o.mount,host:hostIds[o.mount.host]};
      if (o.type === 'unit') {
        hostIds.push(o.id);
        o.commercial = 'none'; o.lease = null;
        nameUnit(s,o,c.unitNumber);
      }
      if (o.type === 'corral') { o.name = this.corralName(o); }
      if (o.type === 'elevator') Object.assign(o, { pos: 0, tgt: null, door: 0, riders: [], q: Array.from({length:o.servedFloors?.length||2},()=>[]), cap: 4, trips: 0 });
      if (o.type === 'gate' && !s.secure) Object.assign(o, { open: 0 });
      s.objects[o.id] = o; if (o.type === 'gate') registerGateAccess(s, o); ord.objs.push(o.id);
    }
    for (const tl of R.tiles) if (tl.k === 'hall') s.hall[tl.f][tl.i] = 2;
    s.orders.push(ord);
    // A confirmed investment may acknowledge the actual inquiry, but it never
    // reserves a door, changes the shopper deadline, or creates extra demand.
    const inquiry=s.cr01?.pending;
    if(a.growthRequest&&inquiry?.id===a.growthRequest&&!inquiry.prospect.climate&&R.status==='valid'){
      const units=ord.objs.map(id=>s.objects[id]).filter(o=>o?.type==='unit');
      const account=s.customerAccounts?.[inquiry.accountId];
      if(account?.leaseIds.some(id=>s.leases[id])&&units.length&&units.every(u=>u.size===inquiry.prospect.size&&u.env==='std')){
        customerHistory(account,this.day,'capacity_ordered',
          `Ordered ${units.length} additional ${inquiry.prospect.size} unit${units.length===1?'':'s'} (${units.map(u=>u.num).join(', ')}) after the inquiry. Not reserved.`,null,{orderId:ord.id});
      }
    }
    recordUnitBuild(this, ord, R.creates.some((c) => c.type === 'unit'));
    if (a.projectKey) startProject(this, a.projectKey, ord);
    if (s.lesson) s.lesson.built.push({ tool: a.tool, f: a.f || 0, id: ord.id }); else if (s.tut && s.tut.on) (s.tut.built || (s.tut.built = [])).push({ tool: a.tool, f: a.f || 0, id: ord.id });
    s.lastCommit = { order: ord.id, t: s.t };
    this.markDirty();
    this.emit('commit', { order: ord.id, cells: ord.cells });
    if (this.instantOn()) this.completeOrder(ord);
    return { ok: true, order: ord.id, msg: `${R.label} committed` };
  }
  corralName(o) {
    const n = this.objs('corral').length + 1;
    const nearLoad = DIRS.some(([dx, dy]) => this.s.ground[this.idx(o.x + dx, o.y + dy)] === G.LOADING);
    return (o.f > 0 ? `Floor ${o.f + 1} Corral` : nearLoad ? 'Main Loading Corral' : 'Corral') + (n > 1 ? ' ' + n : '');
  }
  act_remove(a) {
    const q=this.placeableRemoval(a.target);
    if(typeof a.stamp!=='string'||a.stamp!==q.stamp)return {ok:false,msg:'Removal review changed. Review the exact asset, cost and consequences again.'};
    if(q.classification==='blocked')return {ok:false,msg:q.prerequisites[0]};
    if(!this.unlimited()&&this.s.cash<q.cost)return {ok:false,msg:'Not enough cash for removal.'};
    return this.commitRemoval(q);
  }
  commitRemoval(q) {
    if(q.cost)this.money(-q.cost,'capex','Demolition: '+q.name);
    noteUnitsRemoved(this,q.mutation.ids);
    const hadGate = !this.s.secure && !this.frontage() && Object.values(this.s.objects).some(o => o.type === 'gate'), keepLine = lineRow(this.s);
    applyRemovalState(this.s,q.mutation);
    // SL-1 §2: removing gates never moves the line (a legacy front line becomes explicit).
    if (hadGate && !Object.values(this.s.objects).some(o => o.type === 'gate') && !Number.isInteger(this.s.secLine)) this.s.secLine = keepLine;
    this.markDirty();this.emit('demolish',{x:q.target?.x,y:q.target?.y,f:q.target?.f||0});
    return {ok:true,msg:q.closeProperty?`Property closed; ${q.name} removed.`:`${q.name} removed${q.cost?' · '+(Math.round(q.cost*100)/100).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:q.cost%1?2:0}):''}.`,removed:q.mutation.ids};
  }
  demolish(R) { return this.commitRemoval(R.operation); }
  act_cancelOrder(a) {
    const s = this.s, ord = s.orders.find((o) => o.id === a.id);
    if (!ord || ord.st !== 'construction') return { ok: false, msg: 'Nothing to cancel' };
    if(ord.vertical)return cancelVertical(this,ord);
    const pavingDependents=s.orders.filter(o=>o.st==='construction'&&o.id>ord.id&&this.groundOrdersOverlap(ord,o));
    const undo = ord.t0 != null && s.t - ord.t0 <= 30; // any order placed in the last 30 game-minutes (the build preview promises this), not only the latest
    const refund = undo ? ord.cost : Math.round(ord.cost * (1 - ord.prog) * 0.6);
    if (!s.creative) this.money(refund, 'capex', (undo ? 'Undo: ' : 'Cancelled: ') + ord.label);
    dropUnitBuild(this, ord);
    for(const a of s.livingPlan?.alternatives||[])for(const r of a.orders)if(r.id===ord.id){r.status='cancelled';r.refund=s.creative?0:refund;}
    this.removeEquipment(new Set(ord.objs));
    // SL-1 §2 (GAT-10c): cancelling the order that set the line restores the previous line once no gate
    // remains, unless that would expose storage or enclose an office door built since; then the line stays.
    const lineOut = cancelLineOutcome(this, ord);
    if (lineOut?.action === 'restore') { if (lineOut.to == null) delete s.secLine; else s.secLine = lineOut.to; }
    if(ord.retrofit && s.objects[ord.retrofit]?.retrofitOrder===ord.id)delete s.objects[ord.retrofit].retrofitOrder;
    if(ord.retrofit)noteDevCancelled(this,ord,s.creative?0:refund); // PX-02D4 observational record
    if (ord.keypadDoor) { const d = s.objects[ord.keypadDoor]; if (d) { d.keypad = null; } }
    for (const tl of ord.tiles) if (tl.k === 'hall' && s.hall[tl.f][tl.i] === 2) s.hall[tl.f][tl.i] = 0;
    s.orders = s.orders.filter((o) => o !== ord);
    // dependent work inside a cancelled shell cannot be built on open ground
    let extra = 0, nDep = 0;
    const shellIds = new Set(ord.objs.filter((id) => !s.objects[id]));
    for (const dep of s.orders.filter((o) => o.st === 'construction' && ((o.waitShell && shellIds.has(o.waitShell)) || pavingDependents.includes(o)))) {
      const r = this.act_cancelOrder({ id: dep.id, cascade: true }); if (r.ok) { extra += r.refund || 0; nDep++; }
    }
    this.markDirty(); this.emit('cancel');
    const total = refund + extra;
    const notice = cancelLineNotice(lineOut, 'after');
    return { ok: true, refund, ...(notice ? { lineKept: lineOut.row } : {}), msg: `${undo ? 'Undone' : 'Cancelled'}${nDep ? ` (+${nDep} dependent order${nDep > 1 ? 's' : ''})` : ''} - refunded $${total.toLocaleString()}${notice ? '. ' + notice : ''}` };
  }
  cancelRefund(ord) {
    if(ord.vertical)return verticalRefund(this,ord);
    const s = this.s; const undo = ord.t0 != null && s.t - ord.t0 <= 30; // any order placed in the last 30 game-minutes (the build preview promises this), not only the latest
    return { undo, refund: undo ? ord.cost : Math.round(ord.cost * (1 - ord.prog) * 0.6) };
  }
  groundOrdersOverlap(a,b) {
    const cells=new Set(a.tiles.filter(t=>t.k==='ground').map(t=>t.i));
    return cells.size>0 && b.tiles.some(t=>t.k==='ground'&&cells.has(t.i));
  }
  groundPredecessor(ord) {
    // Derived only: invalidate on build, completion, cancellation or restore.
    if (this._groundDepsV !== this.s.structV) {
      const active = this.s.orders.filter(o => o.st === 'construction');
      const cells = new Map(active.map(o => [o, new Set(o.tiles.filter(t => t.k === 'ground').map(t => t.i))]));
      const deps = new Map();
      for (const o of active) {
        const own = cells.get(o);
        deps.set(o.id, own.size ? active.find(p => p.id < o.id && [...cells.get(p)].some(i => own.has(i))) || null : null);
      }
      this._groundDeps = deps; this._groundDepsV = this.s.structV;
    }
    return this._groundDeps.get(ord.id) || null;
  }
  completeOrder(ord) {
    const s = this.s;
    if(ord.vertical)return;
    const completing = ord.st === 'construction';
    const secureTiles = ord.tiles.filter(t => t.k === 'secure');
    if (s.secure && secureTiles.length && this.securityImpact(secureTiles, ord.objs)) {
      this.act_cancelOrder({ id: ord.id });
      this.emit('refuse');
      return;
    }
    const reimburse = completing && !s.creative && ord.objs.some(id => ['unit','shell'].includes(s.objects[id]?.type));
    ord.st = 'done'; ord.prog = 1;
    for(const a of s.livingPlan?.alternatives||[])for(const r of a.orders)if(r.id===ord.id)r.status='done';
    if(ord.retrofit && s.objects[ord.retrofit]?.retrofitOrder===ord.id)delete s.objects[ord.retrofit].retrofitOrder;
    for (const tl of ord.tiles) {
      if (tl.k === 'ground') s.ground[tl.i] = tl.v;
      else if (tl.k === 'hall') s.hall[tl.f][tl.i] = 1;
      else if (tl.k === 'secure') s.secure[tl.i] = tl.v;
    }
    for (const id of ord.objs) {
      const o = s.objects[id]; if (!o) continue;
      if (o.type === 'unit') {
        o.cstate = 'built';
        if (s.companyGoalTracking) o.companyBuilt = true;
      }
      else o.cstate = 'operating';
    }
    if (ord.keypadDoor) { const d = s.objects[ord.keypadDoor]; if (d) { d.keypad = 'operating'; d.kcond = 1; } }
    this.markDirty(); this.rebuild();
    if (ord.tool === 'office') for (const st of s.staff) if (!s.agents.some((a) => a.sid === st.id)) this.spawnStaffAgent(st);
    const units = ord.objs.map((id) => s.objects[id]).filter((o) => o && o.type === 'unit');
    const before = s.companyGoalCredits?.construction || 0;
    if (reimburse) { spendCompanyGoalCredit(this, 'construction', ord.cost); noteBuildCredit(this, ord, before); }
    if (completing) recordFinishedImprovement(s, ord, before - (s.companyGoalCredits?.construction || 0));
    this.emit('complete', { order: ord.id, label: ord.label, cells: ord.cells, ready: units.filter((u) => u.cstate === 'ready').length, units: units.length });
    reconcileProject(this);
    if (ord.tool === 'hall' || ord.tool === 'aisle') { /* infra */ }
    s.orders = s.orders.filter((o) => o.st === 'construction' || s.t - o.t0 < 3 * MIN_PER_DAY);
  }
  autoOpenEnabled() {
    return true;
  }
  autoOpenReadyUnits(advancingMinute = false) {
    // Called only from ordinary advancing minutes, never load/rebuild/poll.
    if(!this.autoOpenEnabled()||!advancingMinute)return;
    this.ensure();
    if(this.objs('unit').some(u=>u.cstate==='ready'))this.act_commission({all:true,automatic:true});
  }
  act_commission(a) {
    const s = this.s; this.ensure();
    let targets = [];
    if (a.order) { const ord = s.orders.find((o) => o.id === a.order); targets = ord ? ord.objs.map((id) => s.objects[id]).filter(Boolean) : []; if (!targets.length) targets = this.objs('unit').filter((u) => u.order === a.order); } // finished orders are pruned after 3 days; the units keep their order id
    else if (a.unit) targets = [s.objects[a.unit]];
    else if (a.all) targets = this.objs('unit');
    const candidates=targets.filter(u=>u&&u.type==='unit'&&u.cstate==='ready').sort((a,b)=>a.id-b.id);
    targets=[];
    for(const u of candidates){
      // Opening changes HVAC load: refresh readiness before each subsequent unit.
      this.ensure();
      if(u.cstate!=='ready'||u.missing?.length)continue;
      u.cstate='operating';u.commercial='ready';targets.push(u);
      this.markDirty();this.rebuild();
    }
    if(!targets.length){this.emit('refuse');return {ok:false,msg:'Nothing is ready to open'};}
    reconcileProject(this);
    this.emit('commissioned', { automatic:!!a.automatic, propertyOpen:!!s.open, n: targets.length, x: targets[0].x, y: targets[0].y, f: targets[0].f || 0 });
    this.milestone('first_expansion');
    if (targets.some((u) => u.env === 'climate')) this.milestone('first_climate');
    if (targets.some((u) => u.f > 0)) this.milestone('first_upper');
    return { ok: true, msg: `${targets.length} unit${targets.length > 1 ? 's' : ''} opened - now rent-ready` };
  }
  act_open() {
    const miss = this.openingIssues();
    if (miss.length) { this.emit('refuse'); return { ok: false, msg: miss[0] }; }
    this.s.open = true; this.emit('opened'); if (this.hour < OFFICE_HOURS[1] - 1.5) this.genProspects(this.day, Math.max(0.35, (OFFICE_HOURS[1] - this.hour) / 10)); return { ok: true, msg: 'Open for business' };
  }
  accessNotices() { return this.s.secure ? accessNotices(this) : []; }
  foOfficeReach(office) {
    const i = this.idx(office.door.x, office.door.y);
    if (!this.D.walk[0][i]) return false;
    if (this.s.secure[i]) return this.D.dAccess.has(i);
    return this.publicVisitorBays(office).length > 0;
  }
  publicVisitorBays(office) {
    const {s,D}=this;
    const i=this.idx(office.door.x,office.door.y);
    if (!D.walk[0][i] || s.secure[i]) return [];
    const access=this.distField([i],n=>this.pedNbr(n));
    return [...access].filter(([j])=>D.publicDrive.has(j) && s.ground[j]===G.PARKING)
      .sort((a,b)=>a[1]-b[1]).map(([j])=>j);
  }
  publicBayForTrip(office, start, taken) {
    const neighbors = n => this.vehNbr(n,publicDrive).filter(j => !taken.has(j));
    const open = this.distField([start],neighbors);
    return this.publicVisitorBays(office).find(bay => {
      if (taken.has(bay) || !open.has(bay)) return false;
      // A visitor may park at the end of a single bay aisle. Keep a route
      // around that vehicle for every visitor already parked or bound there.
      const after = this.distField([start],n => neighbors(n).filter(j => j !== bay));
      return [...taken].every(reserved => this.vehNbr(reserved,publicDrive).some(n => after.has(n)));
    });
  }
  staffRouteLost(solids) {
    const office = this.objs('office').find(o => o.cstate === 'operating');
    if (!office?.door || !this.s.agents.some(a => a.kind === 'staff' && !a.hidden)) return null;
    const after = new Sim(structuredClone(this.s));
    after.rebuild(solids);
    return this.staffReturnLost(after, office);
  }
  staffReturnLost(after, office = this.objs('office').find(o => o.cstate === 'operating')) {
    if (!office?.door) return null;
    const end = this.idx(office.door.x, office.door.y);
    for (const a of this.s.agents) {
      if (a.hidden || a.kind !== 'staff') continue;
      const start = this.node(a.f || 0, Math.floor(a.x), Math.floor(a.y));
      if (this.pedPath(start,end,a) && !after.pedPath(start,end,a)) return 'This edit would strand an employee.';
    }
    return null;
  }
  securityImpact(tiles, completing = []) {
    const s = this.s;
    const changed = new Set(tiles.map(t => t.i));
    const here = o => this.idx(Math.floor(o.x), Math.floor(o.y));
    if ([...s.agents.filter(a => !a.hidden && a.f === 0), ...s.vehicles].some(o => changed.has(here(o))))
      return 'Wait for people and vehicles to clear the changed area.';
    if (!s.open && !s.agents.some(a => a.kind === 'staff' && !a.hidden) && !s.vehicles.length) return null;
    const copy = structuredClone(s);
    for (const t of tiles) copy.secure[t.i] = t.v;
    for (const id of completing) if (copy.objects[id]?.type === 'gate') copy.objects[id].cstate = 'operating';
    const after = new Sim(copy);
    for (const u of this.objs('unit')) if ((u.lease || ['ready', 'operating'].includes(u.cstate)) &&
      !u.blocked && !u.missing?.length && (after.obj(u.id)?.blocked || after.obj(u.id)?.missing?.length))
      return 'Keep access to existing rent-ready or leased units.';
    const office = this.objs('office').find(o => o.cstate === 'operating');
    if (office && this.foOfficeReach(office) && !after.foOfficeReach(office)) return 'Keep customer access to the operating office.';
    const stranded = this.staffReturnLost(after,office);
    if (stranded) return stranded;
    for (const v of s.vehicles) {
      if (v.path?.slice(Math.max(0, v.pi-1)).some(n => changed.has(n))) return 'Keep the route of every active vehicle.';
      if (this.D.exitReach.has(here(v)) && !after.D.exitReach.has(here(v))) return 'Keep an exit for every vehicle on site.';
    }
    return null;
  }
  openingIssues() {
    this.ensure(); const s = this.s, D = this.D, out = [];
    if (s.secure) {
      if (!this.routeGateIds().length) out.push('Connect an entry gate to the street');
      const office = this.objs('office').find(o => o.cstate === 'operating');
      if (!office) out.push('No operating office');
      else if (!this.foOfficeReach(office)) out.push('Connect the office to an accessible customer approach');
      if (!this.objs('unit').some(u => u.cstate === 'operating' && !u.blocked)) out.push('No operating rent-ready units');
      return out;
    }
    if (!D.gate || (hasPublicLot(this) && !this.routeGateIds().some(id => D.vehReach[this.gateApproach(this.obj(id))]))) out.push('Main gate is not connected to the street');
    const office = this.objs('office')[0];
    if (!office || office.cstate !== 'operating') out.push('No operating office');
    else if (this.frontage()) {
      const access=accessState(this,null,false);
      if(!access.staff) out.push('Office needs a secured staff passage into the yard.');
      if(!access.pedestrian || !access.parking) out.push('Office needs a public walk and driveable public parking.');
    } else if (office.generalPlacement) {
      out.push(...this.classicOfficeIssues(office));
    } else { const di = this.idx(office.door.x, office.door.y); if (!D.vehReach[di] && !(D.dAccess && D.dAccess.has(di))) out.push('Office door has no customer route - pave a walkway or parking in front of it'); }
    if (!this.objs('unit').some((u) => u.cstate === 'operating')) out.push('No operating rent-ready units');
    return out;
  }
  act_rescuePricing(a) { return chooseRescuePricing(this,a); }
  act_yardFocus(a) { return yardFocus(this,a.ids); }
  act_setRent(a) { const k = a.key; if (!(k in this.s.market.ask) || !Number.isFinite(Number(a.v))) return { ok: false }; this.s.market.ask[k] = clamp(Math.round(a.v), 10, 2000); return { ok: true }; }
  // ---------------------------------------------------------------- existing-tenant rent reviews (GDD §34)
  rentReviewCands(key) {
    const s = this.s, ask = s.market.ask[key];
    return Object.values(s.leases).filter((L) => {
      const u = s.objects[L.unit]; if (!u || productKey(u.size, u.env) !== key || L.status !== 'current' || L.rentNotice || (L.holdUntil && L.holdUntil > s.t)) return false;
      const since = Math.max(L.start != null ? (L.start - 1) * MIN_PER_DAY : -1e9, L.incT ?? -1e9);
      return s.t - since >= 180 * MIN_PER_DAY && L.rent < this.askFor(u); // GP-11 D + refurbishment: capped at unit asking rent
    });
  }
  rentReviewPreview(key, pct) {
    const ask = this.s.market.ask[key];
    if (!Number.isFinite(ask)) return { n: 0, delta: 0 };
    const cap = (L) => this.askFor(this.s.objects[L.unit]);
    const c = this.rentReviewCands(key).filter(L => Math.round(Math.min(Math.round(L.rent * (1 + pct)), cap(L))) > Math.round(L.rent));
    return { n: c.length, delta: c.reduce((a, L) => a + Math.min(Math.round(L.rent * (1 + pct)), cap(L)) - L.rent, 0) };
  }
  // Notice is per lease. Existing rent, receivables, and increase consequences stay unchanged until a due bill.
  act_rentReview(a) {
    const no = houseBlocks(this, { type: 'rentReview' }); if (no) return { ok: false, msg: no };
    const s = this.s, pct = clamp(Number(a.pct) || 0, 0.01, 0.15), ask = s.market.ask[a.key];
    if (!Number.isFinite(ask)) return { ok: false };
    const cap = (L) => this.askFor(s.objects[L.unit]);
    const c = this.rentReviewCands(a.key).filter(L => Math.round(Math.min(Math.round(L.rent * (1 + pct)), cap(L))) > Math.round(L.rent));
    if (!c.length) { this.emit('refuse'); return { ok: false, msg: 'No eligible tenants with a positive rent increase' }; }
    let delta = 0;
    for (const L of c) {
      const nr = Math.min(Math.round(L.rent * (1 + pct)), cap(L));
      delta += this.issueRentNotice(L, nr, pct);
    }
    if (s.pp) ppNote(this, 'noticeOwner', { n: c.length, v: delta, p: Math.round(pct * 100), key: a.key }); // PX-02D3 observed outcome (opt-in only)
    this.emit('rent_review', { n: c.length, delta });
    return { ok: true, msg: `${c.length} tenant${c.length > 1 ? 's' : ''} notified of +$${delta.toLocaleString()}/mo, effective on each lease's first eligible bill after 30 full days.` };
  }
  // The first bill at least 30 complete 24-hour days after now (financial batch at 7:00 game time).
  noticeEffectiveDay(L) {
    let effectiveDay = L.nextBill;
    while (financialTime(effectiveDay) < this.s.t + 30 * MIN_PER_DAY) effectiveDay += BILLING_CYCLE_DAYS;
    return effectiveDay;
  }
  // PX-02D3: the one per-lease notice primitive shared by the manual batch and the delegated policy.
  // Issuing changes no rent or receivable. pct is the increase used for satisfaction when it takes effect.
  issueRentNotice(L, nr, pct, extra = null) {
    const s = this.s, effectiveDay = this.noticeEffectiveDay(L);
    L.rentNotice = { rent: nr, previousRent: L.rent, issuedAt: s.t, effectiveDay, expiresDay: effectiveDay + 60, pct, valueHit: 0.1 / Math.max(1, Object.keys(s.leases).length), asked: false, ...(extra || {}) };
    adminRecord(this, `rentnotice:${L.id}:${s.t}`, 'rentnotice', ADMIN_MINUTES.rentnotice, { subject: L.id }); // OCS-07A
    if (nr > L.rent) lgRentRaised(this);
    return nr - L.rent;
  }
  // The expiry day's billing opportunity is valid. No back charges, duplicate application, or auto-reissue.
  applyRentNotice(L, day) {
    const N = L.rentNotice;
    if (!N) return;
    if (day > N.expiresDay) { delete L.rentNotice; this.dropConvo('rate' + L.id); if (this.s.pp) ppNote(this, 'expired', { l: L.id }); return; }
    if (L.status === 'current' && day >= N.effectiveDay && day >= L.nextBill && financialTime(day) >= N.issuedAt + 30 * MIN_PER_DAY) {
      const old = L.rent;
      if (N.rent > old) {
        L.prevRent = old; L.rent = N.rent; L.incT = this.s.t; L.asked = true; // Complaint was offered during notice.
        const tn = this.s.tenants[L.tenant]; if (tn) {
          const before=tn.sat;
          tn.sat = clamp(tn.sat - N.pct * 1.6, 0, 1);
          outcome(this,L,before,'Rent rose from $'+old+' to $'+L.rent);
        }
        this.s.exp.value = clamp(this.s.exp.value - N.valueHit, 0, 1);
        this.emit('rent_effective', { lease: L.id, delta: N.rent - old });
        if (this.s.pp) ppNote(this, 'effective', { l: L.id, v: N.rent - old, by: N.by || 'owner' });
      }
      delete L.rentNotice;
    } else if (day >= N.expiresDay) { delete L.rentNotice; this.dropConvo('rate' + L.id); if (this.s.pp) ppNote(this, 'expired', { l: L.id }); }
  }
  // ---------------------------------------------------------------- Manager automation (GDD §46.3)
  hasManager() { return this.s.staff.some((x) => x.role === 'manager'); }
  mgr(msg, extra = {}) { const s = this.s; s.mgrLog.unshift({ t: s.t, msg, ...extra }); s.mgrLog.length = Math.min(s.mgrLog.length, 20); this.emit('manager', { msg, ...extra }); }
  managerTick() {
    const s = this.s;
    const h = this.hour; if (h < OFFICE_HOURS[0] || h >= OFFICE_HOURS[1]) return;
    const reserve = (c) => this.unlimited() || this.financialPosition({ spend: c }).available >= 0;
    const bands = s.pp ? bandsOn(this) : s.policies.managerBands !== false, strat = s.pp ? activeStrategy(this) : null; // PX-02D3
    for (const r of Object.values(s.adminWork?.recs || {})) {
      if (r.state !== 'pending') continue;
      if (r.kind === 'vendor' && (s.policies.managerVendor === false || !s.tasks.some(t => t.id === r.subject && !t.vendor))) closePendingAdmin(this, r.key);
      if (r.kind === 'cart' && (s.policies.managerCarts === false || !s.objects[r.subject] || this.cartsAt(r.subject).length)) closePendingAdmin(this, r.key);
      if (r.kind === 'band' && !bands) closePendingAdmin(this, r.key);
      if (r.kind === 'tenantreview' && (!s.pp || !s.pp.cur || s.pp.cur.key !== r.key)) closePendingAdmin(this, r.key);
      if (r.kind === 'convo' && !s.convos.some(c => c.id === r.subject && !c.ownerReview)) closePendingAdmin(this, r.key);
    }
    if (!this.hasManager()) return;
    // 1. escalate stalled repairs to vendors. Finished eligible units open automatically for every player.
    const hasTech = s.staff.some((x) => x.role === 'tech');
    for (const t of s.policies.managerVendor === false ? [] : s.tasks) {
      if (t.assigned || t.vendor || (t.type !== 'repair')) continue;
      const age = s.t - t.created, complex = t.need === 'repair_complex';
      if ((complex && (!hasTech ? age > 90 : age > 360)) || (t.pri >= 2 && age > 240)) {
        const cost = complex ? 650 : 250; if (!reserve(cost)) continue;
        const key = `vendor:${t.id}`;
        const worker = availableDelegate(this, 'manager', ADMIN_MINUTES.vendor);
        if (!worker) { pendingAdmin(this, key, 'vendor', t.id, t.label); continue; }
        const r = asActor(this, worker, () => this.act_callVendor({ task: t.id }));
        if (r.ok) this.mgr(`Called a vendor: ${t.label} ($${cost})`);
      }
    }
    // 3. keep carts stocked
    for (const c of s.policies.managerCarts === false ? [] : this.objs('corral')) {
      if (c.cstate !== 'operating' || this.cartsAt(c.id).length || (c.mgrBuy && s.t - c.mgrBuy < MIN_PER_DAY)) continue;
      const homed = s.carts.filter((x) => x.home === c.id && x.st !== 'damaged').length;
      if (homed >= (c.target || 2) || !reserve(CART_COST)) continue;
      const key = `cart:${c.id}:${c.mgrBuy ?? 0}`;
      const worker = availableDelegate(this, 'manager', POLICY_MINUTES.cart);
      if (!worker) { pendingAdmin(this, key, 'cart', c.id, 'Restock carts'); continue; }
      const r = this.act_buyCarts({ corral: c.id, n: 1 });
      if (r.ok) {
        asActor(this, worker, () => adminRecord(this, key, 'cart', POLICY_MINUTES.cart, { subject: c.id }));
        c.mgrBuy = s.t;
        this.mgr(`Bought a cart for ${c.name}`);
      }
    }
    // 4. monthly rent bands per product
    const day = dayOf(s.t);
    const dueBand = Math.floor(h) === 9 && day % 30 === 0 && s.mgrBand !== day;
    const waitingBands = Object.values(s.adminWork?.recs || {}).filter(r => r.kind === 'band' && r.state === 'pending');
    if (bands && (dueBand || waitingBands.length)) {
      const changes = [];
      if (dueBand) s.mgrBand = day;
      const by = {}; for (const u of this.objs('unit')) if (u.cstate === 'operating') { const k = productKey(u.size, u.env); (by[k] ||= { n: 0, occ: 0 }).n++; if (u.lease) by[k].occ++; }
      for (const row of waitingBands) if (!by[row.subject]) closePendingAdmin(this, row.key);
      for (const [k, v] of Object.entries(by)) {
        const pending = waitingBands.find(r => r.subject === k);
        if (!dueBand && !pending) continue;
        if (v.n < 2) { if (pending) closePendingAdmin(this, pending.key); continue; }
        const key = pending?.key ?? `band:${day}:${k}`;
        const occ = v.occ / v.n, [sz, env] = k.split('|');
        const mk = this.marketRent({ size: sz, env }), cur = s.market.ask[k];
        let nv = cur, why = null;
        if (strat) ({ nv, reason: why } = delegatedBand(this, k, v)); // PX-02D3: the chosen posture replaces the legacy band, same cadence and minutes
        else if (occ >= 0.92) nv = Math.min(Math.round(cur * 1.03 / 5) * 5, Math.round(mk * 1.3));
        else if (occ < 0.75) nv = Math.max(Math.round(cur * 0.97 / 5) * 5, Math.round(mk * 0.8));
        if (nv === cur) { if (pending) closePendingAdmin(this, key); continue; }
        const worker = availableDelegate(this, 'manager', POLICY_MINUTES.band);
        if (!worker) { pendingAdmin(this, key, 'band', k, 'Review new-tenant rent'); continue; }
        asActor(this, worker, () => adminRecord(this, key, 'band', POLICY_MINUTES.band, { subject: k }));
        if (nv !== cur) { s.market.ask[k] = nv; this.mgr(`${nv > cur ? 'Raised' : 'Lowered'} ${sz} ${env === 'climate' ? 'climate ' : ''}new-tenant rent to $${nv} (${Math.round(occ * 100)}% occupied)`); if (strat) { changes.push({ k, from: cur, to: nv, why }); ppNote(this, 'ask', { key: k, from: cur, to: nv, by: 'manager' }); } }
      }
      if (strat && dueBand) strat.price = { day, by: 'manager', mode: strat.mode, changes, waiting: Object.values(s.adminWork?.recs || {}).filter(r => r.kind === 'band' && r.state === 'pending').length };
      else if (strat && changes.length) strat.price = { ...(strat.price || { day }), changes: [...(strat.price?.changes || []), ...changes], waiting: Object.values(s.adminWork?.recs || {}).filter(r => r.kind === 'band' && r.state === 'pending').length };
    }
    if (s.pp) policyReviewTick(this); // PX-02D3 standing existing-tenant review (opt-in only)
    this.opsRound(); // GP-08 daily round (9 AM and 2 PM): acts on today's priorities inside its remit
  }
  // ---------------------------------------------------------------- PX-02D3 player actions (validated; refusals change nothing)
  act_pricePlan(a) { // apply the previewed new-tenant price changes now (the player's own decision)
    if (!policyScope(this).ok) return { ok: false, msg: 'Pricing strategies are not available here.' };
    if (!STRATEGY_IDS.includes(a.mode) || a.mode === 'manual' || !Array.isArray(a.changes) || a.changes.length > 64) return { ok: false, msg: 'Invalid pricing plan.' };
    const plan = strategyPlan(this, a.mode), want = JSON.stringify(plan.changes), got = JSON.stringify(a.changes.map(c => ({ k: c?.k, from: c?.from, to: c?.to })));
    if (want !== got) return { ok: false, stale: true, msg: 'Prices or property conditions changed since the preview. Review again.' };
    const P = ensurePP(this); P.mode = a.mode;
    for (const c of plan.changes) { this.s.market.ask[c.k] = clamp(Math.round(c.to), 10, 2000); ppNote(this, 'ask', { key: c.k, from: c.from, to: c.to, by: 'owner' }); }
    P.price = { day: this.day, by: 'owner', mode: a.mode, changes: plan.changes.map(c => ({ ...c, why: plan.rows.find(r => r.k === c.k).d.reason })), waiting: 0 };
    return { ok: true, msg: plan.changes.length ? `${plan.changes.length} new-tenant price${plan.changes.length > 1 ? 's' : ''} updated. Existing tenants keep their rent.` : `${STRATEGIES[a.mode].label} chosen. No price change needed today.` };
  }
  act_pricePolicy(a) { // choose the property's pricing posture and who carries out the monthly review
    if (!policyScope(this).ok) return { ok: false, msg: 'Pricing strategies are not available here.' };
    if (!STRATEGY_IDS.includes(a.mode) || typeof a.delegate !== 'boolean') return { ok: false, msg: 'Invalid pricing setting.' };
    if (a.mode === 'manual' && !this.s.pp) return { ok: true, msg: 'Manual pricing is already in use.' };
    if (a.delegate && a.mode !== 'manual' && !this.hasManager()) return { ok: false, msg: 'Hire a Manager first. Only a Manager carries out monthly price reviews.' };
    const P = ensurePP(this), was = P.mode;
    P.mode = a.mode; P.delegated = a.mode !== 'manual' && a.delegate;
    if (was !== P.mode || !P.delegated) for (const r of Object.values(this.s.adminWork?.recs || {})) if (r.kind === 'band' && r.state === 'pending') closePendingAdmin(this, r.key); // its pending jobs close; prices stay
    return { ok: true, msg: a.mode === 'manual' ? 'Manual pricing restored. Prices stay where they are.' : P.delegated ? `${STRATEGIES[a.mode].label}: your Manager reviews new-tenant rents monthly.` : `${STRATEGIES[a.mode].label} chosen. You apply its price changes yourself.` };
  }
  act_priceHold(a) { // keep one product at the player's own price during delegated reviews
    const P = this.s.pp; if (!P || !policyScope(this).ok || typeof a.key !== 'string' || !(a.key in this.s.market.ask) || typeof a.v !== 'boolean') return { ok: false, msg: 'Invalid price hold.' };
    if (a.v) P.holds[a.key] = true; else delete P.holds[a.key];
    return { ok: true, msg: a.v ? 'Held at your price. Reviews will skip it.' : 'Hold removed. The next review may adjust it.' };
  }
  act_reviewPolicy(a) { // standing existing-tenant rent review instruction for the Manager
    if (!policyScope(this).ok) return { ok: false, msg: 'Standing rent reviews are not available here.' };
    if (!REVIEW_IDS.includes(a.policy)) return { ok: false, msg: 'Invalid review policy.' };
    if (a.policy === 'off' && !this.s.pp) return { ok: true, msg: 'Reviews are already manual only.' };
    const P = ensurePP(this);
    if (P.cur) { closePendingAdmin(this, P.cur.key); const { ids, ...rest } = P.cur; P.rev = { ...rest, n: ids.length, end: 'Policy changed', endDay: this.day }; P.cur = null; }
    P.review = a.policy;
    return { ok: true, msg: REVIEW_POLICIES[a.policy].cap == null ? `${REVIEW_POLICIES[a.policy].label}: no new delegated notices. Pending notices stay scheduled.` : `${REVIEW_POLICIES[a.policy].label} review set. ${this.hasManager() ? 'Your Manager reviews' : 'A Manager will review'} eligible tenants at the next monthly review.` };
  }
  act_hire(a) {
    const no = houseBlocks(this, { type: 'hire' }); if (no) return { ok: false, msg: no };
    const s = this.s, R = ROLES[a.role]; if (!R || a.role === 'owner') return { ok: false, msg: 'Cannot hire that role' };
    const office = this.objs('office')[0]; if (!office) return { ok: false, msg: 'Staff need an office to work from' };
    if (!this.unlimited() && s.cash < 0) { this.emit('refuse'); return { ok: false, msg: 'Cash is negative. Recover cash before hiring.' }; }
    const st = { id: this.id(), role: a.role, name: this.pick(NAMES_FIRST), wage: R.wage, hired: s.t };
    s.staff.push(st); this.spawnStaffAgent(st);
    this.emit('hire', { role: a.role }); return { ok: true, msg: `Hired ${st.name} (${R.name}) - $${R.wage}/day` };
  }
  act_fire(a) {
    const s = this.s, st = s.staff.find((x) => x.id === a.id); if (!st || st.role === 'owner') return { ok: false };
    const ag = s.agents.find((g) => g.sid === st.id);
    if (ag) {
      this.releaseTask(ag);
      for (const id of ag.queue || []) {
        const t = s.tasks.find((x) => x.id === id); if (!t) continue;
        this.refundTaskWork(st, t); t.assigned = null; t.queued = false;
      }
      ag.queue = [];
      if (ag.cart) this.dropCart(ag); this.leaveElevator(ag); s.agents = s.agents.filter((g) => g !== ag);
    }
    s.staff = s.staff.filter((x) => x !== st); return { ok: true, msg: `${st.name} let go` };
  }
  act_ownerTask(a) { // player assigns a task to the Owner
    const s = this.s, t = s.tasks.find((x) => x.id === a.task); if (!t) return { ok: false, msg: 'Task gone' };
    const owner = s.staff.find((x) => x.role === 'owner'); const ag = owner && s.agents.find((g) => g.sid === owner.id);
    if (!ag && this.companyOwner && !owner) {
      const delegated = !a.forceOwner && !t.assigned && !t.vendor && !moveOutClaimed(t) && !hubClaimed(t) && this.assignStaffFirst(t);
      if (delegated) { this.emit('task_assigned'); return { ok: true, msg: `${ROLES[delegated.role].name} ${delegated.name} assigned` }; }
      return { ok: false, msg: 'Owner is at another property. Use Work Here in Portfolio, hire local staff, or call a vendor.' };
    }
    if (!ag) { this.emit('refuse'); return { ok: false, msg: 'The Owner needs an operating office first - call a vendor instead' }; }
    if (t.vendor) return { ok: false, msg: 'A vendor is already booked for this' };
    if (moveOutClaimed(t)) return { ok: false, msg: 'The Owner is cleaning this unit now' };
    if (hubClaimed(t)) return { ok: false, msg: hubClaimMsg(t) };
    if (t.assigned && t.assigned !== owner.id) return { ok: false, msg: 'Already assigned to someone else' };
    // Asking again for work the Owner already holds succeeds without touching progress, queue, capacity or cost.
    if (ag.task === t.id) return { ok: true, already: true, msg: 'Owner is already on it' };
    if (t.assigned === owner.id && t.queued && (ag.queue || []).includes(t.id)) {
      if (a.forceOwner) t.ownerOverride = true;
      return { ok: true, already: true, msg: 'Owner already has this queued' };
    }
    if (this.s.objects[t.obj]?.type === 'light') t.unreachable = null;
    const delegated = a.forceOwner ? null : this.assignStaffFirst(t);
    if (delegated) {
      this.emit('task_assigned');
      const R = ROLES[delegated.role];
      return { ok: true, msg: `${R.name} ${delegated.name} assigned · Owner stays free` };
    }
    if (!a.forceOwner && t.unreachable != null) return { ok: false, msg: 'Work is blocked by access. Fix the route before assigning it; the Owner was not sent.' };
    if (!this.roleCan('owner', t)) return { ok: false, msg: 'The Owner cannot do this work - it needs a Tech or vendor' };
    const need = this.taskHours(t), left = this.workRemaining(owner);
    if (toMin(left) < toMin(need)) { this.emit('refuse'); return { ok: false, msg: `Owner has ${fmtHours(left)} available today; this needs ${need}h. Wait for tomorrow, hire staff, or use a vendor.${t.type === 'makeready' ? ' Or plan it: planned preparation can run over two days.' : ''}` }; }
    if (ag.task || (ag.queue && ag.queue.length) || this.ownerServing(owner)) {
      if (!this.reserveTaskWork(owner, t)) { this.emit('refuse'); return { ok: false, msg: `Owner has ${fmtHours(this.workRemaining(owner))} available today; this needs ${need}h.` }; }
      if (a.forceOwner) t.ownerOverride = true;
      ag.queue = ag.queue || []; if (!ag.queue.includes(t.id)) ag.queue.push(t.id); t.assigned = owner.id; t.queued = true; this.emit('task_assigned'); return { ok: true, msg: `Owner queued this work (${need}h) · ${fmtHours(this.workRemaining(owner))} left today` };
    }
    t.unreachable = null;
    if (!this.startTask(ag, t)) return { ok: false, msg: 'The Owner has no walkable route to that spot' };
    this.emit('task_assigned');
    if (a.forceOwner) t.ownerOverride = true;
    return { ok: true, msg: `Owner started this work (${need}h) · ${fmtHours(this.workRemaining(owner))} left today` };
  }
  repairWork(o) {
    const kind = { light: 'repair_light', camera: 'repair_camera', hvac: 'repair_hvac', elevator: 'repair_elevator', door: 'repair_door', gate: 'repair_keypad', fountain: 'repair_fountain' }[o.type] || 'repair_light';
    return WORK[kind];
  }
  taskDelegation(t) {
    const role = ['repair_simple', 'repair_complex', 'lockout'].includes(t.need) ? 'tech' : ['makeready', 'clean', 'carts', 'retail'].includes(t.need) ? 'porter' : null;
    if (!role) return null;
    const staff = this.s.staff.filter(st => st.role === role), name = ROLES[role].name;
    if (t.assigned) return { role, status: 'assigned', message: 'Already assigned; active work stays assigned. Unstarted Owner queues may transfer to suitable staff.' };
    if (!staff.length) return { role, status: 'missing', message: this.ownerAutoRepairCovered(t) ? 'Owner chores will handle this quick fix when office duties and daily capacity allow. A Tech can free the Owner and restore full condition.' : `${name}s handle this work automatically. Hire one to free the Owner.` };
    if (!this.onShift()) return { role, status: 'offshift', message: `${name} shift is 7 AM–8 PM. Unassigned jobs are picked up during the next shift.` };
    if (t.unreachable) return { role, status: 'route', message: 'No walkable route was found. Fix access before staff can take this job.' };
    if (t.need === 'carts' && !this.s.policies.porterCarts) return { role, status: 'policy', message: 'Porter cart recovery is switched off in Policies.' };
    const withAgent = staff.map(st => ({ st, ag: this.s.agents.find(a => a.kind === 'staff' && a.sid === st.id) })).filter(x => x.ag);
    if (!withAgent.length) return { role, status: 'office', message: `${name} needs an operating office to start work.` };
    const capable = withAgent.filter(({st}) => {
      const used = st.workDay === this.day ? st.workUsed || 0 : 0;
      return this.workCapacity(st) - used + 1e-9 >= this.taskHours(t);
    });
    if (!capable.length) return { role, status: 'capacity', message: `${name} has insufficient work-hours today. This job waits for tomorrow or another hire.` };
    const free = capable.find(({ag}) => !ag.task && !ag.queue?.length && ['office', 'idle', 'home'].includes(ag.st));
    if (!free) return { role, status: 'busy', message: `${name} is already working. Unassigned jobs are picked up automatically when capacity is available.` };
    return { role, status: 'available', staff: free.st.id, message: `${name} can take this job now; the Owner stays available.` };
  }
  act_delegateTask(a) {
    const t = this.s.tasks.find(t => t.id === a.task);
    if (!t) return { ok: false, msg: 'Task gone' };
    if (moveOutClaimed(t)) return { ok: false, msg: 'The Owner is cleaning this unit now' };
    if (hubClaimed(t)) return { ok: false, msg: hubClaimMsg(t) };
    const d = this.taskDelegation(t);
    if (!d || d.status !== 'available') return { ok: false, msg: d?.message || 'No staff role can handle this job' };
    const ag = this.s.agents.find(ag => ag.kind === 'staff' && ag.sid === d.staff);
    if (!this.startTask(ag, t)) return { ok: false, msg: 'Staff could not reach this job. Check routes.' };
    this.emit('task_assigned');
    return { ok: true, msg: `${ROLES[d.role].name} assigned · Owner capacity unchanged` };
  }
  act_delegateTaskFor(a) {
    const o = this.s.objects[a.obj];
    if (!o || !['light', 'camera', 'gate', 'door', 'hvac', 'elevator', 'fountain'].includes(o.type) || o.cstate !== 'operating') return { ok: false, msg: 'No operating equipment here' };
    // Never create a new chore when a Tech cannot start it now.
    const existing = this.s.tasks.find(t => t.obj === o.id && ['repair', 'pm'].includes(t.type));
    const probe = existing || { need: ['hvac', 'elevator'].includes(o.type) ? 'repair_complex' : 'repair_simple', total: this.repairWork(o), prog: 0 };
    const d = this.taskDelegation(probe);
    if (d?.status !== 'available') return { ok: false, msg: d?.message || 'Tech unavailable' };
    return this.act_delegateTask({ task: (existing || this.ensureRepairTask(o)).id });
  }
  act_ownerMakeReady(a) { const t = this.s.tasks.find((x) => x.type === 'makeready' && x.obj === a.unit); if (!t) return { ok: false, msg: 'No preparation needed' }; return this.act_ownerTask({ task: t.id, forceOwner: a.forceOwner }); }
  // MG-01 Move-Out Turnaround: claim, leave and finish one make-ready job personally (js/moveout.js).
  act_mg01Start(a) { return startMoveOut(this, a); }
  act_mg01Leave(a) { return leaveMoveOut(this, a); }
  act_mg01Finish(a) { return finishMoveOut(this, a); }
  act_mg01Handoff(a) { return handoffMoveOut(this, a); } // MG-HUB-2: hand the claimed job to staff
  // MG-10 Cart Roundup (Activity Hub): claim, leave and finish one stray-cart job personally (js/hub.js).
  act_hubRetailStart(a) { return startRetailJob(this, a); }
  act_hubRetailLeave(a) { return leaveRetailJob(this, a); }
  act_hubRetailFinish(a) { return finishRetailJob(this, a); }
  // The Art of Play: property rounds (js/yardwork.js) and the hosted auction (js/auctionhost.js)
  act_yardStart(a) { return startYard(this, a); }
  act_yardFinish(a) { return finishYard(this, a); } // also Leave: only the stops listed in `done` settle
  act_yardQueue() { return queueCurb(this); }
  act_ownerPlan(a) { return planAct(this, a); }
  act_auctionHost(a) { return hostAuction(this, a); }
  act_auctionOpen(a) { return openLot(this, a); }
  act_auctionAsk(a) { return askLot(this, a); }
  act_auctionHammer(a) { return hammerLot(this, a); }
  act_hubCartStart(a) { return startCartJob(this, a); }
  // MG-HUB-5R3 The Art of Leasing (MG-03 consultation, MG-04 tour and sales conversation): Owner takeover of one counter service
  act_leaseStart(a) { return startLeaseConsult(this, a); }
  act_leaseTour(a) { return tourLeaseUnit(this, a); }
  act_leaseQuote(a) { return quoteLeaseUnit(this, a); }
  act_leaseFinish(a) { return finishLeaseConsult(this, a); }
  act_leaseLeave(a) { return leaveLeaseConsult(this, a); }
  act_hubCartLeave(a) { return leaveCartJob(this, a); }
  act_hubCartFinish(a) { return finishCartJob(this, a); }
  // MG-HUB-3 Lost-Key Service (MG-02): the request's answers, and one lockout job claimed, left and finished by hand.
  act_lostKeyBook(a) { return bookLostKey(this, a); }
  act_lostKeyDecline(a) { return declineLostKey(this, a); }
  act_hubLockStart(a) { return startLockJob(this, a); }
  act_hubLockLeave(a) { return leaveLockJob(this, a); }
  act_hubLockFinish(a) { return finishLockJob(this, a); }
  // MG-HUB-4 Maintenance Service (MG-07/08/09): one repair job claimed, left and finished by hand; the door-jam request's answers.
  act_hubMaintStart(a) { return startMaintJob(this, a); }
  act_hubMaintLeave(a) { return leaveMaintJob(this, a); }
  act_hubMaintFinish(a) { return finishMaintJob(this, a); }
  act_maintSelf(a) { const t = this.s.tasks.find((x) => x.id === a.task); return t ? { ok: true, task: t.id, msg: 'Opening the repair.' } : { ok: false, resolved: true, msg: 'That repair is no longer open.' }; }
  act_maintAck(a) { const t = this.s.tasks.find((x) => x.id === a.task); return { ok: true, msg: t ? 'Left with the work queue: the Owner, a Tech or a vendor can take it.' : 'That repair is no longer open.' }; }
  act_taskPri(a) { const t = this.s.tasks.find((x) => x.id === a.task); if (t) t.pri = a.pri; return { ok: true }; }
  act_callVendor(a) {
    const s = this.s, t = s.tasks.find((x) => x.id === a.task); if (!t) return { ok: false };
    if (t.vendor) return { ok: false, msg: 'A vendor is already booked' };
    if (moveOutClaimed(t)) return { ok: false, msg: 'The Owner is cleaning this unit now' };
    if (hubClaimed(t)) return { ok: false, msg: hubClaimMsg(t) };
    if (t.type === 'lockout') return { ok: false, msg: 'Lock service is done by the Owner or a Tech after an ID check; no vendor is booked for it.' }; // MG-HUB-3
    const cost = t.need === 'repair_complex' ? 650 : 250;
    if (!this.unlimited() && s.cash < cost) return { ok: false, msg: 'Not enough cash' };
    for (const ag of s.agents) { if (ag.task === t.id) { if (ag.cart) this.dropCart(ag); ag.task = null; ag.st = 'idle'; } if (ag.queue) ag.queue = ag.queue.filter((x) => x !== t.id); }
    if (t.workBooked) { const st = s.staff.find((x) => x.id === t.workBooked); this.refundTaskWork(st, t); }
    if (!s.creative) {
      this.money(-cost, 'service', 'Vendor service: ' + t.label);
      if (t.type === 'repair' || t.type === 'pm') spendCompanyGoalCredit(this, 'service', cost);
    }
    const pri = (s.coTier || 1) >= 2; t.vendor = s.t + (pri ? 300 : 600); t.assigned = 'vendor'; this.emit('task_assigned');
    adminRecord(this, `vendor:${t.id}`, 'vendor', ADMIN_MINUTES.vendor, { subject: t.id }); // OCS-07A
    return { ok: true, msg: `Vendor booked (~${pri ? 5 : 10} hours) - $${cost}` };
  }
  // GP-08 daily-operations hooks, kept as methods so historical byte-identity fixtures can opt out (tests/headless/gp08_legacy_shim.mjs).
  opsRound() { managerRound(this); }
  opsReport(ag, th) { noteServiceIssue(this, ag, th); }
  opsRequests() { serviceRequestTick(this); }
  opsLeaving(tn, L, u, mk, cpx) { const why = leavingReason(this, tn, L, mk, cpx); noteLeaving(this, u, why); return why; }
  act_bookService(a) { return bookService(this, a.obj); } // GP-08: preventive service before access equipment fails
  act_buyCarts(a) {
    const s = this.s, c = s.objects[a.corral]; if (!c || c.type !== 'corral' || c.cstate !== 'operating') return { ok: false, msg: 'Corral not ready' };
    const n = clamp(Math.floor(Number(a.n) || 1), 1, 50), cost = n * CART_COST;
    if (!this.unlimited() && s.cash < cost) return { ok: false, msg: 'Not enough cash' };
    if (!s.creative) this.money(-cost, 'capex', `${n} cart${n > 1 ? 's' : ''}`);
    for (let k = 0; k < n; k++) s.carts.push({ id: this.id(), st: 'corral', corral: c.id, home: c.id, f: c.f || 0, x: c.x, y: c.y, cond: 1, uses: 0 });
    this.emit('carts_bought', { n }); return { ok: true, msg: `${n} cart${n > 1 ? 's' : ''} delivered to ${c.name}` };
  }
  act_corralTarget(a) { const c = this.s.objects[a.corral]; if (c) c.target = clamp(a.v, 0, 20); return { ok: true }; }
  act_policy(a) {
    if (a.key === 'walk' && !WALK_FREQ.includes(a.v)) return { ok: false }; // OCS-07B
    if (a.key === 'walker' && !WALKERS.includes(a.v)) return { ok: false };
    this.s.policies[a.key] = a.v; return { ok: true };
  }
  act_shop(a) { return shopAction(this, a); } // Office Retail A1: player shop actions (no game time)
  // OCS-07A R-2: an answered tenant conversation is one record. When the answer's action already made a record
  // (a notice, a plan, a vendor call), that record is the work and the conversation adds nothing.
  noteConvoWork(c, act, result, seq0) {
    if (adminSeq(this) !== seq0) return;
    const op = act?.action?.type === 'cv' ? act.action.op : null;
    if (!op || !CONVO_WORK_OPS.has(op) || (result?.ok === false && !result.resolved)) return;
    adminRecord(this, `convo:${c.id}`, 'convo', ADMIN_MINUTES.convo, { subject: c.key || null, op });
  }
  act_welcome(a) { return finishWelcome(this,a); }
  act_moving(a) { return settleMove(this,a); }
  act_tenantCall(a) {
    const seq = adminSeq(this);
    const r = finishCall(this,a);
    if (r.ok && seq === adminSeq(this)) adminRecord(this, 'convo:' + r.requestId, 'convo', ADMIN_MINUTES.convo, { subject:r.key, op:r.op });
    return r;
  }
  tryRetention(tn,L,service=false) {
    const s = this.s;
    if (tn.retainTried) return { ok: false, msg: 'Already made them an offer' }; tn.retainTried = true;
    if (this.rnd() < clamp(0.1 + tn.sat * 0.55, 0.15, 0.7)) {
      if (L.rentNotice) { delete L.rentNotice; this.dropConvo('rate' + L.id); if (s.pp) ppNote(this, 'canceled', { l: L.id, why: 'retention' }); }
      if (!service) L.rent = Math.round(L.rent * 0.9);
      const before=tn.sat;
      tn.leaving = false; tn.sat = clamp(tn.sat + 0.1, 0, 1);
      outcome(this,L,before,service?'Stayed after service commitment':'Stayed after rent reduction');
      s.visits = s.visits.filter((v) => !(v.kind === 'moveout' && v.tenant === tn.id));
      this.milestone('first_retention'); this.emit('retained', { unit: L.unit });
      if (s.pp) ppNote(this, 'retainOk', { l: L.id, v: L.rent });
      return { ok: true, msg: `${tn.name} is staying at ${this.fmtMoney(L.rent)}/mo.` };
    }
    if (s.pp) ppNote(this, 'retainNo', { l: L.id });
    return { ok: false, resolved: true, msg: `${tn.name} declined the offer and is still moving out. Move-out steps: empty the unit, sweep it, and return the lock.` };
  }
  act_convo(a) {
    if (onCall(this,a.id)) return {ok:false, msg:'Finish the current call first.'};
    const s = this.s, c = s.convos.find((x) => x.id === a.id); if (!c) return { ok: false };
    const act = c.actions[a.i];
    if (!act || this.requestActionDisabled(act)) return { ok: false, msg: 'That response is no longer available. Choose a remaining response.' };
    if (act.action) {
      const seq0=adminSeq(this);
      const result=this.dispatch(c.key==='cr01'&&act.action.type==='cr01Reply'&&a.quote!=null
        ? {...act.action,quote:a.quote} : act.action);
      this.noteConvoWork(c, act, result, seq0); // OCS-07A R-2: one record, under the action when it made one
      if(!result.ok)return result;
      s.convos=s.convos.filter(x=>x!==c);
      return result;
    }
    s.convos = s.convos.filter((x) => x !== c);
    return { ok: true };
  }
  removeEquipment(ids) {
    const taskIds=new Set(this.s.tasks.filter(t=>ids.has(t.obj)).map(t=>t.id));
    for(const ag of this.s.agents){if(taskIds.has(ag.task)){ag.task=null;ag.st='idle';}if(ag.queue)ag.queue=ag.queue.filter(id=>!taskIds.has(id));}
    for(const t of this.s.tasks.filter(t=>taskIds.has(t.id)))if(t.workBooked)this.refundTaskWork(this.s.staff.find(st=>st.id===t.workBooked),t);
    this.s.tasks=this.s.tasks.filter(t=>!taskIds.has(t.id));this.s.convos=this.s.convos.filter(c=>!ids.has(c.obj));
    for(const id of ids){if(this.s.objects[id]?.type==='gate')unregisterGateAccess(this.s,id);delete this.s.objects[id];}
  }
  act_unitRetrofit(a) {
    const R=this.plan({...a,tool:'unitRetrofit'});
    if(R.status==='invalid')return {ok:false,msg:R.reasons[0]};
    if(a.upgradeStamp!==R.upgradeStamp)return {ok:false,msg:'Fixture package changed. Review before confirming.'};
    if(!this.unlimited()&&this.s.cash<R.cost)return {ok:false,msg:'Not enough cash'};
    const u=this.s.objects[a.unit],ord={id:this.id(),label:R.label,tool:'unitRetrofit',cost:R.cost,dur:Math.max(30,R.dur),prog:0,st:'construction',objs:[],tiles:[],cells:[],t0:this.s.t,retrofit:u.id};
    if(R.occupied)ord.tenantSafe=true; // SI-1: outside only; the lease, tenant and access are untouched
    for(const c of R.creates){const o={...c,mount:{...c.mount},id:this.id(),order:ord.id,cstate:'construction'};this.s.objects[o.id]=o;ord.objs.push(o.id);}
    u.retrofitOrder=ord.id;this.s.orders.push(ord);if(!this.s.creative)this.money(-R.cost,'capex',R.label);this.markDirty();
    recordDevelopment(this,{k:'retrofit',u:[u.id],c:R.cost,o:ord.id}); // PX-02D4 observational record
    if(this.instantOn())this.completeOrder(ord);return {ok:true,order:ord.id,msg:'Upgrade installation confirmed'};
  }
  renovateOptions(u) { // what a vacant unit can be turned into (after the tutorial)
    const s = this.s, out = [];
    if (!u || u.type !== 'unit' || u.cstate !== 'operating' || u.lease || u.commercial === 'reserved' || u.retrofitOrder || s.scenario && s.scenario.noReno || (s.tut && s.tut.on)) return out;
    if (u.access === 'interior' && u.env === 'std') {
      const hv = this.D.hvac[this.D.shellAt[this.idx(u.x, u.y)]], need = SIZES[u.size].sqft / 25;
      out.push({ kind: 'climate', label: 'Convert to climate', cost: 300 + SIZES[u.size].sqft * 6, ok: !!hv && hv.cap - hv.load >= need, why: !hv ? 'Needs an HVAC plant serving this building' : 'HVAC is at capacity; add another plant' });
    }
    if (u.access === 'drive' && u.size === '10x10') out.push({ kind: 'split', label: 'Split into two 5x10', cost: 450, ok: true });
    return out;
  }
  act_renovate(a) {
    const s = this.s, u = s.objects[a.unit]; this.ensure();
    const op = this.renovateOptions(u).find((x) => x.kind === a.kind); if (!op) return { ok: false, msg: 'Only vacant units can be renovated' };
    if (!op.ok) return { ok: false, msg: op.why };
    // PX-02D4: a reviewed quote must still match the live option (stale reviews never charge a different price).
    if (a.expectCost != null && a.expectCost !== op.cost) return { ok: false, msg: 'The renovation quote changed. Review it again.' };
    if (!this.unlimited() && s.cash < op.cost) return { ok: false, msg: 'Not enough cash' };
    if(a.kind==='split'){const cap=numberCapacity(s,[{type:'unit',f:u.f||0}]);if(!cap.ok)return cap;}
    if (!s.creative) this.money(-op.cost, 'capex', `${op.label} - ${u.name}`);
    const from = { size: u.size, env: u.env || 'std', num: u.num };
    // PX-02D4: the unit's pending preparation is replaced, so release it the way removed equipment does:
    // a worker walking to it goes idle and booked work time for today is returned (was silently consumed).
    const dropped = new Set(s.tasks.filter((t) => t.obj === u.id && t.type === 'makeready').map((t) => t.id));
    for (const ag of s.agents) { if (dropped.has(ag.task)) { ag.task = null; ag.st = 'idle'; } if (ag.queue) ag.queue = ag.queue.filter((id) => !dropped.has(id)); }
    for (const t of s.tasks.filter((t) => dropped.has(t.id))) if (t.workBooked) this.refundTaskWork(s.staff.find((st) => st.id === t.workBooked), t);
    s.tasks = s.tasks.filter((t) => !dropped.has(t.id));
    const ready = (o) => { o.commercial = 'unready'; o.vacatedAt = s.t; this.addTask({ type: 'makeready', need: 'makeready', obj: o.id, label: `Prepare ${o.name}`, work: WORK.makeready, reno: true }); }; // reno: MG-HUB-2S, a renovation-generated job never earns the move-out reward
    if (a.kind === 'climate') { u.env = 'climate'; ready(u); recordUnitRenovation(s, u, a.kind, [u.id], op.cost); recordDevelopment(this, { k: 'climate', u: [u.id], c: op.cost, from }); }
    else {
      const dx = u.dir && u.dir[0] !== 0; const parts = dx ? [{ x: u.x, y: u.y, w: 2, h: 1 }, { x: u.x, y: u.y + 1, w: 2, h: 1 }] : [{ x: u.x, y: u.y, w: 1, h: 2 }, { x: u.x + 1, y: u.y, w: 1, h: 2 }];
      const fixtures=mountedOn(this,u.id),replacements=[];
      delete s.objects[u.id];
      parts.forEach((p, k) => { const o = { ...u, ...p, id: this.id(), size: '5x10', lease: null }; if (k) nameUnit(s,o); s.objects[o.id] = o; replacements.push(o); ready(o); });
      recordUnitRenovation(s, u, a.kind, replacements.map(o => o.id), op.cost);
      recordDevelopment(this, { k: 'split', u: replacements.map(o => o.id), c: op.cost, from });
      for(const fixture of fixtures){const host=[...replacements].sort((a,b)=>Math.hypot(a.x+a.w/2-fixture.mount.x,a.y+a.h/2-fixture.mount.y)-Math.hypot(b.x+b.w/2-fixture.mount.x,b.y+b.h/2-fixture.mount.y))[0];
        if(fixture.type==='unitLight'){fixture.x=host.x;fixture.y=host.y;fixture.mount={...fixture.mount,host:host.id,x:host.x+host.w/2,y:host.y+host.h/2};}
        else {const updated=mountFor(this,host,host.id,fixture.type);if(updated){fixture.x=updated.x;fixture.y=updated.y;fixture.mount=updated.mount;}else fixture.mount.host=host.id;}
      }
    }
    this.markDirty(); this.emit('renovated', { unit: u.id, kind: a.kind });
    return { ok: true, msg: `${op.label}: done. Unit preparation queued.` };
  }
  act_sbFunds(a) { // Business sandbox rescue: recorded as sandbox money, never as income
    const s = this.s, B = s.sb, amt = Math.floor(Number(a.amt) || 0); if (!B || s.mode !== 'sandbox') return { ok: false, msg: 'Only in a sandbox' };
    if (B.unlimited) return { ok: false, msg: 'Free Build funds are already unlimited' };
    if (amt <= 0 || amt > 500000) return { ok: false, msg: 'Choose an amount up to $500,000' };
    B.injected = (B.injected || 0) + amt; this.money(amt, 'inject', 'Sandbox funds added'); this.sbLog(`Added $${amt.toLocaleString()} sandbox funds`, true);
    return { ok: true, msg: `Added $${amt.toLocaleString()}. It is recorded as sandbox funds, not income.` };
  }
  act_sbSet(a) { // settings that may change during play; ones that change what results mean are logged as modifications
    const s = this.s, B = s.sb; if (!B || s.mode !== 'sandbox') return { ok: false, msg: 'Only in a sandbox' };
    if (a.k === 'instant') { B.instant = !!a.v; this.sbLog(`Instant construction turned ${B.instant ? 'on' : 'off'}`, B.instant); if (B.instant) for (const o of s.orders.filter((x) => x.st === 'construction' && !x.waitShell)) this.completeOrder(o); return { ok: true, msg: `Instant construction ${B.instant ? 'on' : 'off'}` }; }
    if (a.k === 'unlimited') { if (!a.v) return { ok: false, msg: 'Free Build cannot be turned back into a Business sandbox' }; B.unlimited = true; s.loan.neg = false; this.sbLog('Switched to Free Build: unlimited funds', true); if (s.cash < 0) { const top = Math.ceil(-s.cash); B.subsidy = (B.subsidy || 0) + top; this.money(top, 'subsidy', 'Free Build funds'); } return { ok: true, msg: 'Free Build on: funds are unlimited and every cost is still recorded' }; }
    if (a.k === 'goal') {
      const G = { occ: { k: 'occ', target: 0.9, label: 'Lease 90% of rentable units' }, profit: { k: 'profit', target: 3000, label: 'Operating result of $3,000 over 30 days' }, units: { k: 'units', target: 40, label: 'Build and open 40 units' }, backlog: { k: 'backlog', target: 0, label: 'No repair or cleaning jobs for 7 days' } }[a.v];
      B.goal = G ? { ...G, from: this.day } : null; B.clearSince = null; this.sbLog(G ? 'Goal set: ' + G.label : 'Goal cleared'); return { ok: true, msg: G ? 'Goal: ' + G.label : 'No goal' };
    }
    return { ok: false };
  }
  act_coTier(a) { const s = this.s; const was = s.coTier || 1; s.coTier = a.tier; if (a.tier > was) this.emit('tier_up', { tier: a.tier }); return { ok: true }; }
  // Maple's first tenant: a real person, a real answer. Helping them costs half an hour and is remembered.
  act_tutHello(a) {
    const t = this.s.tut, f = t?.first, tn = f && this.s.tenants[f.tenant]; if (!f || t.flags.helloDone) return { ok: false };
    t.flags.helloDone = true; f.helped = a.c === 'help'; if (tn) { tn.sat = clamp((tn.sat ?? 0.8) + (f.helped ? 0.1 : 0.02), 0, 1); }
    return { ok: true, msg: f.helped ? `${f.name.split(' ')[0]} says: "The last place never even looked up."` : `${f.name.split(' ')[0]} gives you a wave.` };
  }
  act_lg(a) { return act_longevity(this, a); }
  act_tutFlag(a) { this.s.tut.flags[a.flag] = true; if (this.s.lesson) this.s.lesson.flags[a.flag] = true; return { ok: true }; }
  act_lesson(a) { // optional lessons after graduation (tutorial.js LESSONS)
    const s = this.s;
    if (a.op === 'start') { if ((s.tut && s.tut.on) || !lessonAllowed(this, lessonById(a.id))) return { ok: false, msg: 'This lesson is not available at this property' }; s.lesson = { id: a.id, idMark: s.nextId, built: [], flags: {}, entered: false }; if (s.lessonOffer === a.id) s.lessonOffer = null; return { ok: true }; }
    if (a.op === 'end') { s.lesson = null; this.releaseHeld(); return { ok: true }; }
    if (a.op === 'dismiss') { s.lessonsSeen = s.lessonsSeen || {}; s.lessonsSeen[a.id] = this.day; if (s.lessonOffer === a.id) s.lessonOffer = null; return { ok: true }; }
    return { ok: false };
  }
  poll() { this.ensure(); if (this.onTick) this.onTick(this); if (this.dirty) this.rebuild(); { const was = this.s.scenario?.status; checkComeback(this); ensureScenarioResult(this, was); } reconcileProject(this); updateYardLoop(this); }
  act_scnChoice(a) { return kitChoose(this, a); } // SK-01 scenario decision
  act_scnProject(a) { return kitProject(this, a); } // SK-01 scenario project
  act_comebackAck() {
    const c = this.s.scenario;
    if (!isComeback(this.s) || c.status !== 'won') return { ok: false };
    c.acknowledged = true; return { ok: true };
  }
  act_tutSkip() { this.s.tut.on = false; this.s.tut.done = true; this.releaseHeld(); this.emit('tut_skip'); return { ok: true }; }
  milestone(k) { if (!this.s.milestones[k]) { this.s.milestones[k] = this.s.t; this.emit('milestone', { k }); } }

  // ============================================================ TICK
  flushAdminWork() { applyAdminCharges(this); }
  step() { // one game minute. OCS-07A: unapplied administrative charges apply first, at this minute; inside the
    // minute every administrative step is automatic unless a staff policy step is attributed to its role.
    applyAdminCharges(this);
    const prev = this._adminActor; this._adminActor = 'auto';
    try { return this.stepMinute(); } finally { this._adminActor = prev; }
  }
  stepMinute() {
    const s = this.s; this.ensure();
    if (this.mod === FINANCIAL_MINUTE) this.financialBatch(); // includes a fresh game starting at 7:00
    s.t++;
    const mod = this.mod;
    if (mod === 0) this.newDay();
    if (mod === FINANCIAL_MINUTE) this.financialBatch();
    this.auctionTick();
    if (mod % 5 === 0) { this.cr01RestoreCard(); this.convoTick(); lostKeyTick(this); doorTick(this); }
    if (mod % 30 === 0 && mod) this.weatherTick(); // GP-07 intraday weather character (presentation events only)
    // construction
    for (const ord of s.orders) if (ord.st === 'construction') {
      if (ord.vertical) {
        const before = s.companyGoalCredits?.construction || 0;
        tickVertical(this, ord);
        if (s.companyGoalTracking && ord.st === 'done') {
          for (const id of ord.objs) {
            const unit = s.objects[id];
            if (unit?.type === 'unit') unit.companyBuilt = true;
          }
          if (ord.objs.some(id => s.objects[id]?.companyBuilt)) { spendCompanyGoalCredit(this, 'construction', ord.cost); noteBuildCredit(this, ord, before); }
        }
        if (ord.st === 'done') recordFinishedImprovement(s, ord, before - (s.companyGoalCredits?.construction || 0));
        continue;
      }
      if (ord.waitShell && !s.objects[ord.waitShell]) { this.act_cancelOrder({ id: ord.id, cascade: true }); continue; }
      if ((ord.waitShell && s.objects[ord.waitShell] && s.objects[ord.waitShell].cstate === 'construction') || this.groundPredecessor(ord)) { ord.waiting = true; continue; }
      ord.waiting = false;
      ord.prog = Math.min(1, ord.prog + 1 / ord.dur);
      if (ord.prog >= 1) this.completeOrder(ord);
    }
    // scheduled visits
    if (s.visits.length) {
      const due = s.visits.filter((v) => v.t <= s.t); if (due.length) {
        s.visits = s.visits.filter((v) => v.t > s.t);
        for (const v of due) this.startVisit(v);
      }
    }
    if (s.secure) for (const veh of s.vehicles) releaseClearedLaneLocks(this,veh);
    this.updateGate();
    for (const el of this.objs('elevator')) this.updateElevator(el);
    for (const ag of [...s.agents]) { if (ag.kind === 'cust') this.updateCustomer(ag); else this.updateStaff(ag); }
    if (mod % 30 === 0) this.generateTasks();
    walkTick(this); // OCS-07B: property walks find degraded equipment and dirt
    if (s.shop) retailTick(this, mod);
    if (mod % 10 === 0) this.serveOffice();
    if (mod % 60 === 20) this.managerTick();
    if (mod % 60 === 40) this.opsRequests(); // GP-08 tenant service requests
    if (mod % 60 === 0 && s.scenario && s.scenario.rules) hourlyTick(this);
    for (const t of s.tasks) if (t.vendor && s.t >= t.vendor) this.finishTask(t, null);
    // tutorial hooks run in tutorial module via sim.onTick
    if (this.onTick) this.onTick(this);
    if (this.dirty) this.rebuild();
    this.autoOpenReadyUnits(true);
    { const was = this.s.scenario?.status; checkComeback(this); ensureScenarioResult(this, was); }
    reconcileProject(this);
    updateYardLoop(this);
  }
  newDay() {
    const s = this.s, day = this.day;
    // GP-07: in open-market play today's weather is drawn first (seasonal chance, same single draw) so it can
    // shape today's shoppers and visits. Elsewhere the established end-of-day draw below is unchanged.
    const shapedDay = this.seasonShaped();
    if (shapedDay) { const prev = s.weather; s.weather = this.rnd() < wetChance(regionOf(s), day, prev === 'rain', true) ? 'rain' : 'fair'; if (s.weather !== prev) this.emit('weather', { w: s.weather }); this.weatherCarry(day); }
    if (seasonStart(day)) this.present('season', { season: this.calendar(day).season, day });
    // close out yesterday
    const owner = s.staff.find((st) => st.role === 'owner');
    const booked = owner && owner.workDay === s.today.day ? toMin(owner.workUsed) : 0;
    const local = s.today.ownerLocal;
    s.today.ownerUsed = local ? fromMin(local.minutes) : owner && owner.workDay === s.today.day ? owner.workUsed || 0 : 0;
    s.today.ownerOffice = local ? fromMin(local.counter) : owner && owner.workDay === s.today.day ? owner.officeUsed || 0 : 0;
    s.today.workMeasured = !local?.partial;
    if (local && owner) s.today.companyOwnerBooked = booked;
    closeDay(this);
    closeInvestmentDay(s, s.today);
    s.days.push(s.today); if (s.days.length > 90) s.days.shift();
    s.today = blankDay(day);
    if (local) this.beginOwnerWorkTracking('new');
    adminNewDay(this); // OCS-07A daily close and 60-day record pruning
    lgShift(this); // yesterday's recorded work, before the ledger resets
    for (const st of s.staff) if (this.workCapacity(st)) { st.workDay = day; st.workUsed = 0; st.officeUsed = 0; }
    for (const t of s.tasks) if (t.workBookedDay && t.workBookedDay !== day) { t.workBooked = null; t.workBookedDay = null; }
    if (s.sb && s.sb.goal && !s.sb.goal.done) { const P = this.sbGoalProgress(); if (P && P.met) { s.sb.goal.done = day; this.sbLog('Goal met: ' + s.sb.goal.label); this.emit('sb_goal', { label: s.sb.goal.label }); } }
    // tenants whose rent was just raised sometimes ask about it (GDD §26 pricing question)
    { const asked = Object.values(s.leases).filter(L => s.tenants[L.tenant] &&
        (L.rentNotice && !L.rentNotice.asked && s.t - L.rentNotice.issuedAt < 5 * MIN_PER_DAY ||
         L.incT != null && !L.asked && s.t - L.incT < 5 * MIN_PER_DAY));
      for (const L of asked.slice(0, 2)) {
        if (L.rentNotice) L.rentNotice.asked = true; else L.asked = true;
        if (this.rnd() < 0.4) this.pricingConvo(L);
      } }
    lostKeyDay(this, day); // MG-HUB-3: a lockout left open costs a little patience
    doorDay(this, day); // MG-HUB-4: so does a jammed roll-up door
    // tenant move-out pressure (accumulated satisfaction, not single trips)
    for (const tn of Object.values(s.tenants)) {
      const L = s.leases[tn.lease]; if (!L || L.status !== 'current' || tn.leaving) continue;
      const u = s.objects[L.unit]; const mk = this.marketRent(u);
      const cpx = this.compPrice(); const hazard = (1 / 320) * (1 + clamp(0.72 - tn.sat, 0, 1) * 5) * (1 + 1.5 * clamp(0.6 - s.exp.access, 0, 0.6) + 0.9 * clamp(0.6 - s.exp.security, 0, 0.6)) /* broken gates and dark lots drive tenants out */ * clamp(L.rent / mk, 0.8, 1.6) ** 2 * (L.incT != null && s.t - L.incT < 60 * MIN_PER_DAY ? 1.5 : 1) * (cpx != null && L.rent / mk > cpx + 0.05 ? 1 + this.compShare() * 2 : 1) * (0.85 + 0.15 * this.season(day));
      if (this.rnd() < hazard * lgStay(this)) {
        tn.leaving = true; const when = this.randomAccessTime(day + 2); this.schedule({ kind: 'moveout', tenant: tn.id, unit: u.id }, when);
        const why = this.opsLeaving(tn, L, u, mk, cpx); // GP-08: the dominant real cause, no extra draw
        if (s.pp) ppNote(this, L.rent / mk > 1.04 ? 'leavingPrice' : 'leaving', { l: L.id });
        if (this.rnd() < 0.5) this.postReview(tn, true);
        if (this.rnd() < 0.65) this.moveoutConvo(tn, L, u, L.rent / mk > 1.04, why);
      }
    }
    // Bound newly scheduled routine visits at large career sites. Existing traffic, move-ins and
    // move-outs still use the normal admission and recovery rules.
    const boundedAccess = !!marketReach(this);
    const visitShape = shapedDay ? accessSeason(day) : 1; // GP-07 (GP-07R1: weather does not change visit counts)
    const pendingAccess = boundedAccess ? new Set(s.visits.filter(v => v.kind === 'access' || v.kind === 'bigaccess').map(v => v.unit)) : null;
    for (const tn of Object.values(s.tenants)) {
      const L = s.leases[tn.lease]; if (!L || tn.leaving || !s.objects[L.unit] || s.objects[L.unit].commercial !== 'occupied') continue;
      if (s.objects[L.unit].overlock) continue; // overlocked for non-payment: no access visits until the account is current
      if (s.lk && lockedOut(s, L.unit)) continue; // MG-HUB-3: locked out (lost key) until the lock service is done
      if (s.mt && jammedUnit(s, L.unit)) continue; // MG-HUB-4: a jammed roll-up door blocks routine access until it is repaired
      if (this.rnd() < ROUTINE_VISIT_CHANCE * visitShape && !pendingAccess?.has(L.unit)) {
        const kind = this.rnd() < 0.15 ? 'bigaccess' : 'access';
        const arrival = this.randomAccessTime(day);
        const patience = boundedAccess ? { accessDeadline: arrival + 120 } : {};
        this.schedule({ kind, tenant: tn.id, unit: L.unit, ...patience }, arrival);
      }
    }
    this.marketDay(day);
    this.dramaDay(day);
    if (day > 1 && (day - 1) % 30 === 0 && !s.creative && !(s.mode === 'tutorial' && !s.tut.done)) this.monthReport(day);
    if (s.open) this.genProspects(day, 1);
    // equipment wear
    for (const o of Object.values(s.objects)) if (o.cstate === 'operating') {
      const w = { light: 0.003, camera: 0.004, hvac: 0.009, elevator: 0.004, door: o.kind === 'auto' ? 0.004 : 0.001, gate: 0.003, fountain: 0.007 }[o.type];
      if (w) this.wear(o, w * (0.5 + this.rnd()));
    }
    for (const L of this.objs('loading')) { /* none */ }
    for (let i = 0; i < s.ground.length; i++) if (s.ground[i] === G.LOADING) s.dirt[0][i] = Math.min(1, s.dirt[0][i] + 0.006);
    // weather: restrained (established daily draw; open-market play drew today's weather above)
    if (!shapedDay) { const prev = s.weather; s.weather = this.rnd() < (prev === 'rain' ? 0.45 : 0.12) ? 'rain' : 'fair'; if (s.weather !== prev) this.emit('weather', { w: s.weather }); }
    this.weatherTick();
    lgDay(this);
    this.emit('newday', { day });
  }
  financialBatch() {
    const s = this.s, F = s.finance, day = this.day;
    if (this.mod !== FINANCIAL_MINUTE || day <= F.lastDay) return false;
    F.lastDay = day; // persisted before all effects; repeat calls/reloads cannot repeat the batch
    for (const L of Object.values(s.leases)) { this.applyRentNotice(L, day); this.billLease(L, day); }
    const ox = cents(this.dailyOpex().total), pay = cents(s.staff.reduce((a, st) => a + (st.wage || 0), 0));
    recordPayroll(s, pay);
    const values = { opex: ox, payroll: pay, interest: cents(s.loan.bal * 0.0004) };
    for (const [cat, amt] of Object.entries(values)) {
      F.accrued[cat] = cents(F.accrued[cat] + amt);
      s.today[cat] = cents((s.today[cat] || 0) + amt);
    }
    if (++F.cycle === 7) {
      for (const [cat, amt] of Object.entries(F.accrued)) if (amt) this.money(-amt, 'settle_' + cat, 'Weekly ' + cat + ' settlement');
      F.accrued = { opex: 0, payroll: 0, interest: 0 }; F.cycle = 0;
      this.emit('settlement', { day });
    }
    this.debtService(day);
    if (!this.unlimited()) this.cashCheck(ox + pay);
    if (s.scenario && s.scenario.status === 'active') { this.scenarioCheck(day); ensureScenarioResult(this, 'active'); }
    this.emit('financial_day', { day });
    return true;
  }
  committedBills() { return committed(this); }
  financialPosition(options) { return position(this, options); }
  recommendedReserve(extraDaily = 0) { return reserve(this, extraDaily); }
  scheduledOutlook(options) { return outlook(this, options); }
  cashWindow(days = 30) { return cashWindow(this, days); }
  nextSettlementDay() { return firstFinancialDay(this) + 6 - this.s.finance.cycle; }
  operations() { return operations(this); }
  diagnostics() { return diagnostics(this); }
  staffingEvidence(role) { return staffingEvidence(this, role); }
  investment(plan, options) { return investment(this, plan, options); }
  growthReadiness(plan, options) { return growthReadiness(this, plan, options); }
  planDailyCost(plan) { return planDailyCost(this, plan); }
  // ---------------------------------------------------------------- scenarios (GDD §44): visible goals + fail conditions
  metric(k) {
    const s = this.s, last = s.days.slice(-30);
    switch (k) {
      case 'occ': return this.occupancy().pct;
      case 'rep': return this.reputation();
      case 'upperLeased': return this.objs('unit').filter((u) => (u.f || 0) > 0 && u.lease).length;
      case 'climateLeased': return this.objs('unit').filter((u) => u.env === 'climate' && u.lease).length;
      case 'climateScore': return this.metric('climateLeased') >= 5 ? s.exp.climate : 0; // only counts once climate tenants are actually rating it
      case 'elevWait': return this.elevWaitStatus().v;
      case 'contrib30': return last.length < 30 ? -1 : last.reduce((a, d) => a + d.rent - d.opex - d.payroll, 0);
      case 'roll': return this.rentRoll();
      case 'cash': return s.cash;
      default: return isKit(s) ? kitMetric(this, k) : (scenarioMetric(this, k) ?? 0);
    }
  }
  // GV-01: the elevator-wait goal needs live service. A broken, unpowered or extension-closed cab, a building nobody has
  // ridden, or no boarding anywhere in the last 7 days is unmet (99). el.avgWait itself is unchanged.
  // GV-02: the wait is what passengers actually waited on the last LIFT_WAIT.days days with riders (within the last 7 days),
  // across every cab (one sample per boarding), plus everyone still queuing with the time they have waited so far. GV-01 took the worst per-cab average, which
  // only moves when someone boards that cab: a quiet second lift kept one slow ride for days and blocked the goal while
  // passengers were waiting a few minutes. Congestion still counts in full: every slow boarding and every person stuck in a
  // queue is in the average.
  noteLiftWait(w) {
    const s = this.s, d = this.day, log = (s.liftWaits ||= []);
    let last = log[log.length - 1]; if (!last || last[0] !== d) { last = [d, 0, 0]; log.push(last); }
    last[1]++; last[2] = Math.round((last[2] + w) * 100) / 100;
    while (log.length > LIFT_WAIT.days) log.shift(); // the last LIFT_WAIT.days days that had riders
  }
  liftWaitSamples() {
    const s = this.s, d = this.day, agent = (id) => s.agents.find((a) => a.id === id);
    let n = 0, sum = 0, queued = 0;
    for (const [day, k, w] of s.liftWaits || []) if (day > d - 7) { n += k; sum += w; } // riding days within the GV-01 7-day freshness rule
    for (const el of this.objs('elevator')) if (el.cstate === 'operating') for (const id of el.q.flat()) { const a = agent(id); if (a && Number.isFinite(a.elevT0)) { queued++; sum += Math.max(0, s.t - a.elevT0); } }
    return { n, queued, sum };
  }
  elevWaitStatus() {
    const s = this.s, els = this.objs('elevator').filter((e) => e.cstate === 'operating');
    if (!els.length) return { v: 99, note: 'no elevator' };
    if (els.some((e) => !this.works(e))) return { v: 99, note: 'out of service' };
    if (els.some((e) => e.extensionDrain || e.serviceTestUntil > s.t)) return { v: 99, note: 'closed for extension' };
    const fresh = els.filter((e) => Number.isFinite(e.avgWait) && Number.isFinite(e.lastBoardT) && s.t - e.lastBoardT <= 7 * MIN_PER_DAY);
    if (!fresh.length) return { v: 99, note: els.some((e) => Number.isFinite(e.lastBoardT)) ? 'no riders this week' : 'no riders yet' };
    const W = this.liftWaitSamples();
    if (!W.n) return { v: Math.max(...fresh.map((e) => e.avgWait)), note: null }; // no passenger log yet (state from before GV-02)
    return { v: W.sum / (W.n + W.queued), note: null, riders: W.n, queued: W.queued };
  }
  goalMet(g) { const v = this.metric(g.k); return g.cmp === '<' ? v < g.v : v >= g.v; }
  scenarioCheck(day) {
    const s = this.s, sc = s.scenario;
    if (isComeback(s)) { checkComeback(this); return; }
    if (isKit(s)) { kitCheck(this, day); return; } // SK-01 scenarios: held goals, decisions, checkpoints
    // The deadline day's 7:00 batch is the final eligible goal checkpoint.
    if (sc.deadline != null && day > sc.deadline) { sc.status = 'lost'; sc.endDay = day; sc.why = `Day ${sc.deadline} deadline passed`; this.emit('scenario_end', { won: false }); return; }
    const f = sc.fail; let failing = false;
    if (f && f.cashBelow != null && this.financialPosition().netLiquid < f.cashBelow) failing = true;
    sc.badDays = failing ? (sc.badDays || 0) + 1 : 0;
    const extra = extraFail(this, sc);
    if (extra) { sc.status = 'lost'; sc.endDay = day; sc.why = extra; this.emit('scenario_end', { won: false }); return; }
    const allMet = holdStep(sc, sc.goals.every((g) => this.goalMet(g)));
    if (allMet) { sc.status = 'won'; sc.endDay = day; this.emit('scenario_end', { won: true }); this.milestone('scenario_' + sc.id); return; }
    if (f && f.cashDays && sc.badDays >= f.cashDays) { sc.status = 'lost'; sc.endDay = day; sc.why = `Cash after bills and debt stayed below ${cashText(sc, f.cashBelow)} for ${f.cashDays} days`; this.emit('scenario_end', { won: false }); return; }
    if (failing && sc.badDays === 1) this.emit('cash_warn', { msg: `Scenario risk: cash after bills and debt below ${cashText(sc, f.cashBelow)} - ${f.cashDays} days of this ends the run` });
  }
  gp11Review(period) { return monthReviewExtras(this, period); } // GP-11 B hook
  settledDemand() {
    const s = this.s, settled = MARKETS[s.market.id].settled;
    if (!this.pressureOn() || !settled || s.scenario) return 1;
    return s.market.id === 'maple' && this.gpCareer() ? 0.65 : settled;
  }
  genProspects(day, frac) {
    const s = this.s, M = MARKETS[s.market.id]; const rep = this.reputation();
    const press = this.season(day) * (1 - this.compShare()) * this.reviewFactor() * this.settledDemand() * ((s.coTier || 1) >= 4 ? 1.1 : 1) * this.promoFactor();
    const ad = this.activeAd(), reach = marketReach(this);
    // GP-07 seasonal customers: which sizes are wanted shifts through the year (each size keeps its annual
    // total), and climate demand follows heat and cold. GP-07R1: weather never changes how many shoppers come or
    // how many inquire online; a walk-in planned during a storm arrives after it clears (shelterMinute).
    const shaped = this.seasonShaped(), seed = weatherSeed(s), region = regionOf(s);
    const W = this.weatherToday(day);
    const onlineP = 0.4;
    for (const sz of Object.keys(M.demand)) {
      const adF = this.adFactor(sz);
      const lam = M.demand[sz] * (s.opts && s.opts.demand || 1) * demandFactor(s, day) * frac * (0.45 + 0.8 * rep) * (s.mode === 'tutorial' && !s.tut.done ? 0.75 : 1) * press * adF * shopperReach(reach, M.demand, sz)
        * (shaped ? sizeMix(sz, day) : 1) * lgDemand(this, sz);
      let k = 0; const L = Math.exp(-lam); let p = 1; do { k++; p *= this.rnd(); } while (p > L); k--;
      for (let j = 0; j < k; j++) {
        const share0 = (s.opts && s.opts.climateShare != null ? s.opts.climateShare : M.climateShare) + lgClimate(this);
        const needsClimate = this.rnd() < (shaped ? clamp(share0 + climateShift(region, day), 0, 1) : share0);
        const online = this.rnd() < onlineP;
        const lo = Math.max(OFFICE_HOURS[0] + 0.5, frac < 1 ? this.hour + 0.3 : 0);
        let t = online ? s.t + 1 + Math.floor(this.rnd() * MIN_PER_DAY * frac) : this.randomTime(day, lo, Math.max(lo + 0.5, OFFICE_HOURS[1] - 1));
        if (!online && shaped) t = (day - 1) * MIN_PER_DAY + shelterMinute(W, t - (day - 1) * MIN_PER_DAY); // waits out a storm
        const adHit = ad && adF > 1 && this.rnd() < (adF - 1) / adF ? ad.id : null;
        if (adHit) ad.inquiries = (ad.inquiries || 0) + 1;
        const arrival = Math.max(s.t + 1, t);
        // A shopper may walk away from a long approach queue. Existing tenant trips retain their retries.
        const patience = !online && reach ? { visitDeadline: arrival + 90 } : {};
        this.schedule({ kind: online ? 'online' : 'prospect', size: sz, climate: needsClimate, ad: adHit, ...patience }, arrival);
      }
    }
  }
  creditLimit() { return Math.max(8000, Math.round(this.rentRoll() * 4 / 1000) * 1000); }
  cashCheck(burn) { // financial warnings and a recoverable distress path
    const s = this.s, P = this.financialPosition(); const firstNeg = P.netLiquid < 0 && !s.loan.neg; s.loan.neg = P.netLiquid < 0;
    if (!firstNeg && s.t - s.loan.warnT < 3 * MIN_PER_DAY) return;
    if (P.netLiquid < 0) {
      s.loan.warnT = s.t;
      this.emit('cash_warn', { msg: `Bills and credit-line debt exceed cash by $${Math.round(-P.netLiquid).toLocaleString()}. Collect overdue rent, reduce future costs or arrange cash; borrowing adds matching debt.` });
      const room = this.creditLimit() - s.loan.bal;
      if (room >= 1000) this.convo({ key: 'loan', who: 'Community Bank', text: `We can open a credit line for your storage business. Up to $${room.toLocaleString()} at about 1.2% per month.`, sev: 'critical',
        actions: [{ label: `Draw $${Math.min(room, Math.max(5000, Math.ceil(-s.cash / 1000) * 1000 + 3000)).toLocaleString()}`, action: { type: 'loan', amt: Math.min(room, Math.max(5000, Math.ceil(-s.cash / 1000) * 1000 + 3000)) } }, { label: 'Not now' }] });
    } else if (P.available < 0) {
      s.loan.warnT = s.t;
      this.emit('cash_warn', { msg: `Cash covers bills, but is $${Math.round(-P.available).toLocaleString()} below the recommended reserve. Fill ready units or trim future costs before optional spending.` });
    }
  }
  act_loan(a) {
    const s = this.s, amt = Math.floor(Number(a.amt) || 0); const room = this.creditLimit() - s.loan.bal;
    if (amt <= 0) return { ok: false }; if (amt > room) return { ok: false, msg: `Credit limit reached ($${room.toLocaleString()} available)` };
    s.loan.bal += amt; this.money(amt, 'loan', 'Credit line draw'); this.emit('loan'); return { ok: true, msg: `Borrowed $${amt.toLocaleString()}` };
  }
  act_repay(a) {
    const s = this.s, amt = Math.min(s.loan.bal, Math.floor(Number(a.amt) || 0)); if (amt <= 0) return { ok: false, msg: 'Nothing to repay' };
    if (s.cash < amt) return { ok: false, msg: 'Not enough cash' };
    s.loan.bal -= amt; this.money(-amt, 'debt', 'Credit line repayment'); return { ok: true, msg: `Repaid $${amt.toLocaleString()}` };
  }
  dailyOpex(day = this.day) {
    const s = this.s, o = { base: OPEX.base, units: 0, lights: 0, security: 0, doors: 0, elevators: 0, hvac: 0, amenities: 0, utilities: 0 };
    for (const x of Object.values(s.objects)) {
      if (x.cstate !== 'operating') continue;
      if (x.type === 'unit') o.units += OPEX.perUnit;
      else if (x.type === 'light') o.lights += OPEX.light;
      else if (x.type === 'unitLight') o.lights += 0.03;
      else if (x.type === 'camera') o.security += OPEX.camera;
      else if (x.type === 'gate') o.security += OPEX.gate + OPEX.keypad;
      else if (x.type === 'door') { if (x.kind === 'auto') o.doors += OPEX.doorAuto; if (x.keypad === 'operating') o.security += OPEX.keypad; }
      else if (x.type === 'elevator') o.elevators += OPEX.elevator;
      else if (x.type === 'hvac') o.hvac += OPEX.hvacPlant;
      else if (x.type === 'restroom') o.amenities += OPEX.restroom;
      else if (x.type === 'fountain') o.amenities += OPEX.fountain;
      else if (x.type === 'power') o.utilities += OPEX.power;
    }
    for (const e of Object.values(this.D.hvac)) o.hvac += e.load * OPEX.hvacPerClimateCell;
    if (this.pressureOn()) { o.tax = 4 + 0.25 * this.objs('unit').filter((u) => u.cstate === 'operating').length; const k = this.costIdx(day) * ((s.coTier || 1) >= 4 ? 0.92 : 1); for (const key of Object.keys(o)) o[key] = Math.round(o[key] * k * 100) / 100; }
    { const k = s.opts && s.opts.costs; if (k && k !== 1) for (const key of Object.keys(o)) o[key] = Math.round(o[key] * k * 100) / 100; }
    o.total = Object.values(o).reduce((a, b) => a + b, 0);
    o.payroll = s.staff.reduce((a, st) => a + st.wage, 0);
    return o;
  }
  wear(o, amt, key = 'cond') {
    amt *= (this.s.opts && this.s.opts.wear != null ? this.s.opts.wear : 1);
    const before = o[key]; o[key] = Math.max(0, o[key] - amt);
    if (before >= 0.2 && o[key] < 0.2) { this.emit('fault', { obj: o.id, x: o.x, y: o.y, f: o.f || 0, sev: o.type === 'elevator' || o.type === 'hvac' ? 'critical' : 'attention' }); this.markDirty(); }
    else if (before >= 0.45 && o[key] < 0.45) {
      this.emit('degraded', { obj: o.id, x: o.x, y: o.y, f: o.f || 0 });
      // Lights dim and HVAC plants derate below 45%: refresh the derived lighting/HVAC caches now, so play
      // does not depend on an unrelated rebuild (or on a save/reload, which always rebuilds).
      if (key === 'cond' && (o.type === 'light' || o.type === 'hvac')) this.markDirty();
    }
  }
  randomTime(day, h0, h1) { return (day - 1) * MIN_PER_DAY + Math.floor((h0 + this.rnd() * (h1 - h0)) * 60); }
  randomAccessTime(day) { return this.randomTime(day, ACCESS_HOURS[0] + 0.5, ACCESS_HOURS[1] - 1.5); }
  schedule(v, t) {
    const x = { ...v, t: Math.max(this.s.t + 1, t) }; this.s.visits.push(x);
    if (this.s.shop && !x.rx && (x.kind === 'moveout' || x.kind === 'bigaccess' || x.online)) retailTenantEvent(this, x, x.t); // A2 tenant shop trips
  }
  marketRent(u) { const M = MARKETS[this.s.market.id]; const base = M.rent[u.size] * (u.env === 'climate' ? M.climatePremium : 1) * this.rentIdx(); return u?.renovated ? base * 1.04 : base; }
  askFor(u) { const base = this.upperAskOf(u, this.s.market.ask[productKey(u.size, u.env)]); return u?.renovated ? Math.round(base * 1.04) : base; } // GP-11 D + single +4% refurbishment lift
  // GP-11 D hooks (one place each, so whole-state parent comparisons in tests can turn the change off)
  upperAskOf(u, ask) { return upperAsk(this.s, u, ask); }
  decisionHook(a) { return decisionBefore(this, a); } // GP-12B hook (one place, so whole-state parent comparisons can turn it off)
  act_decision(a) { return decisionAct(this, a); } // GP-12B: set a management decision aside ("Not now") or bring it back
  act_upperPricing(a) { // GP-11 D: how upstairs units are priced (new leases only; existing rents unchanged)
    if (!UPPER_MODES[a.v]) return { ok: false };
    this.s.market.upper = a.v;
    return { ok: true, msg: a.v === 'same' ? 'Upstairs units now ask the ground-floor rent. Existing leases keep their rent.' : `Upstairs units now ask ${Math.round((1 - upperFloorDiscount(this.s)) * 100)}% less, like the local market. Existing leases keep their rent.` };
  }
  reputation() { const e = this.s.exp; return (e.access * 1 + e.convenience * 1.3 + e.cleanliness * 0.9 + e.security * 0.9 + e.climate * 0.5 + e.service * 0.7 + e.value * 1.1 + (e.comfort ?? 0.8) * 0.4) / 6.8; }
  // ============================================================ MARKET PRESSURE
  // Competitors, seasons, reviews and rising costs. An ignored property levels off and slips;
  // a well-run one (fair prices, fixed equipment, clean, staffed) keeps pulling ahead.
  // Off in the tutorial (until graduation) and creative mode. Scenarios get seasons, reviews, rising costs and one rival.
  pressureOn() { const s = this.s; return !s.creative && !(s.mode === 'tutorial' && !s.tut.done) && !(s.opts && s.opts.competition === false); }
  costIdx(day = this.day) { return this.pressureOn() ? 1.04 ** ((day - 1) / 365) : 1; }
  rentIdx() { return this.pressureOn() ? 1.03 ** ((this.day - 1) / 365) : 1; }
  season(day = this.day) { return this.pressureOn() ? 1 + 0.2 * Math.sin(2 * Math.PI * (day - 80) / 365) : 1; } // moving season peaks in early summer
  // GP-07 living seasons and regional weather (derived from seed, region and day; never saved).
  seasonShaped() { return this.pressureOn() && !this.s.scenario; }
  region() { return regionOf(this.s); }
  calendar(day = this.day) { return seasonCalendar(day); }
  // Today's regional weather follows the saved daily rain flag; its character is derived (seed, region, day).
  weatherToday(day = this.day) { return weatherDay(weatherSeed(this.s), regionOf(this.s), day, this.s.weather === 'rain'); }
  weatherNow() { return kindAt(this.weatherToday(), this.hour); }
  forecast(n = 5, day = this.day) { return forecastDays(weatherSeed(this.s), regionOf(this.s), day, this.s.weather === 'rain', this.seasonShaped(), n); }
  weatherTick() { // the rain flag is not changed here; regional character changes are presentation only
    const kind = this.weatherNow(), prev = this._wxKind; this._wxKind = kind;
    if (prev !== undefined && kind !== prev) this.present('sky', { kind, prev });
  }
  // Presentation-only notices (sky changes, season arrivals, shopper chatter) stay out of the simulation event
  // stream, so recorded event and state traces are unchanged. Bounded: headless runs never need to read them.
  present(type, data = {}) { const q = this.presentation ||= []; q.push({ type, t: this.s.t, ...data }); if (q.length > 64) q.shift(); }
  // Open-market saves keep only whether a storm is on today or just ended, for shopper storm stories. GP-07R1: no
  // demand backlog is carried; fields an earlier GP-07 save held (walk, visit, multipliers) are dropped here.
  weatherCarry(day) {
    const s = this.s, W = this.weatherToday(day), c = s.wxCarry || {}, stormToday = W.kind === 'storm' || W.kind === 'snow';
    s.wxCarry = { day, storm: stormToday || c.day === day - 1 && !!c.stormToday, stormToday };
  }
  seasonName(day = this.day) { const v = Math.sin(2 * Math.PI * (day - 80) / 365); return v > 0.5 ? 'Peak moving season' : v < -0.5 ? 'Winter slowdown' : v > 0 ? 'Busy season building' : 'Shoulder season'; }
  openComps() { return (this.s.mkt.comp || []).filter((c) => this.day >= c.opens); }
  compShare() {
    if (!this.pressureOn()) return 0; const rep = this.reputation(); let sh = 0;
    for (const c of this.openComps()) { const ramp = clamp((this.day - c.opens) / 60, 0, 1); sh += c.strength * (0.4 + 0.6 * ramp) * clamp(1.45 - rep, 0.45, 1.1); }
    return clamp(sh, 0, 0.5);
  }
  compPrice() { const cs = this.openComps(); return cs.length ? Math.min(...cs.map((c) => c.price)) : null; }
  rating() { const r = (this.s.mkt.reviews || []).slice(-25); return r.length < 3 ? null : r.reduce((a, x) => a + x.stars, 0) / r.length; }
  reviewFactor() { const r = this.rating(); return r == null || !this.pressureOn() ? 1 : clamp(0.7 + 0.075 * r, 0.78, 1.08); }
  postReview(tn, leaving) {
    const s = this.s; if (!this.pressureOn()) return;
    const stars = clamp(Math.round(1 + 4 * clamp((tn.sat - 0.35) / 0.55, 0, 1) + (this.rnd() - 0.5)), 1, 5);
    const e = s.exp; const dims = [['security', 'dark, unwatched corners'], ['cleanliness', 'dirty loading area and halls'], ['convenience', 'waiting for carts and the elevator'], ['service', 'slow help at the office'], ['value', 'the rent for what you get'], ['access', 'gate and door problems']];
    const worst = dims.slice().sort((a, b) => e[a[0]] - e[b[0]])[0];
    const text = stars >= 4 ? this.pick(['Clean, easy and well kept.', 'Staff were helpful and the place feels safe.', 'Fair price, no hassles.', 'Easy in and out. Would recommend.'])
      : stars === 3 ? `Fine overall, but ${worst[1]} could be better.` : `Disappointed: ${worst[1]}.${leaving ? ' Moving out.' : ''}`;
    s.mkt.reviews.push({ t: s.t, name: tn.name.split(' ')[0], stars, text, dim: stars <= 3 ? worst[0] : null }); if (s.mkt.reviews.length > 40) s.mkt.reviews.shift();
    this.emit('review', { stars, text, name: tn.name });
  }
  marketDay(day) {
    const s = this.s, M = s.mkt; if (!this.pressureOn()) return;
    if (M.nextComp == null) M.nextComp = day + (s.scenario ? 50 : 45) + Math.floor(this.rnd() * 30);
    if (day >= M.nextComp && M.comp.length < (s.scenario ? 1 : 3)) { // scenarios get one rival mid-run
      const used = new Set(M.comp.map((c) => c.name)); const name = COMP_NAMES.find((n) => !used.has(n)) || 'Another facility';
      const c = { id: this.id(), name, announced: day, opens: day + 30, strength: Math.round((0.16 + this.rnd() * 0.1) * 100) / 100, price: Math.round((0.88 + this.rnd() * 0.06) * 100) / 100, dist: Math.round((1.2 + this.rnd() * 2.3) * 10) / 10 };
      M.comp.push(c); M.nextComp = day + 200 + Math.floor(this.rnd() * 120);
      this.emit('comp_announce', { name: c.name, opens: c.opens, dist: c.dist, price: c.price });
    }
    for (const c of M.comp) if (day === c.opens) this.emit('comp_open', { name: c.name, price: c.price });
    for (const tn of Object.values(s.tenants)) if (!tn.leaving && this.rnd() < 1 / 150) this.postReview(tn, false);
  }
  // ============================================================ STORY EVENTS (Round 14)
  // Rare, readable moments built on existing systems. Each one asks the player for a decision.
  // One break-in at an occupied unit: the tenant loses satisfaction, security drops, and the tenant asks to have the
  // deductible covered or a police report filed. Shared by the random break-in in dramaDay and scenario events
  // (Harborview's theft wave); `story` only changes the wording. Same state changes and RNG draws as before.
  breakIn(u, day, story = null) {
    const s = this.s, D = (s.drama ||= { lastBreak: -99, wars: {} }), L = s.leases[u.lease], tn = s.tenants[L.tenant];
    D.lastBreak = day; tn.sat = clamp(tn.sat - 0.25, 0, 1); s.exp.security = clamp(s.exp.security - 0.05, 0, 1);
    if (s.shop) retailTenantEvent(this, { kind: 'lock', tenant: tn.id, unit: u.id }, s.t); // A2: the cut lock needs replacing
    const loss = Math.round((400 + this.rnd() * 1800) / 50) * 50;
    this.emit('drama', { k: 'breakin', title: story?.title || `Break-in at Unit ${u.num}`, sub: story?.sub || (s.exp.security < 0.65 ? 'Dark, unwatched corners invite thieves. Lights and cameras deter them.' : 'Even well-run properties get hit sometimes.'), x: u.x, y: u.y, f: u.f || 0 });
    this.convo({ key: 'bi' + u.id, who: tn.name, obj: u.id, sev: 'attention', overlay: 'security', ttl: 10 * 60, def: 1, auto: 1,
      text: story?.text ? story.text(loss) : `Someone cut the lock on Unit ${u.num}. About $${loss.toLocaleString()} of my things are gone. What are you going to do about it?`,
      actions: [{ label: 'Cover their insurance deductible ($250)', action: { type: 'cv', op: 'biCover', tenant: tn.id } }, { label: 'File a police report and apologize', action: { type: 'cv', op: 'biReport', tenant: tn.id } }] });
    return { tenant: tn, loss };
  }
  dramaDay(day) {
    const s = this.s; if (!this.pressureOn()) return;
    const D = (s.drama ||= { lastBreak: -99, wars: {} });
    // break-in: dark, unwatched properties get hit more often
    const occ = this.objs('unit').filter((u) => u.lease && s.leases[u.lease] && s.tenants[s.leases[u.lease].tenant]);
    const dark = (u) => this.doorExposed(u); // SI-1: the door frontage, never a footprint cell
    // notice before trouble (concept §9, GDD §2): a low-security property is warned, with the dark spots marked, days before any break-in
    const risky = s.exp.security < 0.65;
    // after the player has acknowledged it twice, only warn again if security gets worse (pre-merge fix 4)
    const nagOk = (D.noted || 0) < 2 || s.exp.security < (D.warnSec ?? 1) - 0.05;
    if (risky && (D.warned == null || (day - D.warned > 45 && nagOk))) {
      D.warned = day; D.warnSec = s.exp.security; if ((D.noted || 0) >= 2) D.noted = 1; const spot = this.objs('unit').find(dark) || occ[0];
      this.convo({ key: 'secrisk', who: 'Security check', sev: 'attention', obj: spot ? spot.id : undefined, overlay: 'security', ttl: 2 * MIN_PER_DAY, def: 0,
        text: 'Parts of the lot are dark and off camera. Unwatched spots are where break-ins happen. The security map marks them with a cross.',
        actions: [{ label: 'Noted', action: { type: 'cv', op: 'noted' } }] });
    }
    const pBreak = 0.0022 * (1 + 8 * clamp(0.8 - s.exp.security, 0, 0.8));
    const warnedOk = !risky || (D.warned != null && day - D.warned >= 3);
    if (occ.length && warnedOk && day - D.lastBreak > 20 && this.rnd() < pBreak) {
      const pool = occ.filter(dark).length ? occ.filter(dark) : occ; // thieves pick the dark, unwatched units: the cause is on the map
      this.breakIn(pool[Math.floor(this.rnd() * pool.length)], day);
    }
    // price war: a rival that has been open a few weeks cuts its prices once
    for (const c of this.openComps()) {
      if (D.wars[c.id] || day - c.opens < 20) continue;
      D.wars[c.id] = 'pending'; if (this.rnd() < 0.4) { D.wars[c.id] = 'none'; continue; }
      c.price = Math.round((c.price - 0.06) * 100) / 100; D.wars[c.id] = day;
      this.emit('drama', { k: 'pricewar', title: `${c.name} cut prices`, sub: `They now charge about ${Math.round((1 - c.price) * 100)}% under market. Your move.` });
      this.convo({ key: 'pw' + c.id, who: 'Market watch', sev: 'attention', ttl: 24 * 60, def: 1, auto: 1, comp: c.id,
        text: `${c.name} just dropped its rents to about ${Math.round((1 - c.price) * 100)}% under market. Price shoppers will notice this week.`,
        actions: [{ label: 'Match them: cut new-tenant rents 6%', action: { type: 'cv', op: 'pwMatch', comp: c.id } }, { label: 'Hold your prices', action: { type: 'cv', op: 'pwHold', comp: c.id } }, { label: 'Run local search ads ($500)', action: { type: 'cv', op: 'pwAd', comp: c.id } }] });
    }
  }
  syncAd() {
    const m = this.s.mkt; const a = m && m.ad;
    if (a && this.day > a.until) { a.ended = a.until; m.adHistory.push(a); if (m.adHistory.length > 8) m.adHistory.shift(); m.ad = null; }
    return m && m.ad;
  }
  activeAd() { const a = this.syncAd(); return a && this.day <= a.until ? a : null; }
  findAd(id) { const m = this.s.mkt; const a = m && m.ad; if (a && a.id === id) return a; return (m && m.adHistory || []).find((x) => x.id === id) || null; }
  adFactor(size) {
    const a = this.activeAd(); if (!a) return 1;
    if (a.kind === 'local') return 1.45;
    if (a.kind === 'size' && a.target === size) return 2.5;
    return 1;
  }
  act_ad(a) {
    const s = this.s, m = s.mkt; this.syncAd();
    if (m.ad) return { ok: false, msg: `A campaign is already running through Day ${m.ad.until}` };
    const kind = a.kind === 'size' ? 'size' : 'local', target = kind === 'size' ? String(a.target || '') : null;
    if (kind === 'size' && !MARKETS[s.market.id].demand[target]) return { ok: false, msg: 'Unknown unit-size target' };
    const cost = kind === 'size' ? 250 : 500;
    if (!this.unlimited() && s.cash < cost) return { ok: false, msg: 'Not enough cash' };
    const label = kind === 'size' ? `${target} vacancy campaign` : 'Local search campaign';
    this.money(-cost, 'marketing', 'Advertising - ' + label);
    spendCompanyGoalCredit(this, 'marketing', cost);
    m.ad = { id: this.id(), kind, target, label, start: this.day, until: this.day + 29, cost, inquiries: 0, leases: 0, revenue: 0 };
    this.emit('ad_start', { kind, target, until: m.ad.until });
    return { ok: true, msg: `${label} running for 30 days` };
  }
  promoFactor() { const m = this.s.mkt; return m && m.promoUntil && this.day <= m.promoUntil ? 1.18 : 1; }
  lostRecent(days = 30) { return lossesInPeriod(this.s.mkt.lostLog, rollingShopperPeriod(this.day, days)); }
  monthReport(day) {
    const s = this.s, last = s.days.slice(-30); if (last.length < 20) return;
    const sum = (k) => last.reduce((a, d) => a + (d[k] || 0), 0);
    const collected = sum('rent') + sum('anc'), contrib = collected - sum('opex') - sum('payroll') - sum('service') - sum('marketing');
    const period = { start: last[0].day, end: last[last.length - 1].day };
    const oc = this.occupancy(), roll = this.rentRoll(), rep = this.reputation(), rating = this.rating(), lost = lossesInPeriod(s.mkt.lostLog, period);
    const prev = s.mkt.reports[s.mkt.reports.length - 1];
    const sug = [];
    const lostN = (k) => lost[k] || 0;
    const sizeLost = {}; for (const x of s.mkt.lostLog) if (x.d >= period.start && x.d <= period.end && (x.r === 'noSize' || x.r === 'noReady')) sizeLost[x.sz] = (sizeLost[x.sz] || 0) + 1;
    const topSize = Object.entries(sizeLost).sort((a, b) => b[1] - a[1])[0];
    if (topSize && topSize[1] >= 3) sug.push({ w: topSize[1] * 3, k: 'build', text: `${topSize[1]} shoppers wanted a ${topSize[0]} and found none available. Build more ${topSize[0]} units or turn vacant ones over faster.` });
    if (lostN('noClimate') >= 2) sug.push({ w: lostN('noClimate') * 3, k: 'climate', text: climateSuggestion(lostN('noClimate')) });
    const cp = this.compPrice();
    if (lostN('price') + lostN('competitor') >= 3) sug.push({ w: (lostN('price') + lostN('competitor')) * 2.5, k: 'price', text: `${lostN('price') + lostN('competitor')} shoppers left over price${cp ? `; ${this.openComps()[0].name} charges about ${Math.round((1 - cp) * 100)}% under market` : ''}. Trim new-tenant rents in Business, or win on quality.` });
    const waiting = s.tasks.filter((t) => !t.assigned).length;
    if (waiting >= 3) sug.push({ w: waiting * 2, k: 'staff', text: `${waiting} jobs are waiting in Operate. Hire a Porter or Tech, or call vendors, before customers notice.` });
    const dims = [['security', 'Security is weak. Add lights or cameras where the Security overlay is dark.'], ['cleanliness', 'Cleanliness is slipping. A Porter keeps loading areas and halls clean.'], ['convenience', 'Interior convenience is low. Check cart stock and elevator waits.'], ['access', 'Access problems (gate, doors). Repair worn equipment.']];
    const gateDown = Object.values(s.objects).some((o) => o.type === 'gate' && o.cstate === 'operating' && o.cond < 0.45);
    for (const [k, t] of dims) if (s.exp[k] < 0.62 && !(k === 'access' && gateDown)) sug.push({ w: (0.62 - s.exp[k]) * 40, k, text: t });
    if (rating != null && rating < 3.6) { const ds = {}; for (const r of s.mkt.reviews.slice(-25)) if (r.dim) ds[r.dim] = (ds[r.dim] || 0) + 1; const top = Object.entries(ds).sort((a, b) => b[1] - a[1])[0]; sug.push({ w: (3.6 - rating) * 8, k: 'reviews', text: `Reviews average ${rating.toFixed(1)} stars${top ? `, mostly about ${top[0]}` : ''}. Online shoppers read them.` }); }
    const legacy = Object.values(s.leases).filter((L) => s.objects[L.unit] && L.rent < 0.9 * this.marketRent(s.objects[L.unit]) && L.status === 'current');
    if (legacy.length >= 3) { const gain = Math.round(legacy.reduce((a, L) => a + this.marketRent(s.objects[L.unit]) * 0.97 - L.rent, 0)); sug.push({ w: legacy.length * 1.5, k: 'rent', text: `${legacy.length} tenants pay well under market. A rent review could add about $${gain.toLocaleString()}/mo (some may move out).` }); }
    const behind = Object.values(s.leases).filter((L) => ['delinquent', 'lien', 'notice'].includes(L.status)).length;
    if (behind >= 2) sug.push({ w: behind * 2, k: 'collect', text: `${behind} accounts are seriously behind. Work them in Business → Collections.` });
    const broken = Object.values(s.objects).filter((o) => o.cstate === 'operating' && o.cond < 0.45 && (['light', 'camera', 'hvac', 'elevator', 'gate', 'fountain'].includes(o.type) || (o.type === 'door' && o.kind === 'auto')));
    if (broken.length) sug.push({ w: 6 + broken.length * 3 + (broken.some((o) => o.type === 'gate') ? 10 : 0), k: 'repair', text: `${broken.length} piece${broken.length > 1 ? 's' : ''} of equipment ${broken.length > 1 ? 'need' : 'needs'} repair${broken.some((o) => o.type === 'gate') ? ', including the gate. Tenants who cannot get in move out' : ''}. Repairs don't happen on their own: tap the wrench pins, or call a vendor in Operate.` });
    if (M_open_comps(this) && !sug.length) sug.push({ w: 1, k: 'comp', text: 'A competitor is open nearby. Keep quality high: strong reputation limits how many shoppers they take.' });
    sug.sort((a, b) => b.w - a.w);
    const Ls = Object.values(s.leases).filter((L) => s.objects[L.unit]); const priceR = Ls.length ? Ls.reduce((a, L) => a + L.rent / this.marketRent(s.objects[L.unit]), 0) / Ls.length : 1;
    const ref = s.mkt.reports.length >= 3 ? s.mkt.reports[s.mkt.reports.length - 3].roll : null; const growth = ref ? roll / Math.max(1, ref) - 1 : 0;
    // Grade = how well the property is run AND whether it is growing, not just whether it is full.
    const eq = Object.values(s.objects).filter((o) => o.cstate === 'operating' && (['light', 'camera', 'hvac', 'elevator', 'gate', 'fountain'].includes(o.type) || (o.type === 'door' && o.kind === 'auto')));
    const eqOk = eq.length ? eq.filter((o) => o.cond >= 0.45).length / eq.length : 1;
    const stale = s.tasks.filter((t) => !t.assigned && !t.vendor && s.t - t.created > 2 * MIN_PER_DAY).length;
    const upkeep = clamp(eqOk * 10 - Math.min(6, stale * 1.5), 0, 10);
    const growPts = clamp(4 + growth * 80, 0, 15);
    const score = (oc.pct * 20 + clamp(contrib / Math.max(1, roll), 0, 0.7) / 0.7 * 20 + rep * 20 + (rating != null ? (rating - 1) / 4 * 10 : 7) + clamp((priceR - 0.8) / 0.2, 0, 1) * 10 + upkeep + growPts) * 100 / 105;
    const grade = score >= 88 ? 'A' : score >= 76 ? 'B' : score >= 64 ? 'C' : score >= 52 ? 'D' : 'F';
    const gp11 = this.gp11Review(period); // GP-11 B: cash vs profit, reserves, debt, why rent changed
    const R = { gp11, day, period, month: s.mkt.reports.length + 1, grade, score: Math.round(score), priceR, growth, upkeep: Math.round(upkeep), growPts: Math.round(growPts), stale, eqOk, occ: oc.pct, occN: oc.occ, units: oc.n, roll, rollPrev: prev ? prev.roll : null, collected, contrib, rep, repPrev: prev ? prev.rep : null, rating, leases: sum('leases'), moveouts: sum('moveouts'), lost, sug: sug.slice(0, 3).map((x) => x.text), season: this.seasonName(day), comps: this.openComps().map((c) => c.name) };
    s.mkt.reports.push(R); if (s.mkt.reports.length > 12) s.mkt.reports.shift();
    this.emit('report', { month: R.month, grade });
  }
  // ============================================================ COLLECTIONS (GDD §36)
  // Current -> Past Due -> Delinquent (overlocked) -> Lien eligible -> Lien notice -> Auction / clean-out.
  // The player sets policy and handles exceptions; the ladder runs itself.
  stageOf(L) { return L.status === 'current' ? 'Current' : { pastdue: 'Past due', plan: 'Payment plan', delinquent: 'Behind on rent', lien: 'Lien eligible', notice: 'Lien notice', auction: 'Auction scheduled' }[L.status] || 'Past due'; }
  billLease(L, day) {
    const s = this.s, u = s.objects[L.unit]; if (!u) return;
    if (L.status === 'current') {
      if (day < L.nextBill) return;
      // A light monthly check for tenants who rarely visit. No fabricated waits,
      // no second penalty at a rate increase, no extra random or collection draw.
      const tenant=s.tenants[L.tenant];
      if(s.tenantExperience===2 && tenant && !tenant.leaving && u.commercial==='occupied' &&
          L.incT!==s.t && L.reading?.day!==day) {
        this.ensure();
        const value=clamp(1.4 - .6*L.rent/this.marketRent(u),0,1);
        experience(this,tenant,L,{value,security:this.unitSecurity(u)},'Monthly check',.04);
      }
      L.nextBill += BILLING_CYCLE_DAYS;
      if (this.rnd() < 0.955) { this.money(L.rent, 'rent', `Rent - Unit ${u.num}`); noteUnitRent(this, u, L.rent); return; }
      L.status = 'pastdue'; L.balance = L.rent; L.fees = 0; L.dueSince = day; L.feeDone = false;
      this.emit('pastdue', { unit: u.id }); return;
    }
    if (day >= L.nextBill && L.status !== 'auction') { L.balance += L.rent; L.nextBill += BILLING_CYCLE_DAYS; }
    if (L.status === 'auction') return; // waiting for auction day
    const late = day - L.dueSince;
    // does the tenant pay today?
    if (L.status === 'plan') {
      if (day >= L.planDue) { if (this.rnd() < 0.8) return this.payUp(L, 'Payment plan completed'); L.status = 'delinquent'; this.emit('plan_broken', { unit: u.id }); }
      return;
    }
    const pPay = { pastdue: 0.2, delinquent: 0.05, lien: 0.04, notice: 0.035 }[L.status] ?? 0.05;
    if (this.rnd() < pPay) return this.payUp(L, L.status === 'notice' ? 'Paid after lien notice' : 'Past-due rent paid');
    if (!L.feeDone && late >= 5 && s.policies.lateFee > 0) { L.feeDone = true; L.fees = (L.fees || 0) + s.policies.lateFee; }
    if (L.status === 'pastdue' && late >= 15) {
      L.status = 'delinquent';
      if (s.policies.overlock) { u.overlock = true; this.emit('overlock', { unit: u.id, x: u.x, y: u.y, f: u.f || 0 }); }
    } else if (L.status === 'delinquent' && late >= 30) {
      L.status = 'lien'; L.lienDay = day; this.emit('lien_eligible', { unit: u.id });
      const delegated = this.hasManager() && s.policies.managerNotices !== false;
      if (s.policies.autoNotice || delegated) {
        const worker = delegated && (availableDelegate(this, 'manager', ADMIN_MINUTES['collect:notice'], { deadline: true }) ||
          availableDelegate(this, 'clerk', ADMIN_MINUTES['collect:notice'], { deadline: true }));
        if (delegated && !worker) pendingAdmin(this, `notice:${L.id}:${L.dueSince}`, 'notice', L.id, 'Lien notice');
        asActor(this, worker || 'auto', () => this.startNotice(L));
        if (worker) this.mgr(`Sent a lien notice for Unit ${u.num} (${this.fmtMoney(this.owed(L))} owed)`);
      }
      else this.convo({ key: 'lien' + L.id, who: 'Collections', sev: 'critical', obj: u.id, ttl: 3 * MIN_PER_DAY, def: 0,
        text: `Unit ${u.num} is ${late} days past due and owes ${this.fmtMoney(this.owed(L))}. The account can now get a lien notice (the legal notice for unpaid rent).`,
        actions: [{ label: 'Send lien notice', action: { type: 'collect', op: 'notice', lease: L.id } }, { label: 'Offer a payment plan', action: { type: 'collect', op: 'plan', lease: L.id } }, { label: 'Waive fees, wait 14 days', action: { type: 'collect', op: 'waive', lease: L.id } }] });
    } else if (L.status === 'lien' && day - (L.lienDay || day) >= 14) this.startNotice(L); // standard procedure if nobody decides
    else if (L.status === 'notice' && day >= L.noticeUntil) this.scheduleAuction(L);
  }
  owed(L) { return Math.round((L.balance || 0) + (L.fees || 0)); }
  fmtMoney(v) { return '$' + Math.round(v).toLocaleString(); }
  payUp(L, why) {
    const s = this.s, u = s.objects[L.unit], amt = this.owed(L);
    if (amt > 0) { this.money(L.balance, 'rent', `${why} - Unit ${u.num}`); noteUnitRent(this, u, L.balance); if (L.fees) this.money(L.fees, 'anc', `Late fees - Unit ${u.num}`); }
    this.dropConvo('lien' + L.id); L.status = 'current'; L.balance = 0; L.fees = 0; L.feeDone = false; L.noticeUntil = null; L.planDue = null; u.overlock = false;
    const tn = s.tenants[L.tenant]; if (tn) tn.sat = clamp(tn.sat - 0.04, 0, 1);
    this.emit('paid_up', { unit: u.id, amt });
  }
  dropConvo(key) { this.s.convos = this.s.convos.filter((c) => c.key !== key); }
  startNotice(L) { this.dropConvo('lien' + L.id); const u = this.s.objects[L.unit]; L.status = 'notice'; L.noticeUntil = this.day + 14; adminRecord(this, `notice:${L.id}:${L.dueSince}`, 'notice', ADMIN_MINUTES['collect:notice'], { subject: L.id }); this.emit('lien_notice', { unit: u.id }); }
  nextAuctionDay(minDay) { let d = minDay; while (d % 7 !== 6) d++; return d; } // Saturdays
  scheduleAuction(L) {
    const s = this.s, u = s.objects[L.unit]; L.status = 'auction'; this.dropConvo('lien' + L.id);
    if (!s.auction || s.auction.done) s.auction = { day: this.nextAuctionDay(this.day + 2), done: false };
    L.auctionDay = s.auction.live ? this.nextAuctionDay(this.day + 2) : s.auction.day; asActor(this, 'auto', () => adminRecord(this, `auction:${L.id}:${L.auctionDay}`, 'auction', 0, { subject: L.id })); this.emit('auction_scheduled', { unit: u.id, day: L.auctionDay });
  }
  auctionTick() { // runs every minute; cheap
    const s = this.s, A = s.auction; if (!A || A.done || this.day !== A.day) return;
    const m = this.mod;
    if (m === 10 * 60 && !A.live) {
      const lots = Object.values(s.leases).filter((L) => L.status === 'auction');
      if (!lots.length) { A.done = true; return; }
      A.live = { until: s.t + 80, lots: lots.map((L) => L.id) };
      if (s.policies.resolution === 'auction') this.emit('auction_start', { units: lots.map((L) => L.unit) });
    }
    if (A.live && s.t >= A.live.until) {
      // A lot the Owner opened but did not sell keeps the result it was opened with, so leaving never redraws it.
      for (const id of A.live.lots) {
        const L = s.leases[id]; if (!L || L.status !== 'auction') continue;
        settleLot(this, L, A.live.drawn?.[id] || (s.policies.resolution === 'auction' ? drawLot(this, L) : null));
      }
      closeAuction(this);
    }
  }
  act_collect(a) { // OCS-07A: a collections step is charged only when it changed the account (R-6)
    const L0 = this.s.leases[a.lease], u0 = L0 && this.s.objects[L0.unit];
    const pre = L0 && { dueSince: L0.dueSince, planTried: !!L0.planTried, overlock: !!u0?.overlock, status: L0.status, noticeUntil: L0.noticeUntil };
    const r = this.collectAction(a);
    if (pre && this.s.leases[a.lease] === L0) {
      const id = L0.id, m = ADMIN_MINUTES['collect:' + a.op];
      if (a.op === 'plan' && !pre.planTried && L0.planTried) adminRecord(this, `collect:${id}:plan`, 'collect', m, { subject: id, op: 'plan' });
      else if (a.op === 'waive' && r.ok) adminRecord(this, `collect:${id}:waive:${pre.dueSince}`, 'collect', m, { subject: id, op: 'waive' });
      else if (a.op === 'unlock' && r.ok && pre.overlock) adminRecord(this, `collect:${id}:unlock:${this.s.t}`, 'collect', m, { subject: id, op: 'unlock' });
      else if (a.op === 'hold' && r.ok && pre.status === 'auction') adminRecord(this, `collect:${id}:hold:${L0.auctionDay ?? pre.noticeUntil}`, 'collect', m, { subject: id, op: 'hold' });
      // 'notice' is recorded once per delinquency episode inside startNotice, whoever sends it.
    }
    return r;
  }
  collectAction(a) {
    const s = this.s, L = s.leases[a.lease]; if (!L) return { ok: false, msg: 'That account has closed' };
    const u = s.objects[L.unit], tn = s.tenants[L.tenant];
    switch (a.op) {
      case 'notice': if (!['delinquent', 'lien', 'pastdue'].includes(L.status)) return { ok: false, msg: 'Not eligible for a lien notice yet' };
        if (this.day - L.dueSince < 30) return { ok: false, msg: 'A lien notice needs 30 days of non-payment' };
        this.startNotice(L); return { ok: true, msg: `Lien notice sent for Unit ${u.num}. Auction in about 2 weeks if unpaid.` };
      case 'plan': {
        if (!['pastdue', 'delinquent', 'lien', 'notice'].includes(L.status)) return { ok: false, msg: 'No plan needed' };
        if (L.planTried) return { ok: false, msg: 'This tenant already had a payment-plan offer' };
        L.planTried = true;
        if (this.rnd() < 0.72) {
          const half = Math.round(L.balance / 2); this.money(half, 'rent', `Payment plan - Unit ${u.num}`); noteUnitRent(this, u, half); L.balance -= half; L.fees = 0;
          L.status = 'plan'; L.planDue = this.day + 14; u.overlock = false; if (tn) tn.sat = clamp(tn.sat + 0.05, 0, 1);
          this.emit('plan_ok', { unit: u.id }); return { ok: true, msg: `${tn ? tn.name : 'Tenant'} paid $${half} now; the rest is due in 14 days. Fees waived, unit unlocked.` };
        }
        return { ok: false, msg: `${tn ? tn.name : 'The tenant'} didn't respond to the payment-plan offer.` };
      }
      case 'waive': L.fees = 0; L.dueSince += 14; if (L.status === 'lien') L.status = 'delinquent'; return { ok: true, msg: `Fees waived for Unit ${u.num}. Lien clock pushed back 14 days.` };
      case 'unlock': u.overlock = false; return { ok: true, msg: `Unit ${u.num} unlocked` };
      case 'hold': if (L.status !== 'auction') return { ok: false }; if (s.auction?.live?.drawn?.[L.id]) return { ok: false, msg: `Unit ${u.num} is already open to bidders` }; L.status = 'notice'; L.noticeUntil = this.day + 14; return { ok: true, msg: `Unit ${u.num} pulled from the auction for 14 days` };
    }
    return { ok: false };
  }

  // ============================================================ FINANCING (GDD §37)
  // Term loans: principal, rate, term, monthly payment, approval limit. Nothing more.
  gpCareer() { const s = this.s; return !s.creative && !s.scenario && (s.mode === 'tutorial' ? s.tut?.done === true : s.companyGoalTracking === true); }
  loanTerms(purpose) { return { rate: (this.s.coTier || 1) >= 3 ? 0.065 : 0.075, months: purpose === 'acquisition' && this.gpCareer() ? 120 : 60 }; }
  loanPmt(P, rate = 0.075, n = 60) { const r = rate / 12; return Math.round(P * r / (1 - Math.pow(1 + r, -n)) * 100) / 100; }
  loanLimit(purpose) {
    const s = this.s; if (this.unlimited()) return 0;
    if (s.mode === 'tutorial' && !s.tut.done) return 0;
    const roll = this.rentRoll(); const pay = s.debt.reduce((a, d) => a + d.pmt, 0);
    const room = roll * 0.45 - pay; if (room <= 0) return 0;
    const { rate, months } = this.loanTerms(purpose); const r = rate / 12;
    const pv = room * (1 - Math.pow(1 + r, -months)) / r;
    return Math.max(0, Math.min(250000, Math.floor(pv / 5000) * 5000));
  }
  act_borrow(a) {
    const s = this.s, amt = Math.floor(Number(a.amt) || 0), lim = this.loanLimit(a.purpose);
    if (a.purpose === 'acquisition') {
      if (!this.gpCareer()) return { ok: false, msg: 'Acquisition financing is for graduated career companies' };
      if (Number(a.amt) !== amt || amt % 5000 !== 0) return { ok: false, msg: 'Choose an acquisition loan in $5,000 increments' };
    }
    if (s.mode === 'tutorial' && !s.tut.done) return { ok: false, msg: 'Term loans open after the tutorial' };
    if (amt < 5000) return { ok: false, msg: 'Minimum term loan is $5,000' };
    if (amt > lim) { this.emit('refuse'); return { ok: false, msg: lim ? `The bank approves up to $${lim.toLocaleString()} at this monthly lease rent` : 'Monthly lease rent is too small to support a term loan' }; }
    const { rate, months } = this.loanTerms(a.purpose); const pmt = this.loanPmt(amt, rate, months);
    s.debt.push({ id: this.id(), orig: amt, bal: amt, rate, months, pmt, next: this.day + BILLING_CYCLE_DAYS, start: this.day, paid: 0 });
    this.money(amt, 'loan', `Term loan (${months} mo @ ${(rate * 100).toFixed(1)}%)`);
    this.milestone('first_loan'); this.emit('loan');
    return { ok: true, msg: `Borrowed $${amt.toLocaleString()} · $${Math.round(pmt).toLocaleString()}/mo for ${months} months` };
  }
  act_payoff(a) {
    const s = this.s, d = s.debt.find((x) => x.id === a.id); if (!d) return { ok: false };
    const amt = Math.round(d.bal * 100) / 100; if (!this.unlimited() && s.cash < amt) { this.emit('refuse'); return { ok: false, msg: 'Not enough cash to pay it off' }; }
    this.money(-amt, 'debt', 'Term loan payoff'); s.debt = s.debt.filter((x) => x !== d); this.emit('loan_paid');
    return { ok: true, msg: 'Loan paid off' };
  }
  debtService(day) {
    const s = this.s;
    for (const d of [...s.debt]) {
      if (day < d.next) continue; d.next += BILLING_CYCLE_DAYS;
      const { interest, principal } = termInstallment(d);
      this.money(-interest, 'interest', 'Term loan interest'); this.money(-principal, 'debt', 'Term loan principal');
      d.bal = cents(d.bal - principal); d.paid++;
      if (d.bal <= termBalanceFloor(d)) { s.debt = s.debt.filter((x) => x !== d); this.emit('loan_paid'); }
    }
  }

  // ============================================================ CONVERSATIONS (GDD §26)
  // Every answer maps to real state. Routine ones are answered by a Clerk/Manager per policy; unanswered ones expire to a default.
  pricingConvo(L) {
    const s = this.s, u = s.objects[L.unit], tn = s.tenants[L.tenant], N = L.rentNotice;
    if (!u || !tn || (!N && L.prevRent == null)) return;
    const old = N ? N.previousRent : L.prevRent, proposed = N ? N.rent : L.rent;
    this.convo({ key: 'rate' + L.id, who: tn.name, obj: u.id, sev: 'attention', ttl: 8 * 60, def: 2, auto: 0,
      text: N ? `I received notice that Unit ${u.num} will increase from ${this.fmtMoney(old)} to ${this.fmtMoney(proposed)} at a future bill. Why?`
        : `Why did my rate change? Unit ${u.num} went from ${this.fmtMoney(old)} to ${this.fmtMoney(proposed)}.`,
      actions: [{ label: 'Explain the market rate', action: { type: 'cv', op: 'rateExplain', lease: L.id } }, { label: `Hold ${this.fmtMoney(old)} for 6 months`, action: { type: 'cv', op: 'rateHold', lease: L.id } }, { label: 'Ignore', action: { type: 'cv', op: 'rateIgnore', lease: L.id } }] });
  }
  moveoutConvo(tn, L, u, price, why = null) {
    const offer = this.s.policies.retention && !tn.retainTried;
    const c = ({ key: 'mo' + tn.id, who: tn.name, obj: u.id, sev: 'attention', ttl: 10 * 60, def: 1, auto: offer && price ? 0 : 1, waitForOffice: !(offer && price) && (this.hour < OFFICE_HOURS[0] || this.hour >= OFFICE_HOURS[1]),
      text: price ? `The rent on Unit ${u.num} is more than I want to pay. I'm moving out. What do I need to do?` : LEAVING_TEXT[why] ? LEAVING_TEXT[why](u.num) : `I'm done with Unit ${u.num}. What do I need to do?`, // GP-08: says why
      actions: [{ label: `Offer 10% off (${this.fmtMoney(Math.round(L.rent * 0.9))}/mo) to stay`, action: { type: 'cv', op: 'retain', tenant: tn.id } }, { label: 'Explain move-out steps', action: { type: 'cv', op: 'moveoutOk', tenant: tn.id } }] });
    if (!this.standingRequest(c)) this.convo(c);
  }
  // GP-11 E: without a Clerk or Manager, the Owner's standing answers (Operate > Policies) answer a routine
  // move-out or sizing question at once instead of the request holding time until answered. Same actions, same records.
  standingRequest(c) {
    const s = this.s;
    if (s.staff.some((st) => st.role === 'clerk') || this.hasManager() || s.convos.some((x) => x.key === c.key)) return false;
    const i = standingAnswer(this, c); if (i == null) return false;
    const act = c.actions[i], seq0 = adminSeq(this), r = this.dispatch(act.action);
    if (r && r.ok === false && !r.resolved) return false; // could not be answered now: the Owner sees the request as before (a declined offer is resolved)
    this.noteConvoWork({ ...c, id: this.id() }, act, r, seq0);
    this.mgr(`Standing answer to ${c.who}: ${act.label}${r && r.msg ? ' - ' + r.msg : ''}`, { request: true, standing: true });
    return true;
  }
  act_cv(a) {
    const s=this.s;
    const l=s.leases[a.lease ?? s.tenants[a.tenant]?.lease], before=s.tenants[l?.tenant]?.sat;
    const result=this.resolveCustomerChoice(a);
    if(result.ok && l && s.tenantExperience===2) {
      const reason={rateExplain:'Rate explained',rateHold:'Rate protected',rateIgnore:'Rent concern ignored',
        biReport:'Break-in reported',biCover:'Deductible covered',srFix:'Repair prioritized',srIgnore:'Request ignored'}[a.op];
      if(reason) outcome(this,l,before,reason);
    }
    return result;
  }
  resolveCustomerChoice(a) {
    if (blocksReply(this,a)) return { ok:false, msg:'Finish the current call first.' };
    const s = this.s;
    switch (a.op) {
      case 'noted': { const D = (s.drama ||= { lastBreak: -99, wars: {} }); D.noted = (D.noted || 0) + 1; return { ok: true }; }
      case 'biCover': { const tn = s.tenants[a.tenant]; if (s.cash < 250 && !this.unlimited()) return { ok: false, msg: 'Not enough cash' }; this.money(-250, 'service', 'Break-in: covered tenant deductible'); if (tn) tn.sat = clamp(tn.sat + 0.32, 0, 1); return { ok: true, msg: `${tn ? tn.name.split(' ')[0] : 'The tenant'} is grateful and staying.` }; }
      case 'biReport': { const tn = s.tenants[a.tenant]; if (!tn) return { ok: true }; tn.sat = clamp(tn.sat - 0.05, 0, 1);
        if (this.rnd() < 0.35 && !tn.leaving) { const L = s.leases[tn.lease]; if (L) { tn.leaving = true; this.schedule({ kind: 'moveout', tenant: tn.id, unit: L.unit }, this.randomAccessTime(this.day + 3)); } this.postReview(tn, true); return { ok: true, msg: `${tn.name.split(' ')[0]} is moving out after the break-in.` }; }
        return { ok: true, msg: 'Report filed. The tenant is unhappy but staying for now.' }; }
      case 'pwMatch': { for (const k of Object.keys(s.market.ask)) s.market.ask[k] = Math.round(s.market.ask[k] * 0.94); return { ok: true, msg: 'New-tenant rents cut 6%. Existing tenants keep their rates.' }; }
      case 'pwHold': return { ok: true, msg: 'Holding prices. Expect fewer price shoppers; quality has to win them.' };
      case 'pwAd': return this.act_ad({ kind: 'local' });
      case 'rateExplain': { const L = s.leases[a.lease], tn = L && s.tenants[L.tenant]; if (tn) tn.sat = clamp(tn.sat - 0.02, 0, 1); return { ok: true, msg: L?.rentNotice ? 'Explained: the proposed rate follows the local market. The notice remains scheduled.' : 'Explained: rates follow the local market. The new rate stands.' }; }
      case 'rateIgnore': { const L = s.leases[a.lease], tn = L && s.tenants[L.tenant]; if (tn) tn.sat = clamp(tn.sat - 0.07, 0, 1); return { ok: true }; }
      case 'rateHold': {
        const L = s.leases[a.lease], tn = L && s.tenants[L.tenant]; if (!L || (!L.rentNotice && L.prevRent == null)) return { ok: false, msg: 'That lease has changed' };
        const N = L.rentNotice, was = N ? N.rent : L.rent;
        if (N) { delete L.rentNotice; if (s.pp) ppNote(this, 'canceled', { l: L.id, why: 'hold' }); } else { L.rent = L.prevRent; L.incT = null; }
        L.prevRent = null; L.holdUntil = s.t + 180 * MIN_PER_DAY; if (tn) tn.sat = clamp(tn.sat + 0.08, 0, 1);
        return { ok: true, msg: N ? `Increase notice canceled. Current rent of ${this.fmtMoney(L.rent)}/mo protected for 6 months.`
          : `Rate held at ${this.fmtMoney(L.rent)} (−${this.fmtMoney(was - L.rent)}/mo). They're grateful.` };
      }
      case 'retain': {
        const tn = s.tenants[a.tenant], L = tn && s.leases[tn.lease]; if (!tn || !L || !tn.leaving) return { ok: false, msg: 'Too late: they have already moved out' };
        return this.tryRetention(tn,L);
      }
      case 'moveoutOk': return { ok: true, msg: 'Move-out explained: empty the unit, sweep it, and return the lock.' };
      case 'sizeUp': case 'sizeKeep': {
        const ag = s.agents.find((x) => x.id === a.ag); if (!ag || ag.st !== 'office') return { ok: false, msg: 'The prospect has already left the counter' };
        ag.sizeQ = null; ag.keen = true;
        if (a.op === 'sizeUp') { ag.size = a.size; return { ok: true, msg: `Recommended a ${a.size}. They'll take a look.` }; }
        ag.cramped = true; return { ok: true, msg: 'Told them a 10x10 will do.' };
      }
      case 'srFix': case 'srList': case 'srIgnore': return answerServiceRequest(this, a); // GP-08
      case 'vendorFor': { const o = s.objects[a.obj]; if (!o) return { ok: false }; const t = this.ensureRepairTask(o); return this.act_callVendor({ task: t.id }); }
    }
    return { ok: false };
  }
  requestActionDisabled(a) {
    if (a?.action?.op !== 'retain') return false;
    const tn = this.s.tenants[a.action.tenant], L = tn && this.s.leases[tn.lease];
    return !tn || !L || !tn.leaving || !!tn.retainTried;
  }
  requestOfferStatus(c) {
    const a = c.actions?.find(a => a.action?.op === 'retain');
    if (!a) return '';
    const tn = this.s.tenants[a.action.tenant], L = tn && this.s.leases[tn.lease];
    return !tn || !L || !tn.leaving ? 'Retention unavailable: this move-out is no longer active.' : tn.retainTried ? 'Offer already sent. The tenant is still moving out; explain the move-out steps.' : '';
  }
  routineMoveout(c) {
    return String(c.key || '').startsWith('mo') && (c.actions?.[c.auto]?.action?.op === 'moveoutOk');
  }
  policyRetention(c) {
    return String(c.key || '').startsWith('mo') && c.actions?.[c.auto]?.action?.op === 'retain' &&
      this.s.policies.retention && !this.requestActionDisabled(c.actions[c.auto]);
  }
  // Shared by the simulation and UI: keep authorized retention work queued while
  // employed staff are temporarily unavailable. Other exception rules stay intact.
  requestHandler(c) {
    const s = this.s;
    if (c.auto == null || !c.actions?.[c.auto] || c.sev === 'critical' || c.ownerReview || s.policies.manualRequests) return null;
    if (this.hour < OFFICE_HOURS[0] || this.hour >= OFFICE_HOURS[1]) {
      // Routine move-out instructions can wait for employed staff's next office shift.
      if (this.policyRetention(c) || (this.routineMoveout(c) && c.waitForOffice)) return s.staff.some(st => st.role === 'clerk') ? 'Clerk' : this.hasManager() ? 'Manager' : null;
      return null;
    }
    if (s.agents.some((a) => a.kind === 'staff' && a.role === 'clerk' && a.st === 'office')) return 'Clerk';
    if (this.hasManager()) return 'Manager';
    return (this.policyRetention(c) || (this.routineMoveout(c) && c.waitForOffice)) && s.staff.some(st => st.role === 'clerk') ? 'Clerk' : null;
  }
  syncRequestHandling() {
    for (const c of this.s.convos) {
      const offer = c.actions?.findIndex(a => a.action?.op === 'retain');
      if (offer >= 0 && (!this.s.policies.retention || this.requestActionDisabled(c.actions[offer]))) {
        const steps = c.actions.findIndex(a => a.action?.op === 'moveoutOk');
        if (steps >= 0 && c.auto === offer) {
          c.auto = steps;
          c.waitForOffice = true;
        }
      }
      // Recover only old coverage handoffs for still-authorized retention.
      // Explicit owner takeover, manual mode, critical and failed responses remain held.
      if (c.ownerReview === 'coverage' && this.policyRetention(c) && c.sev !== 'critical' &&
          !this.s.policies.manualRequests && (this.hasManager() || this.s.staff.some(st => st.role === 'clerk'))) delete c.ownerReview;
      const handler = this.requestHandler(c);
      // Once handed back, the owner decides even if coverage subsequently returns.
      if (c.staffHandling && !handler && !c.ownerReview && !this.s.policies.manualRequests) c.ownerReview = 'coverage';
      c.staffHandling = this.requestHandler(c);
      c.staffWaiting = !!c.staffHandling && (this.hour < OFFICE_HOURS[0] || this.hour >= OFFICE_HOURS[1] ||
        ((this.policyRetention(c) || (this.routineMoveout(c) && c.waitForOffice)) && c.staffHandling === 'Clerk' && !this.s.agents.some(a => a.kind === 'staff' && a.role === 'clerk' && a.st === 'office')));
      if (c.staffHandling && !c.staffWaiting) c.waitForOffice = false;
    }
  }
  act_requestReview(a) {
    const c = this.s.convos.find((x) => x.id === a.id);
    if (!c) return { ok: false, msg: 'That request has already been handled' };
    c.ownerReview = 'owner'; c.staffHandling = null;
    return { ok: true, msg: 'This request is waiting for your decision' };
  }
  requestHistory() {
    return this.s.mgrLog.filter((l) => l.request || /^(Clerk|Manager) answered /.test(l.msg)).slice(0, 5);
  }
  // ------------------------------------------------ owner-review hold (Maple campaign Unit 2)
  // While a tutorial or lesson is teaching, owner reviews still arise from normal play but wait: they are not shown,
  // cannot expire or take a default, and are never dropped by the request cap. Generation and staff handling are unchanged.
  // Held time is excluded from a review's age, so its timer resumes where it stopped. Before a held review is shown,
  // it is rechecked; one that normal play already resolved is retired with no decision and no default applied.
  reviewsHeld() { const s = this.s; return !!(s.lesson || (s.tut && s.tut.on && !s.tut.done)); }
  reviewHeld(c) {
    if (!c || c.staffHandling || c.released) return false;
    if (beatOwnsRequest(this, c)) return false; // the active beat teaches this request: it is lesson content
    return c.heldSince != null || this.reviewsHeld();
  }
  convoAge(c) { const s = this.s; return s.t - c.t - (c.heldMin || 0) - (c.heldSince != null ? s.t - c.heldSince : 0); }
  heldReviews() { return this.s.convos.filter((c) => this.reviewHeld(c)); }
  syncReviewHold() {
    const s = this.s, held = this.reviewsHeld();
    if (!held && s.convos.some((c) => c.heldSince != null)) { this.releaseHeld(); return; }
    for (const c of s.convos) {
      const on = this.reviewHeld(c);
      if (on && c.heldSince == null) c.heldSince = s.t - c.t <= 5 ? c.t : s.t; // started holding at creation or at this check
      else if (!on && c.heldSince != null) this.unholdReview(c);
    }
  }
  unholdReview(c) { c.heldMin = (c.heldMin || 0) + this.s.t - c.heldSince; c.heldSince = null; c.wasHeld = true; }
  // Is the decision behind a held review still open? Only types with a safe check can be retired; others are shown.
  reviewActionable(c) {
    const s = this.s, k = String(c.key || ''), rest = (p) => k.slice(p.length);
    if (k.startsWith('light')) { const o = s.objects[rest('light')]; return !!o && o.cstate === 'operating' && !this.works(o); }
    if (k.startsWith('mo')) { const tn = s.tenants[rest('mo')]; return !!tn && !!tn.leaving && !!s.leases[tn.lease]; }
    if (k.startsWith('size')) { const id = rest('size'), ag = s.agents.find((x) => String(x.id) === id); return !!ag && ag.st === 'office' && !!ag.sizeQ; }
    if (k.startsWith('lien')) { const L = s.leases[rest('lien')]; return !!L && L.status === 'lien'; }
    if (k.startsWith('rate')) return !!s.leases[rest('rate')];
    return true;
  }
  // Release held reviews in their saved order. `chapter`: release now even though the campaign continues (chapter-break
  // Continue); released reviews then show through the normal flow and are not held again. Without it, releases what the
  // ended lesson/tutorial held. Stale ones are retired: removed with no player decision and no default action.
  releaseHeld({ chapter = false } = {}) {
    const s = this.s; let shown = 0, retired = 0;
    for (const c of [...s.convos]) {
      if (c.staffHandling) { if (c.heldSince != null) this.unholdReview(c); continue; } // staff answer it as normal
      if (!(c.heldSince != null || (chapter && this.reviewHeld(c)))) continue;
      if (c.heldSince != null) this.unholdReview(c); else c.wasHeld = true;
      if (!this.reviewActionable(c)) { s.convos = s.convos.filter((x) => x !== c); retired++; this.mgr(`No longer needed: ${c.who || 'Request'} - ${c.text}`, { request: true, retired: true }); continue; }
      if (chapter) c.released = true;
      shown++;
    }
    return { shown, retired };
  }
  act_reviewRelease() { return { ok: true, ...this.releaseHeld({ chapter: true }) }; }
  releasedPending() { return this.s.convos.filter((c) => c.released).length; }
  convoTick() { // every 5 game minutes; staff still use the existing 15-minute response delay
    const s = this.s; if (!s.convos.length) return;
    this.syncRequestHandling();
    this.syncReviewHold();
    for (const c of [...s.convos]) {
      if (onCall(this,c.id)) continue;
      const age = this.convoAge(c), handler = c.staffHandling;
      if (handler && !c.staffWaiting && age >= 15) {
        const act = c.actions[c.auto];
        const op = act.action?.op;
        const minutes = act.action?.type === 'collect' ? ADMIN_MINUTES[`collect:${op}`] || 0 :
          act.action?.type === 'cv' && CONVO_WORK_OPS.has(op) ? ADMIN_MINUTES.convo : 0;
        const preferred = handler.toLowerCase();
        const worker = availableDelegate(this, preferred, minutes) ||
          (preferred === 'clerk' ? availableDelegate(this, 'manager', minutes) : null);
        if (minutes && !worker) {
          pendingAdmin(this, `convo:${c.id}`, 'convo', c.id, c.who);
          continue;
        }
        s.convos = s.convos.filter((x) => x !== c);
        const seq0 = adminSeq(this);
        const r = act.action ? asActor(this, worker || handler, () => { const x = this.dispatch(act.action); this.noteConvoWork(c, act, x, seq0); return x; }) : { ok: true };
        if (r?.ok === false && !r.resolved) {
          closePendingAdmin(this, `convo:${c.id}`);
          c.ownerReview = 'failed'; c.staffHandling = null; s.convos.push(c);
          this.mgr(`${handler} could not complete ${c.who}: ${r.msg || act.label}. Owner review needed.`, { request: true });
        } else this.mgr(`${worker ? ROLES[worker.role].name : handler} answered ${c.who}: ${act.label}${r?.msg ? ' - ' + r.msg : ''}`, { request: true });
        continue;
      }
      // Automatic requests handed to the owner cannot expire while coverage is missing,
      // manual review is selected, or a staff response is still pending.
      if (c.auto != null || c.ownerReview || s.policies.manualRequests) continue;
      if (this.reviewHeld(c)) continue; // a held owner review never expires or takes its default while a lesson holds it
      if (c.ttl && age >= c.ttl) {
        s.convos = s.convos.filter((x) => x !== c);
        const act = c.def != null && c.actions[c.def]; if (act && act.action) this.dispatch(act.action);
        adminRecord(this, `convo:${c.id}`, 'convo', 0, { subject: c.key || null, expired: true }); // automatic default, 0 minutes (R-3)
        this.emit('convo_expired', { who: c.who });
      }
    }
  }
  endLease(L, why) {
    const s = this.s, u = s.objects[L.unit];
    const tn = s.tenants[L.tenant], account = tn && s.customerAccounts?.[tn.accountId];
    if (account) {
      customerHistory(account, this.day, 'lease_closed', `Unit ${u?.num ?? u?.name ?? L.unit} closed (${why || 'move-out'})`, L.id, why !== 'auction' && Number.isInteger(L.start) ? { start: L.start } : null); // MG-HUB-2T: the lease's own start day, kept on move-out closes only (where the MG-01 job and reward exist) so the reward can establish tenancy, also for tenants already renting at game start
      account.leaseIds = account.leaseIds.filter(id => id !== L.id);
    }
    asActor(this, 'auto', () => adminRecord(this, `close:${L.id}`, 'close', 0, { subject: L.id })); // OCS-07A R-5: move-outs are not counter-served
    delete s.leases[L.id]; if (tn) { delete s.tenants[tn.id]; this.dropConvo('mo' + tn.id); } this.dropConvo('lien' + L.id); this.dropConvo('rate' + L.id);
    u.lease = null; u.commercial = 'unready'; u.vacatedAt = s.t; u.overlock = false;
    { const fc = this.unitFront(u)[0]; if (fc) s.dirt[u.f || 0][this.idx(fc.x, fc.y)] += 0.25; }
    const mr = this.addTask({ type: 'makeready', need: 'makeready', obj: u.id, label: why === 'auction' ? `Clean out ${u.name}` : `Prepare ${u.name}`, work: turnoverWork(s, WORK.makeready * (why === 'auction' ? 2 : 1)) });
    if (why !== 'auction') noteMoveOutJob(this, mr);
    s.today.moveouts++;
    if (s.pp) ppNote(this, 'moveout', { l: L.id, why: why || 'moveout' });
    lgMovedOut(this);
    this.emit('moveout', { unit: u.id });
  }

  // ============================================================ LEASING
  leasePool(v) {
    const s=this.s;
    const all = this.objs('unit').filter((u) => u.cstate === 'operating' && !u.blocked && u.size === v.size);
    const ready = all.filter((u) => u.commercial === 'ready');
    let cands = ready.filter((u) => (v.climate ? u.env === 'climate' : u.env === 'std'));
    let settling = false;
    if (!cands.length && v.climate) { cands = ready.filter((u) => u.env === 'std'); settling = true; }
    if (!cands.length && !v.climate) { cands = ready.filter((u) => u.env === 'climate'); }
    return {all,cands,settling};
  }
  // Compare straight-line separation on the same floor, never a promised walk time.
  returnOptions(){
    const s=this.s,p=s.cr01?.pending,a=s.customerAccounts?.[p?.accountId];
    if(!a)return [];
    const current=a.leaseIds.map(id=>s.objects[s.leases[id]?.unit]).filter(Boolean);
    if(!current.length)return [];
    const {cands,settling}=this.leasePool(p.prospect);
    const rep=this.reputation(),cp=this.compPrice();
    return cands.filter(u=>!u.lease).map(u=>{
      const chance=this.leaseChance(u,p.prospect,settling,rep,cp);
      let near=null,distance=Infinity;
      for(const old of current){
        if((old.f||0)!==(u.f||0))continue;
        const d=Math.hypot(old.x+old.w/2-u.x-u.w/2,old.y+old.h/2-u.y-u.h/2);
        if(d<distance){distance=d;near=old.num;}
      }
      const rent=this.askFor(u);
      const quote=JSON.stringify([p.id,u.id,u.num,u.env,u.f||0,rent,chance,near,distance]);
      return {u,rent,chance,near,distance,quote};
    });
  }
  decideLease(v, ag, selected=null) {
    const s = this.s, M = MARKETS[s.market.id];
    s.today.prospects++; // every genuine prospect counted exactly once
    if (v.consult) return this.decideConsultLease(v, ag); // MG-HUB-5R3: the unit the Owner toured and quoted
    const {all,cands,settling}=this.leasePool(v);
    const lose = (reason) => this.leaseLost(v, ag, reason);
    if (!cands.length) return lose(all.length ? (v.climate ? 'noClimate' : 'noReady') : v.climate && this.objs('unit').some((u) => u.size === v.size) ? 'noClimate' : 'noSize');
    const rep = this.reputation(); const cp = this.compPrice();
    let best = null, bestP = -1;
    for (const u of cands) {
      if(selected && u!==selected)continue;
      const p = this.leaseChance(u, v, settling, rep, cp);
      if (p > bestP) { bestP = p; best = u; }
    }
    if (this.rnd() < bestP) return this.signLease(best, v);
    return lose(this.leaseLossReason(best, rep, cp));
  }
  // The one authoritative conversion score (MG-HUB-5R3): the counter decision and the Owner's consultation both use it.
  leaseChance(u, v, settling = false, rep = this.reputation(), cp = this.compPrice()) {
    const s = this.s;
    const ratio = this.askFor(u) / this.marketRent(u) / clamp(0.72 + 0.34 * rep, 0.85, 1.02) / lgTolerance(this); // a poorly kept facility has to charge less to sign
    let pPrice = ratio <= 0.9 ? 0.95 : 0.95 * Math.exp(-4.2 * (ratio - 0.9));
    if (v.keen) pPrice = ratio > 1.25 ? pPrice : 0.97;
    // A nearby dry unloading option offsets up to four cells of the normal
    // walking penalty in wet weather. Never exceed full convenience.
    const cover=s.weather==='rain'&&u.access==='interior'&&this.D.courtUnits?.has(u.id);
    const conv = v.keen ? 1 : (cover?Math.min(1,u.conv+.044):u.conv) * (u.f > 0 ? this.elevatorFactor(u) : 1);
    let p = pPrice * clamp(conv, 0.4, 1) * (v.keen ? 1 : 0.72 + 0.35 * rep) * (settling ? 0.35 : 1) * clamp(0.42 + 1.0 * s.exp.access, 0.42, 1); // shoppers who see a broken gate walk away
    if (cp != null && !v.keen && ratio > cp + 0.04) p *= clamp(1 - (ratio - cp) * 2.2, 0.35, 1);
    if (u?.renovated) p = Math.min(0.97, p + 0.03);
    return p;
  }
  leaseLossReason(best, rep = this.reputation(), cp = this.compPrice()) {
    const ratio = this.askFor(best) / this.marketRent(best);
    return cp != null && ratio > cp + 0.04 && this.rnd() < 0.6 ? 'competitor' : ratio > 1.08 ? 'price' : best.conv < 0.82 ? 'convenience' : rep < 0.68 ? 'reputation' : 'shopping';
  }
  leaseLost(v, ag, reason) {
    const s = this.s;
    s.lost[reason] = (s.lost[reason] || 0) + 1; s.today.lost++; s.mkt.lostLog.push({ d: this.day, r: reason, sz: v.size, climate: !!v.climate }); s.mkt.lostLog = s.mkt.lostLog.filter((x) => x.d > this.day - 30); this.emit('lost', { reason, size: v.size }); if (ag) this.thought(ag, { noSize: `No ${v.size} available.`, noClimate: 'I need climate control.', price: 'Too expensive for me.', convenience: 'Not convenient enough.', shopping: 'I\'ll keep shopping.', competitor: 'The place down the road is cheaper.', reputation: 'The reviews put me off.', noReady: this.availabilityReport(v.size).text }[reason] || 'I\'ll keep shopping.', 'bad', {requestedSize:v.size,requestedClimate:!!v.climate,...(reason === 'noReady' ? {complaint:'noReady',availability:this.availabilityReport(v.size).availability} : v.climate && ['noClimate','noSize'].includes(reason) ? (()=>{const climateAvailability=climateInventory(this,v.size);return {climateAvailability,availability:climateCauseKey(climateAvailability)};})() : {})}); return null;
  }
  // MG-HUB-5R3: one decision on the toured, quoted unit (rechecked by the consultation just before), with the shared score
  // and the bounded consultation benefit. A no is final for this visit: there is no second conversion attempt.
  decideConsultLease(v, ag) {
    const C = v.consult, u = this.s.objects[C.unit];
    const rep = this.reputation(), cp = this.compPrice();
    const p = Math.min(0.97, this.leaseChance(u, v, !!C.settling, rep, cp) + (C.benefit || 0));
    if (this.rnd() < p) return this.signLease(u, v);
    return this.leaseLost(v, ag, this.leaseLossReason(u, rep, cp));
  }
  // The one counter-service settlement for a prospect: the normal 25-minute service and the Owner's MG-HUB-5R3
  // consultation (which settles early: its remaining Owner minutes are recorded as the per-minute service would).
  settleCounterLease(ag, consult = null) {
    const s = this.s;
    if (consult && ag.serveT > 0) {
      const rest = ag.serveT;
      if (s.today.ownerLocal && s.staff.some(st => st.id === ag.serveBy && st.role === 'owner')) { this.recordLocalOwnerWork(rest, rest); recordWorkCategory(this, 'owner', 'counter', rest); }
      ag.serveT = 0;
    }
    const qi = s.officeQ.indexOf(ag.id), by = ag.serveBy;
    s.officeQ = s.officeQ.filter((x) => x !== ag.id); ag.serveBy = null;
    ag.hidden = false;
    s.convos = s.convos.filter((c) => c.key !== 'size' + ag.id);
    const L = this.decideLease({ size: ag.size, climate: ag.climate, keen: ag.keen, ad: ag.ad || null, ...(consult ? { consult } : {}) }, ag);
    if (L && !s.shop) sellAtCounter(this, L); // D4: the shop replaces the basket once set up
    if (L) { const signedUnit = s.objects[L.unit]; this.thought(ag, signedUnit?.renovated ? `Signed for the refurbished ${signedUnit.size || ag.size} — looks fresh and clean.` : `Signed for a ${signedUnit?.size || ag.size}. Moving in soon.`, 'good'); if (ag.cramped || ag.sizeQ) { const tn = s.tenants[L.tenant]; if (tn) { tn.sat = 0.64; tn.cramped = true; } } }
    // A2: a signer's supplies checkout is added once to the rental service, after the lease is signed.
    const plan = L && s.shop ? planSigner(this, L, ag) : null, st = plan && s.staff.find((x) => x.id === by);
    if (plan && (!st || this.consumeOfficeWork(st, plan.minutes, true))) {
      ag.rco = plan; ag.serveT = plan.minutes; ag.serveBy = by; ag.hidden = true;
      if (this.companyOwner) ag.serveWorkDay = this.day;
      s.officeQ.splice(Math.max(0, qi), 0, ag.id);
    } else {
      if (plan) this.thought(ag, 'No time left to ring up my supplies.', 'bad');
      this.goToVehicle(ag);
    }
    return L;
  }
  elevatorFactor(u) {
    const shell = this.D.shellAt[this.idx(u.x, u.y)];
    const inBuilding = e => this.D.shellAt[this.idx(e.x, e.y)] === shell;
    const lifts = this.objs('elevator');
    const factor = e => clamp(1 - (e.avgWait || 0) / 90, 0.7, 1);
    // Upper-floor shoppers assess working service to their floor, as routing does,
    // rather than inheriting the condition and waits of the first installed cab.
    if (u.f >= 2) {
      const serving = lifts.filter(e => inBuilding(e) && served(this, e).includes(u.f));
      const working = serving.filter(e => this.works(e) && !e.extensionDrain && !(e.serviceTestUntil > this.s.t));
      return working.length ? Math.max(...working.map(factor)) : serving.length ? 0.55 : 0.5;
    }
    const e = lifts.find(inBuilding);
    return e ? e.cond < 0.2 ? 0.55 : factor(e) : 0.5;
  }
  signLease(u, v) {
    const s = this.s;
    const tn = { id: this.id(), name: `${this.pick(NAMES_FIRST)} ${this.pick(NAMES_LAST)}`, sat: 0.8, lease: null, since: s.t };
    const L = { id: this.id(), unit: u.id, tenant: tn.id, rent: this.askFor(u), start: this.day, nextBill: this.day + BILLING_CYCLE_DAYS, status: 'current', balance: 0, fees: 0 };
    const returning = v?.accountId && s.customerAccounts[v.accountId];
    const accountId = returning ? returning.id : `customer-${tn.id}`;
    tn.accountId = accountId;
    if (returning) tn.name = returning.name;
    const account = returning || (s.customerAccounts[accountId] = { id: accountId, name: tn.name, since: s.t, leaseIds: [], events: [] });
    account.leaseIds.push(L.id);
    customerHistory(account, this.day, 'lease_opened', `Unit ${u.num ?? u.name} leased at $${L.rent}/month`, L.id);
    tn.lease = L.id; s.tenants[tn.id] = tn; s.leases[L.id] = L;
    u.lease = L.id; u.commercial = 'reserved';
    this.money(L.rent, 'rent', `First month - ${u.name}`); noteUnitRent(this, u, L.rent);
    const ad = v && v.ad && this.findAd(v.ad); if (ad) { ad.leases = (ad.leases || 0) + 1; ad.revenue = (ad.revenue || 0) + L.rent; }
    s.today.leases++;
    if (u.vacatedAt != null) this.milestone('first_lease_after_turnover');
    this.emit('lease', { unit: u.id, x: u.x, y: u.y, f: u.f || 0, rent: L.rent });
    projectLease(this, u.id, L.rent);
    recordRescueLease(this,u,L);
    yardLease(this,u,L);
    let t = s.t + 60 + Math.floor(this.rnd() * 180);
    const m = t % MIN_PER_DAY; if (m > (ACCESS_HOURS[1] - 1.5) * 60) t += MIN_PER_DAY - m + ACCESS_HOURS[0] * 60 + 60;
    this.schedule({ kind: 'movein', tenant: tn.id, unit: u.id, ...(s.shop && v?.kind === 'online' ? { online: true } : {}) }, t);
    return L;
  }

  // CR-01 uses one already scheduled online shopper, not additional demand.
  // A bounded owner decision uses the same suitability, rent and conversion path.
  offerReturningCustomer(v) {
    const s = this.s;
    if (s.convos.length >= 8 || s.cr01?.pending) return false;
    const account = returningAccount(s, v);
    if (!account) return false;
    const offered = { size: v.size, climate: !!v.climate, ad: v.ad || null, kind: v.kind };
    const requestId = `return-${s.t}-${account.id}`;
    s.cr01.pending = { id: requestId, accountId: account.id, prospect: offered };
    s.cr01.lastOfferDay = this.day;
    customerHistory(account, this.day, 'request', `Asked about an additional ${v.size} ${v.climate ? 'climate' : 'standard'} unit`);
    this.cr01Card(account, s.cr01.pending);
    return true;
  }
  cr01Card(account, pending) {
    const p = pending.prospect, requestId = pending.id;
    this.convo({ key: 'cr01', who: account.name, sev: 'attention', ttl: 3 * MIN_PER_DAY,
      text: `I already rent here. Do you have another ${p.size} ${p.climate ? 'climate-controlled' : 'standard'} unit?`,
      actions: [
        { label: 'Offer a suitable unit', action: { type: 'cr01Reply', requestId, decision: 'check' } },
        { label: 'Wait / not now', action: { type: 'cr01Reply', requestId, decision: 'wait' } },
      ], def: 1 });
  }
  // A request reopened at load (see ensureCustomerAccounts) gets its card on the next running game minute, never at load.
  cr01RestoreCard() {
    const s = this.s, pending = s.cr01?.pending;
    if (!pending || s.convos.some((c) => c.key === 'cr01')) return;
    const account = s.customerAccounts?.[pending.accountId];
    if (!account || !account.leaseIds?.some((id) => s.leases[id])) { s.cr01.pending = null; customerHistory(account, this.day, 'request_closed', 'Reopened additional-unit request closed: no active rental'); return; }
    this.cr01Card(account, pending);
  }
  act_cr01Reply(a) {
    const s = this.s, pending = s.cr01?.pending;
    if (!pending || pending.id !== a.requestId || !['check', 'wait'].includes(a.decision)) return { ok: false, msg: 'That request is no longer active' };
    const account = s.customerAccounts[pending.accountId];
    const pick=a.quote==null?null:this.returnOptions().find(x=>x.quote===a.quote);
    if(a.quote!=null&&(!pick||a.decision!=='check'))return {ok:false,msg:'That offer changed. Review the available units again.'};
    s.cr01.pending = null;
    if (!account || !account.leaseIds?.some(id => s.leases[id])) return { ok: false, msg: 'Customer account is no longer active' };
    if (a.decision === 'wait') {
      s.today.prospects++; s.today.lost++;
      s.lost.ownerDeferred = (s.lost.ownerDeferred || 0) + 1;
      s.mkt.lostLog.push({ d: this.day, r: 'ownerDeferred', sz: pending.prospect.size, climate: !!pending.prospect.climate });
      s.mkt.lostLog = s.mkt.lostLog.filter(x => x.d > this.day - 30);
      customerHistory(account, this.day, 'deferred', 'Player chose not to pursue the additional unit');
      return { ok: true, msg: `${account.name}'s additional-unit request was deferred. No lease signed.` };
    }
    const lease = this.decideLease({ ...pending.prospect, accountId: account.id }, null, pick?.u);
    if (!lease) customerHistory(account, this.day, 'unfilled', pick?`Declined unit ${pick.u.num} at $${pick.rent}/month. Existing rentals unchanged.`:`Additional ${pending.prospect.size} request did not convert under normal leasing conditions`);
    return { ok: true, msg: lease ? `${account.name} leased unit ${s.objects[lease.unit].num} at $${lease.rent}/month under its own agreement.` : `${account.name} did not rent another unit. Existing leases are unchanged.` };
  }

  // ============================================================ VISITS / AGENTS
  recordServiceLoss(size, climate, reason = 'service') {
    const s = this.s;
    s.lost[reason] = (s.lost[reason] || 0) + 1;
    s.today.lost++;
    s.mkt.lostLog.push({ d: this.day, r: reason, sz: size, climate: !!climate });
    s.mkt.lostLog = s.mkt.lostLog.filter(x => x.d > this.day - 30);
    this.emit('lost', reason === 'service' ? { reason } : { reason, size });
  }
  startVisit(v) {
    const s = this.s;
    if ((v.kind === 'access' || v.kind === 'bigaccess') && v.accessDeadline <= s.t) {
      s.offscreen = (s.offscreen || 0) + 1;
      return;
    }
    if (v.kind === 'online') {
      if (this.offerReturningCustomer(v)) return;
      this.decideLease(v, null); return;
    }
    if (v.kind === 'prospect' && v.visitDeadline <= s.t) {
      s.today.prospects++;
      this.recordServiceLoss(v.size, v.climate, 'approach');
      return;
    }
    const mod = this.mod, shopTrip = isRetailKind(v.kind);
    if (shopTrip && shopTripStart(this, v) !== 'go') return; // A2: public offices, office hours and open shop only
    if (mod < ACCESS_HOURS[0] * 60 || mod > ACCESS_HOURS[1] * 60 - 30) { this.schedule(v, this.randomAccessTime(this.day + 1)); return; }
    const K=this.frontage(), publicOffice=!K && officeBound(v.kind) && this.publicOffice(), publicVisit=(!!K || !!publicOffice) && officeBound(v.kind);
    if (!publicVisit && !this.routeGateIds().length) { this.schedule(v, s.t + 240); return; }
    if (v.unit && !s.objects[v.unit]) return;
    if (s.agents.filter((a) => a.kind === 'cust').length > 60) {
      // Crowd cap. Routine access visits now happen off-screen instead of queueing: at 500+ tenants the queue used to grow
      // without limit (30k+ visits, 2 MB saves, seconds per game-day). Move-ins, move-outs and shoppers still wait their turn.
      if (v.kind === 'access' || v.kind === 'bigaccess') { s.offscreen = (s.offscreen || 0) + 1; return; }
      this.schedule(v, s.t + 30); return;
    }
    const u = v.unit && s.objects[v.unit];
    const R = shopTrip ? () => retailRand(this) : () => this.rnd(), pickR = (a) => a[Math.floor(R() * a.length)]; // shop trips use the shop's stream
    const vtype = v.kind === 'movein' || v.kind === 'moveout' ? pickR(['van', 'box', 'box', 'pickup', 'suv']) : pickR(['sedan', 'sedan', 'suv', 'suv', 'pickup', 'van']);
    const fromEast = R() < 0.5; const p = s.parcel;
    const sx = fromEast ? s.W - 1 : 0, sy = fromEast ? p.y1 + 2 : p.y1 + 3;
    const gateId = publicVisit ? null : this.selectGateForTrip(this.idx(sx, sy), v);
    let publicDest, publicTaken;
    if (publicOffice) {
      if (s.secure && s.agents.some(a => a.publicVisit && (a.st === 'drive' || a.st === 'leave' && this.vehAt(a.veh)?.y < p.y1 + 2))) {
        this.schedule(v,s.t+5); return;
      }
      // SL-1 C1: park on the free public bay nearest the door by walking distance.
      const taken=new Set(s.vehicles.filter(car=>car.dest!=null).map(car=>car.dest));
      if (s.secure) {
        publicTaken = new Set(s.vehicles.filter(car => car.dest != null && !s.secure[car.dest]).map(car => car.dest));
        publicDest = this.publicBayForTrip(publicOffice,this.idx(sx,sy),publicTaken);
      } else publicDest = publicOfficeBays(this,publicOffice).bays.find(i => !taken.has(i));
      if (publicDest==null) { if (shopTrip) parkingFull(this, v); else this.schedule(v,s.t+5); return; }
    } else if (publicVisit) {
      const taken=new Set(s.vehicles.filter(car=>car.dest!=null).map(car=>K.bay(car.dest%s.W, Math.floor(car.dest/s.W))));
      publicDest=(accessState(this,null,false).bays || []).find(i=>!taken.has(K.bay(i%s.W,Math.floor(i/s.W))));
      if (publicDest==null) { if (shopTrip) parkingFull(this, v); else this.schedule(v,s.t+5); return; }
    }
    let queueSlot = null;
    if (s.secure && !publicVisit && gateId != null) {
      const gate = this.obj(gateId);
      if (gate.lanes === 'two-way' && s.agents.some(a => a.exitGate === gateId && a.st === 'leave')) {
        this.schedule(v,s.t+5); return;
      }
      const head = s.agents.find(a => this.approachingGate(a,gateId));
      const busy = !!head;
      const waiting = s.agents.some(a => a.gateId === gateId && a.st === 'gatehold');
      // Stage only after the lead car has been admitted and has a destination.
      // This keeps the approach clear if a failed keypad visit backs out.
      if (head?.st === 'drive') queueSlot = this.gateQueueSlot(gateId);
      if (waiting || busy && queueSlot == null) { this.schedule(v,s.t+5); return; }
    }
    if (recessed(s,s.objects[gateId]) && s.agents.some(a=>a.gateId===gateId && (['arrive','gateq','gateroute'].includes(a.st) || this.vehAt(a.veh)?.reversing))) {
      this.schedule(v,s.t+5); return;
    }
    if (shopTrip && !publicVisit) { return; } // unreachable: shopTripStart requires a public office
    if (!publicVisit && gateId == null) { this.schedule(v, s.t + 240); return; }
    const veh = { id: this.id(), type: vtype, x: sx + 0.5, y: sy + 0.5, hx: fromEast ? -1 : 1, hy: 0, path: null, pi: 0, color: pickR(['#c8ccd0', '#2e3a4a', '#8a2f2f', '#f2f2ee', '#3d5a3f', '#6b7a8f', '#a8834e', '#1e1f22']), parked: null };
    const needCart = u && u.access === 'interior' ? (v.kind === 'movein' || v.kind === 'moveout' ? true : v.kind === 'bigaccess' ? this.rnd() < 0.8 : this.rnd() < 0.25) : false;
    const ag = { id: this.id(), kind: 'cust', vt: v.kind, tenant: v.tenant, unit: v.unit, size: v.size, climate: v.climate, keen: v.keen, ad: v.ad || null, veh: veh.id, gateId, st: 'arrive', hidden: true, f: 0, x: veh.x, y: veh.y, path: null, pi: 0, wait: 0, needCart, cart: null, carry: false,
      exp: { gate: 0, cart: 0, elev: 0, office: 0, walk: 0, dirt: 0, dirtN: 0, dark: false, noCart: false, door: 0 }, t0: s.t, look: Math.floor(R() * 1e6) };
    if(s.tenantExperience===2)dress(s,ag);
    if (shopTrip) Object.assign(ag, { retail: true, ev: v.ev || null, need: v.need || {}, stops: v.stops, stop: 0, forUnit: v.forUnit ?? null, recorded: true }); // A2: no rating or satisfaction effect (D16)
    s.vehicles.push(veh); s.agents.push(ag);
    if(publicVisit){ ag.publicVisit=true; ag.st='drive'; veh.dest=publicDest; veh.moving=true; }
    const goal = publicVisit ? publicDest : this.gateApproach(s.objects[gateId]);
    const path = this.bfs([this.idx(sx, sy)], n=>n===goal, n=>{
      const next = this.vehNbr(n,publicVisit ? publicDrive : sMode(this,'in',gateId));
      return publicTaken ? next.filter(j => !publicTaken.has(j)) : next;
    });
    if (!path && (s.secure || K || publicOffice)) {
      s.vehicles.pop(); s.agents.pop(); this.schedule(v,s.t+5); return;
    }
    if (s.secure) {
      if (this.opposedAtGate(path.concat(this.plannedInboundRoute(ag,veh)),veh)) {
        s.vehicles.pop(); s.agents.pop(); this.schedule(v,s.t+5); return;
      }
      veh.approachPath = path;
    }
    if (queueSlot != null) {
      const slotIndex = path.indexOf(queueSlot);
      if (slotIndex < 1) {
        s.vehicles.pop(); s.agents.pop(); this.schedule(v,s.t+5); return;
      }
      ag.st = 'gatehold'; ag.queueSlot = queueSlot;
      this.setVehPath(veh,path.slice(0,slotIndex+1));
    } else this.setVehPath(veh, path);
    this.emit('arrive', { ag: ag.id });
  }
  plannedInboundRoute(ag, veh) {
    if (ag.publicVisit || !['arrive','gatehold','gateq','gateroute'].includes(ag.st)) return [];
    const gate = this.obj(ag.gateId);
    const start = gate && this.gateApproach(gate);
    if (start == null || gate.obstructed) return [];
    // A route preview must not record loading walks or emit customer feedback.
    const dest = this.chooseDest({...ag, exp:{...ag.exp}},veh, true);
    return dest == null ? [] : this.bfs([start], n => n === dest,
      n => this.vehNbr(n,{dir:'in',gate:ag.gateId})) || [];
  }
  opposedAtGate(path, veh, live = null) {
    return opposingGateRoute(this,path,veh,other => {
      const ag = this.s.agents.find(agent => agent.veh === other.id);
      if (!ag || !['arrive','gateq','gateroute'].includes(ag.st)) return [];
      const inbound = this.plannedInboundRoute(ag,other);
      if (inbound.length || !this.approachingGate(ag,ag.gateId)) return inbound;
      // A driver whose destination is unavailable may back out after keypad
      // service. Keep the shared public approach clear until that is decided.
      return other.approachPath?.slice().reverse() || [];
    }, live);
  }
  approachingGate(a, gateId) {
    if (a.gateId !== gateId) return false;
    if (['arrive','gateq','gateroute'].includes(a.st)) return true;
    const v = this.vehAt(a.veh);
    return a.st === 'drive' && !!v && !this.s.secure[this.idx(Math.floor(v.x),Math.floor(v.y))];
  }
  gateQueueSlot(id) {
    const lane = this.D.security.lanes.find(l => l.gate.id === id && l.direction === 'in');
    if (!lane) return null;
    const { ox,oy } = lane.middle, [dx,dy] = lane.gate.out;
    const x=ox+dx*3, y=oy+dy*3;
    if (!this.inParcel(x,y)) return null;
    const slot=this.idx(x,y);
    if (this.s.secure[slot] || !this.D.publicDrive.has(slot)) return null;
    for (let k=1;k<=3;k++) {
      const from=this.idx(ox+dx*k,oy+dy*k), to=this.idx(ox+dx*(k-1),oy+dy*(k-1));
      if (!driveStep(this,from,to,{dir:'in',gate:id})) return null;
    }
    return slot;
  }
  setVehPath(veh, path) { veh.path = path; veh.pi = 0; }
  vehAt(id) { return this.s.vehicles.find((v) => v.id === id); }
  moveVeh(veh, speed) { // returns true when path finished
    if (!veh.path || veh.pi >= veh.path.length) return true;
    let rem = speed;
    const K = this.frontage(), Gt = K?.desc.gate, L = Gt?.lanes;
    while (rem > 0 && veh.pi < veh.path.length) {
      if(K && !veh.reversing && veh.routeVersion!==this.s.structV) {
        const ag=this.s.agents.find(a=>a.veh===veh.id);
        const target=veh.path.at(-1), start=this.idx(Math.floor(veh.x),Math.floor(veh.y));
        const path=this.bfs([start],n=>n===target,n=>this.vehNbr(n,ag?.publicVisit?publicDrive:ag?.gateId));
        if(!path) return false;
        this.setVehPath(veh,path); veh.routeVersion=this.s.structV;
      }
      const n = veh.path[veh.pi]; const tx = (n % this.s.W) + 0.5, ty = ((n / this.s.W) | 0) + 0.5;
      const dx = tx - veh.x, dy = ty - veh.y, d = Math.hypot(dx, dy);
      // Floating-point residue at a waypoint must not reserve a lane or
      // rotate the hull. Continue with the actual next movement.
      if (this.s.secure && d < 1e-8) { veh.x = tx; veh.y = ty; veh.pi++; continue; }
      if (this.s.secure && !vehicleStepAllowed(this, veh, tx, ty, n, rem)) {
        const s = this.s;
        if (veh.stall == null) markStall(veh, s.t); // OPS-01: since when this vehicle has been unable to move
        else if (veh.laneLocks && s.t - veh.stall >= STALL_MIN) releaseStalledLaneLocks(this, veh);
        if (veh.lastRepath !== s.t && s.vehicles.some(v => v !== veh && v.parked === n)) {
          const ag = s.agents.find(a => a.veh === veh.id);
          const start = this.idx(Math.floor(veh.x), Math.floor(veh.y)), dest = veh.path.at(-1);
          const occupied = new Set(s.vehicles.filter(v => v !== veh && v.parked != null).map(v => v.parked));
          const mode = ag?.publicVisit || veh.reversing ? {dir:'public',visitor:!!ag?.publicVisit} : ag?.st === 'leave' ? {dir:'out',gate:ag.exitGate} : {dir:'in',gate:ag?.gateId};
          const path = this.bfs([start], j => j === dest, j => this.vehNbr(j,mode).filter(k => !occupied.has(k)));
          if (path) this.setVehPath(veh,path);
          veh.lastRepath = s.t;
        }
        return false;
      }
      if (K && !veh.reversing) {
        const x=Math.floor(veh.x), y=Math.floor(veh.y), nx=Math.floor(tx), ny=Math.floor(ty);
        const gate=this.objs('gate').find(g=>recessed(this.s,g));
        if (L && x>=L.x0 && x<=L.x1 && nx===x && Math.min(ny,y)===Gt.approachY-1 && Math.max(ny,y)===Gt.approachY && (!gate || gate.open<1)) return false;
        const inJunction=K.inJunction, easing=recovering(this,veh);
        // TR-01: waits for other vehicles count toward the stall; after RECOVER_MIN the vehicle eases through.
        const held=()=>{ if (veh.stall == null) markStall(veh, this.s.t); return false; };
        if(!easing && !inJunction(x,y) && inJunction(nx,ny) &&
           this.s.vehicles.some(v=>v!==veh && v.parked==null && inJunction(Math.floor(v.x),Math.floor(v.y)))) return held();
        // Loading bays are outside the moving crossing reservation, but a
        // parked vehicle still occupies its own cell.
        if (!easing && (nx!==x || ny!==y) && this.s.vehicles.some(v=>v!==veh && v.parked===n)) {
          const ag=this.s.agents.find(a=>a.veh===veh.id);
          const target=veh.path.at(-1), occupied=new Set(this.s.vehicles.filter(v=>v!==veh && v.parked!=null).map(v=>v.parked));
          const path=this.bfs([this.idx(x,y)],i=>i===target,i=>this.vehNbr(i,ag?.publicVisit?publicDrive:ag?.gateId).filter(j=>!occupied.has(j)));
          if (path) this.setVehPath(veh,path);
          return held();
        }
        if (!easing && L && ny===L.y0 && y===Gt.yardRow && K.outbound(nx) &&
            this.s.vehicles.some(v=>v!==veh && v.x>=Gt.outbound.x0 && v.x<Gt.outbound.x1+1 && v.y>=L.y0 && v.y<L.y1+1)) return held();
        if (easing) startRecovery(this,veh);
        if ((nx!==x || ny!==y) && K.onCrosswalk(nx,ny) &&
            this.s.agents.some(a=>!a.hidden && a.f===0 && Math.floor(a.x)===nx && Math.floor(a.y)===ny)) return false;
      }
      if (d <= rem) { veh.x = tx; veh.y = ty; rem -= d; veh.pi++; if (d > 0.01) { veh.hx = dx / d; veh.hy = dy / d; } }
      else { veh.x += dx / d * rem; veh.y += dy / d * rem; veh.hx = dx / d; veh.hy = dy / d; rem = 0; }
      if (this.s.secure) releaseClearedLaneLocks(this,veh);
      if (veh.stall != null) delete veh.stall;
      settleRecovery(this,veh);
    }
    return veh.pi >= veh.path.length;
  }
  // pedestrian movement along node path; handles door waits + elevator hand-off
  moveAgent(ag, speed) {
    if (!ag.path || ag.pi >= ag.path.length) return 'done';
    if((this.s.secure || this.frontage()) && (ag.publicVisit || ag.kind==='staff') && ag.routeVersion!==this.s.structV) {
      const target=this.unnode(ag.path.at(-1));
      if(!this.goTo(ag,target.f,target.x,target.y)){ ag.path=[this.node(target.f,target.x,target.y)]; return 'moving'; }
      ag.routeVersion=this.s.structV;
    }
    if (ag.doorWait > 0) { ag.doorWait--; ag.exp.door++; return 'moving'; }
    const s = this.s, WH = s.W * s.H;
    let rem = speed;
    // hallway friction: carts meeting in single-width corridors
    if (ag.cart && ag.f !== undefined) {
      const ci = this.idx(Math.floor(ag.x), Math.floor(ag.y));
      if (this.D.shellAt[ci] && this.isNarrow(ag.f, ci) && s.agents.some((o) => o !== ag && o.cart && !o.hidden && o.f === ag.f && Math.abs(o.x - ag.x) + Math.abs(o.y - ag.y) < 1.3)) { rem *= 0.55; ag.friction = (ag.friction || 0) + 1; }
    }
    while (rem > 0 && ag.pi < ag.path.length) {
      const n = ag.path[ag.pi]; const f = (n / WH) | 0, i = n % WH;
      if (f !== ag.f) { // vertical move -> stairs (walk) or elevator
        if (this.D.stairAt[i] && !this.D.elevAt[i]) {
          if (!ag.climbT) { ag.climbT = 7; this.emit('stairs', { x: i % s.W, y: (i / s.W) | 0 }); }
          ag.climbT--; ag.climbing = { from: ag.f, to: f, k: 1 - ag.climbT / 7 };
          if (ag.climbT <= 0) { ag.climbT = 0; ag.climbing = null; ag.f = f; ag.pi++; if (ag.exp) ag.exp.walk += 5; }
          return 'moving';
        }
        const el = s.objects[this.D.elevAt[i]];
        if (!el) { ag.path = null; return 'blocked'; }
        this.joinElevator(ag, el, f); return 'elevator';
      }
      const tx = (i % s.W) + 0.5, ty = ((i / s.W) | 0) + 0.5;
      const staffGate = ag.kind === 'staff' && f === 0 && this.D.staffGate;
      if (staffGate && Math.floor(tx) === staffGate.x+1 && Math.floor(ag.x) === staffGate.x+1 &&
          (ag.y < staffGate.y+1) !== (ty < staffGate.y+1) && staffGate.open < 1) return 'moving';
      const dx = tx - ag.x, dy = ty - ag.y, d = Math.hypot(dx, dy);
      if (d <= rem) {
        // crossing a door edge?
        const pi = this.idx(Math.floor(ag.x), Math.floor(ag.y));
        const key = Math.min(pi, i) + ',' + Math.max(pi, i);
        if (pi !== i && this.D.doorEdge.has(key)) {
          const door = s.objects[this.D.doorEdge.get(key)];
          if (!ag._doorPassed || ag._doorPassed !== key + ag.pi) {
            ag._doorPassed = key + ag.pi;
            let wt = door.kind === 'std' ? (ag.cart ? 4 : 1) : door.kind === 'wide' ? (ag.cart ? 1 : 0) : 0;
            if (door.kind === 'auto' && (door.cond < 0.2 || door.unpowered)) wt = ag.cart ? 6 : 2;
            if (door.keypad === 'operating' && ag.kind === 'cust' && this.D.shellAt[i]) { wt += 1; door.kcond = Math.max(0, (door.kcond ?? 1) - 0.002); }
            if (door.kind === 'auto') this.wear(door, 0.0015);
            this.emit('door', { obj: door.id, kind: door.kind, x: door.x, y: door.y });
            door.openT = s.t;
            if (wt > 0) { ag.doorWait = wt; return 'moving'; }
          }
        }
        ag.x = tx; ag.y = ty; rem -= d; ag.pi++;
        if (d > 0.01) { ag.hx = dx / d; ag.hy = dy / d; }
        const sheltered=f===0 && s.weather==='rain' && this.D.courtCells?.has(i);
        const dirtAdd = (ag.cart ? 0.0018 : 0.001)*(sheltered ? .5:1);
        if (this.D.shellAt[i] || s.ground[i] === G.LOADING) { s.dirt[f][i] = Math.min(1, s.dirt[f][i] + dirtAdd); ag.exp.dirt += s.dirt[f][i]; ag.exp.dirtN++; }
        if (ag.kind === 'cust') { ag.exp.walk++; if (this.D.shellAt[i] && this.D.lit[f][i] < 0.4) ag.exp.dark = true; }
      } else { ag.x += dx / d * rem; ag.y += dy / d * rem; ag.hx = dx / d; ag.hy = dy / d; rem = 0; }
    }
    if (ag.cart) { const c = this.cartById(ag.cart); if (c) { c.f = ag.f; c.x = ag.x; c.y = ag.y; } }
    return ag.pi >= ag.path.length ? 'done' : 'moving';
  }
  isNarrow(f, i) {
    const s = this.s, W = s.W, x = i % W, y = (i / W) | 0, h = (xx, yy) => this.inb(xx, yy) && s.hall[f][this.idx(xx, yy)] === 1;
    const ns = h(x, y - 1) || h(x, y + 1), ew = h(x - 1, y) || h(x + 1, y);
    if (ns && !ew) return true; if (ew && !ns) return true; return false;
  }
  cartById(id) { return this.s.carts.find((c) => c.id === id); }
  goTo(ag, f, x, y) {
    const from = this.node(ag.f, Math.floor(ag.x), Math.floor(ag.y));
    const to = this.node(f, x, y);
    if(ag.publicVisit){
      const allowed=n=>n===from || n===to || this.s.ground[n]===G.CONCRETE || this.s.ground[n]===G.SIDEWALK;
      const path=this.bfs([from],n=>n===to,n=>this.pedNbr(n).filter(allowed)) || this.pedPath(from,to);
      ag.path=path; ag.pi=0; return !!path;
    }
    this.navCart = !!ag.cart; const p = Math.max(ag.f,f)>=2&&ag.f!==f ? (freightPath(this,from,to,ag)||(!ag.cart?this.pedPath(from,to,ag):null)) : this.pedPath(from, to, ag); this.navCart = false;
    ag.path = p; ag.pi = 0; return !!p;
  }
  goToAny(ag, targets) { // targets: array of nodes
    const from = this.node(ag.f, Math.floor(ag.x), Math.floor(ag.y));
    const set = new Set(targets);
    this.navCart = !!ag.cart; const p = this.bfs([from], (n) => set.has(n), (n) => this.pedNbr(n,ag)); this.navCart = false;
    ag.path = p; ag.pi = 0; return p;
  }
  availabilityReport(size) {
    const all = this.objs('unit'), units = all.filter(u => u.size === size);
    const ready=units.filter(u=>u.cstate==='operating'&&!u.blocked&&u.commercial==='ready');
    if(ready.length)return {text:`${ready.length} ${size} unit${ready.length===1?' is':'s are'} ready to rent.`,availability:'ready'};
    const full = all.length > 0 && all.every(u => u.commercial === 'occupied' || u.commercial === 'reserved');
    const reason = full ? 'full' : units.some(u => !u.lease && u.commercial === 'unready') ? 'makeReady' : units.some(u => u.blocked) ? 'access' : units.some(u => u.cstate !== 'operating') ? 'construction' : 'sizeFull';
    const text = {full:'All units occupied or reserved.', makeReady:`Vacant ${size} units need preparation.`, access:`${size} rental access is blocked.`, construction:`New ${size} units are not open yet.`, sizeFull:`No ${size} units ready to rent.`}[reason];
    return {text, availability:reason};
  }
  thought(ag, text, kind = 'bad', extra = {}) {
    if (!text) return;
    const s = this.s;
    extra = { ...complaintContext(this, ag, text), ...extra };
    const key = complaintKey({text,kind,...extra});
    // One equivalent complaint per visitor, including after JSON save/resume.
    if (ag.kind === 'cust' && kind === 'bad' && extra.complaint) {
      const ck = canonComplaintKey(key); if (ag.complaintKeys?.some((k) => canonComplaintKey(k) === ck)) return;
      ag.complaintKeys = [...(ag.complaintKeys || []), key].slice(-32);
    }
    const ct = canonComplaintKey(text), ck2 = canonComplaintKey(key);
    const recent = s.thoughts.findLast ? s.thoughts.findLast((x) => canonComplaintKey(x.text) === ct && canonComplaintKey(complaintKey(x)) === ck2) : null;
    if (recent && s.t - recent.t < 20) { recent.n = (recent.n || 1) + 1; return; } // identical complaints are grouped, not spammed
    const th = { t: s.t, text, kind, f: ag.f || 0, x: ag.x, y: ag.y, ag: ag.id, ...extra };
    s.thoughts.push(th); if (s.thoughts.length > 40) s.thoughts.shift();
    this.opsReport(ag, th); // GP-08: a tenant who met a real, fixable fault may report it
    this.emit('thought', th);
  }
  convo(c) {
    const s = this.s; if (s.convos.some((x) => x.key && x.key === c.key)) return;
    s.convos.push({ id: this.id(), t: s.t, ttl: 12 * 60, ...c });
    if (s.convos.length > 8) { const i = s.convos.findIndex((x) => x.key !== 'cr01' && !this.reviewHeld(x)); if (i >= 0) s.convos.splice(i, 1); } // a held owner review is never dropped
    this.emit('convo', { sev: c.sev || 'attention' });
  }

  // ---------------- gate
  updateGate() {
    const s = this.s, ids = s.gateAccess?.gateIds?.length ? s.gateAccess.gateIds : (this.D.gate ? [this.D.gate.id] : []);
    for (const id of ids) {
      const gate = s.objects[id]; if (!gate || gate.type !== 'gate') continue;
      if (s.secure) { updatePanels(this, gate); continue; }
      const serving = gateServing(s, gate.id);
      // Each gate owns its own exit sensor and keypad-service opening state.
      const compound=recessed(s,gate), Gt=compound && this.frontage().desc.gate, L=Gt && Gt.lanes;
      const near = compound ? s.agents.some(a=>{
        if (a.kind === 'staff' && !a.hidden && a.f === 0 && a.path && a.pi < a.path.length) {
          const next = this.unnode(a.path[a.pi]);
          if (next.f === 0 && next.x === gate.x+1 && Math.floor(a.x) === next.x &&
              Math.abs(a.y-(gate.y+1)) < 1 && Math.abs(next.y+.5-(gate.y+1)) < 1) return true;
        }
        const v=this.vehAt(a.veh);
        return a.gateId===id && v && ['drive','leave'].includes(a.st) &&
          !v.reversing && v.x>=L.x0 && v.x<L.x1+1 && Math.abs(v.y-Gt.approachY)<2.5;
      }) : s.vehicles.some((v) => Math.abs(v.x - (gate.x + 0.5)) < 2.2 && Math.abs(v.y - (gate.y + 1)) < 1.8 && v.moving);
      const target = near || (!compound && serving) ? 1 : 0;
      if (target && gate.open < 1) { if (gate.open === 0) this.emit('gate', { x: gate.x, y: gate.y }); gate.open = Math.min(1, gate.open + 0.25); }
      else if (!target && gate.open > 0) gate.open = Math.max(0, gate.open - 0.2);
    }
  }
  // First authored keep-clear zone touched by a planned solid structure (layouts with keepClearRule 'refuse').
  keepClearHit(creates) {
    const K = this.frontage();
    for (const o of creates || []) if (['office','shell','unit','hvac','power','water'].includes(o.type)) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) { const z = K.keepClearAt(x, y); if (z) return z; }
    return null;
  }
  // Inbound lane between the yard row and the keypad holds a moving vehicle.
  exitLaneBusy(veh) {
    const Gt = this.frontage().desc.gate;
    return this.s.vehicles.some(v=>v!==veh && v.x>=Gt.inbound.x0 && v.x<Gt.inbound.x1+1 && v.y>=Gt.yardRow && v.y<Gt.approachY);
  }
  keypadServiceTime(g = this.D.gate) { return Math.round(4 + (1 - g.cond) * 14); }

  // ---------------- customer state machine
  updateCustomer(ag) {
    const s = this.s, veh = ag.veh && this.vehAt(ag.veh), p = s.parcel;
    const u = ag.unit && s.objects[ag.unit];
    const VS = 0.34, WS = ag.cart ? 0.17 : 0.21;
    switch (ag.st) {
      case 'gatehold': {
        veh.moving = true;
        if (!this.moveVeh(veh,VS)) break;
        veh.moving = false;
        if (s.agents.some(a => a !== ag && this.approachingGate(a,ag.gateId))) break;
        const gate = s.objects[ag.gateId], i = this.idx(Math.floor(veh.x),Math.floor(veh.y));
        const target = gate && !gate.obstructed ? this.gateApproach(gate) : null;
        const path = target != null && this.bfs([i],n=>n===target,n=>this.vehNbr(n,{dir:'in',gate:ag.gateId}));
        if (!path) { ag.failed = true; this.depart(ag); break; }
        this.setVehPath(veh,path);
        delete ag.queueSlot; ag.st = 'arrive';
        break;
      }
      case 'arrive': {
        veh.moving = true;
        if (this.moveVeh(veh, VS)) { veh.moving = false; ag.st = 'gateq'; enqueueGate(s, ag.gateId, ag.id); }
        break;
      }
      case 'gateroute': {
        const gate = s.objects[ag.gateId];
        if (!gate || gate.type !== 'gate') { removeGateAgent(s, ag.gateId, ag.id); ag.failed = true; this.depart(ag); break; }
        if (this.moveVeh(veh, VS)) { veh.moving = false; ag.st = 'gateq'; }
        break;
      }
      case 'gateq': {
        const gate = s.objects[ag.gateId]; ag.exp.gate++;
        if (!gate || gate.type !== 'gate') { ag.failed = true; this.depart(ag); break; }
        const q = gateQueue(s, gate.id); let qi = q.indexOf(ag.id);
        if (!s.secure && qi >= 0 && this.reassignFailedQueuedGate(ag, veh, gate)) break;
        if (qi < 0) { enqueueGate(s, gate.id, ag.id); qi = q.indexOf(ag.id); }
        // queue position on the street behind the apron
        if (s.secure && qi > 0) break;
        if (qi > 0) { const tx = gate.x + 0.5 + (veh.hx < 0 ? 0 : 0), ty = (this.frontage() ? p.y1 : fenceRow(s)) + 1.5 + Math.min(qi, 1) * 1.0; veh.x += (tx + (qi > 1 ? (qi - 1) * 2.4 * (veh.hx < 0 ? 1 : -1) : 0) - veh.x) * 0.2; veh.y += (ty - veh.y) * 0.2; if (qi >= 2 && ag.exp.gate === 20) this.thought(ag, 'Gate line is backing up.', 'bad'); break; }
        if (s.secure && gate.obstructed) { ag.failed = true; this.depart(ag); break; }
        if (!gateServing(s, gate.id)) { setGateServing(s, gate.id, ag.id); ag.gateT = this.keypadServiceTime(gate); ag.gateFail = gate.cond < 0.2 || !!gate.unpowered; this.emit('keypad', { x: gate.x, y: gate.y }); }
        if (gateServing(s, gate.id) !== ag.id) break;
        ag.gateT--;
        if (ag.gateT <= 0) {
          if (ag.gateFail && !ag.buzzed) {
            if (!ag.gateCalled) {
              ag.gateCalled = true; ag.gateT = 35;
              this.thought(ag, "My gate code isn't working.", 'bad');
              if (powerOnly(gate)) this.convo({ key: 'gate' + gate.id, who: this.custName(ag), text: "My gate code isn't working. (The keypad has no power: " + powerText(this) + ' A repair cannot fix this; add electrical service or reduce loads.)', sev: 'attention', obj: gate.id, actions: [{ label: 'Dismiss' }] }); // MG-HUB-4: power, not wear
              else { this.ensureRepairTask(gate);
              this.convo({ key: 'gate' + gate.id, who: this.custName(ag), text: "My gate code isn't working.", sev: 'attention', obj: gate.id,
                actions: [{ label: 'Assign keypad repair', action: { type: 'ownerTaskFor', obj: gate.id } }, { label: 'Dismiss' }] }); }
              break;
            }
            if (this.officeServers() > 0) { ag.buzzed = true; this.thought(ag, 'The office buzzed me in.', 'neutral'); }
            else { // gives up
              shiftGate(s, gate.id); setGateServing(s, gate.id, null); ag.exp.gate += 60; ag.failed = true;
              this.thought(ag, 'Nobody answered. I\'m leaving.', 'bad');
              this.depart(ag); break;
            }
          }
          if(recessed(s,gate) && this.exitLaneBusy(veh)) break;
          shiftGate(s, gate.id); setGateServing(s, gate.id, null); this.wear(gate, 0.0012);
          this.emit('keypad_ok', { x: gate.x, y: gate.y });
          const dest = this.chooseDest(ag, veh);
          if (!dest) { ag.failed = true; this.thought(ag, "I can't get to my unit from here.", 'bad'); this.depart(ag); break; }
          veh.dest = dest; veh.moving = true;
          this.setVehPath(veh, this.bfs([this.idx(Math.floor(veh.x), Math.floor(veh.y))], (n) => n === dest, (n) => this.vehNbr(n, sMode(this,'in',ag.gateId))));
          if (!veh.path) { ag.failed = true; this.depart(ag); break; }
          ag.st = 'drive';
        }
        break;
      }
      case 'drive': {
        if (this.moveVeh(veh, VS)) {
          veh.moving = false; veh.parked = veh.dest;
          ag.hidden = false; ag.f = 0; ag.x = veh.x; ag.y = veh.y;
          if (ag.vt === 'prospect') { // GP-07: why this shopper came (season, size, weather). Presentation only; nothing is saved.
            const W = this.weatherToday(), R = shopperReason(weatherSeed(s), regionOf(s), this.day, ag.size, ag.id, ag.climate, W.kind, !!s.wxCarry?.storm);
            this.present('chatter', { ag: ag.id, why: R.id, text: R.text, x: ag.x, y: ag.y, f: 0 });
          }
          const i = veh.dest;
          if (s.weather === 'rain' && (this.D.at.get(i) || []).some((id) => s.objects[id].type === 'canopy' && s.objects[id].cstate==='operating')) this.thought(ag, 'Nice covered loading area.', 'good');
          else if (s.weather === 'rain' && s.ground[i] === G.LOADING && ag.needCart) ag.exp.rain = true;
          this.afterPark(ag, u);
        }
        break;
      }
      case 'toOffice': {
        const r = this.moveAgent(ag, WS);
        if (r === 'done') {
          ag.hidden = true; ag.st = 'office'; s.officeQ.push(ag.id);
          if (ag.vt === 'prospect' && ag.size === '10x10' && !ag.climate && this.rnd() < 0.3) { // GDD §26 prospect sizing
            const big = this.objs('unit').some((x) => x.cstate === 'operating' && x.commercial === 'ready' && x.size === '10x20' && !x.blocked);
            if (big) { ag.sizeQ = true; const c = ({ key: 'size' + ag.id, who: 'A prospect', sev: 'attention', ttl: 40, auto: 0,
              text: "I'm storing a two-bedroom apartment. Is a 10x10 enough?",
              actions: [{ label: `Recommend a 10x20 (${this.fmtMoney(s.market.ask[productKey('10x20', 'std')])}/mo)`, action: { type: 'cv', op: 'sizeUp', ag: ag.id, size: '10x20' } }, { label: 'A 10x10 will do', action: { type: 'cv', op: 'sizeKeep', ag: ag.id } }] }); if (!this.standingRequest(c)) this.convo(c); }
          }
        }
        break;
      }
      case 'office': {
        if (ag.leaseClaim) break; // MG-HUB-5R3: the Owner's open consultation holds this counter service
        if (ag.serveT > 0) {
          if (s.today.ownerLocal && s.staff.some(st => st.id === ag.serveBy && st.role === 'owner')) {
            this.recordLocalOwnerWork(1, 1);
            recordWorkCategory(this, 'owner', 'counter', 1);
          }
          ag.serveT--;
          if (ag.serveT === 0 && (ag.rco || ag.retail)) { // A2: checkout ends; the basket commits exactly once
            commitCheckout(this, ag);
            s.officeQ = s.officeQ.filter((x) => x !== ag.id); ag.serveBy = null; ag.hidden = false;
            this.goToVehicle(ag);
          } else if (ag.serveT === 0) {
            this.settleCounterLease(ag);
          }
        } else if (ag.retail || ag.rco) { // A2: shop-only customers and interrupted supplies checkouts use retail patience
          ag.exp.office++;
          if (ag.exp.office > VISITS.patience) {
            s.officeQ = s.officeQ.filter((x) => x !== ag.id); ag.hidden = false; ag.serveBy = null; ag.rco = null;
            shopperGaveUp(this, ag); this.goToVehicle(ag);
          }
        } else {
          ag.exp.office++;
          if (ag.exp.office > 50) {
            s.officeQ = s.officeQ.filter((x) => x !== ag.id); ag.hidden = false; ag.serveBy = null;
            this.recordServiceLoss(ag.size, ag.climate);
            this.thought(ag, 'No one at the office.', 'bad');
            this.goToVehicle(ag);
          }
        }
        break;
      }
      case 'toCorral': {
        const r = this.moveAgent(ag, WS);
        if (r === 'done') { if (!this.claimCart(ag)) { ag.st = 'waitCart'; } else this.walkToUnit(ag, u); }
        else if (r === 'blocked') { ag.exp.noCart = true; if (u) this.walkToUnit(ag, u); else this.goToVehicle(ag); }
        break;
      }
      case 'waitCart': {
        ag.exp.cart++;
        if (this.claimCart(ag)) { if (ag.exp.cart > 8) this.thought(ag, 'Finally, a cart.', 'neutral'); this.walkToUnit(ag, u); break; }
        if (ag.exp.cart === 2 && !ag.cartRerouted && u) {
          const alternatives=this.objs('corral').filter(c=>c.cstate==='operating'&&c.id!==ag.corral&&this.cartsAt(c.id).length);
          const other=this.cartCircuit(ag,u,alternatives,10);
          if(other){ag.cartRerouted=true;ag.corral=other.id;ag.st='toCorral';break;}
        }
        if (ag.exp.cart === 2) {
          const c = s.objects[ag.corral];
          this.thought(ag, `No carts at ${c ? c.name : 'the corral'}.`, 'bad');
        }
        if (ag.exp.cart > 16) {
          ag.exp.noCart = true; const c = s.objects[ag.corral];
          this.convo({ key: 'carts' + ag.corral, who: this.custName(ag), text: 'Are there any carts available?', sev: 'attention', obj: ag.corral,
            actions: [{ label: `Buy 2 carts for ${c ? c.name : 'corral'} ($${2 * CART_COST})`, action: { type: 'buyCarts', corral: ag.corral, n: 2 } }, { label: 'Dismiss' }] });
          this.walkToUnit(ag, u);
        }
        break;
      }
      case 'walk': {
        const r = this.moveAgent(ag, WS);
        if (r === 'done') this.arriveUnit(ag, u);
        else if (r === 'blocked') { this.thought(ag, "I can't reach my unit.", 'bad'); ag.failed = true; this.goToVehicle(ag); }
        break;
      }
      case 'elev': break; // elevator moves us
      case 'atunit': {
        ag.wait--;
        if (ag.movingDone === 17) {
          if (ag.wait <= 0) { ag.carry=false; this.milestone('first_cart_trip'); this.returnVisitCart(ag); }
          break;
        }
        if (u && ag.wait % 20 === 0) u.doorT = s.t;
        if (ag.wait <= 0) this.finishAtUnit(ag, u);
        break;
      }
      case 'toRest': {
        const r = this.moveAgent(ag, WS);
        if (r === 'done') {
          const rr = s.objects[ag.rr];
          if (rr) { ag.wait = 4 + Math.floor(this.rnd() * 5); ag.st = 'inRest'; ag.hidden = true; rr.busyUntil = s.t + ag.wait; rr.dirt = Math.min(1, (rr.dirt || 0) + 0.035); rr.uses = (rr.uses || 0) + 1; ag.rrDone = true; }
          else this.goToVehicle(ag);
        } else if (r === 'blocked') this.goToVehicle(ag);
        break;
      }
      case 'inRest': { if (--ag.wait <= 0) { ag.hidden = false; this.goToVehicle(ag); } break; }
      case 'retCart': {
        const r = this.moveAgent(ag, WS);
        if (r === 'blocked') { this.dropCart(ag); this.goToVehicle(ag); }
        else if (r === 'done') {
          const c = this.cartById(ag.cart), corral = s.objects[ag.corral];
          if (c && corral && corral.cstate === 'operating') { c.st = 'corral'; c.corral = corral.id; c.f = corral.f || 0; c.x = corral.x; c.y = corral.y; this.emit('cart_return', { x: corral.x, y: corral.y, f: corral.f || 0 }); }
          else if (c) this.dropCart(ag);
          ag.cart = null; this.goToVehicle(ag);
        }
        break;
      }
      case 'back': {
        const r = this.moveAgent(ag, ag.cart ? 0.17 : WS);
        if (r === 'done' || r === 'blocked') {
          if (ag.cart && r === 'done' && !ag.cartRetried) { // most people push the empty cart back if a corral is close
            ag.cartRetried = true;
            const home = s.objects[ag.cartHome]; const target = home && home.cstate === 'operating' ? home : this.objs('corral').find((c) => c.cstate === 'operating');
            if (target && this.rnd() < 0.7 && this.goTo(ag, target.f || 0, target.x, target.y) && ag.path.length < 40) { ag.corral = target.id; ag.st = 'retCart'; break; }
          }
          if (ag.cart) this.dropCart(ag); this.depart(ag);
        }
        break;
      }
      case 'waitForExit': { if(s.t%5===0) this.depart(ag); break; }
      case 'leave': {
        veh.moving = true;
        if (this.moveVeh(veh, VS)) {
          s.vehicles = s.vehicles.filter((v) => v !== veh);
          s.agents = s.agents.filter((x) => x !== ag);
        }
        break;
      }
    }
    if (ag.inElev) { /* position managed by elevator */ }
  }
  custName(ag) { const tn = ag.tenant && this.s.tenants[ag.tenant]; return tn ? tn.name : ag.retail ? 'A shopper' : 'A prospect'; }
  chooseDest(ag, veh, preview = false) {
    const s = this.s, D = this.D, u = ag.unit && s.objects[ag.unit], reach = ag.gateId != null ? this.vehicleReachForGate(ag.gateId) : D.vehReach;
    const taken = new Set(s.vehicles.filter((v) => v !== veh && (v.dest != null)).map((v) => v.dest));
    const free = (i) => !taken.has(i) && reach[i] && (!s.secure || s.secure[i] &&
      D.exitReach.has(i) && !D.security.lanes.some(l => laneNear(l, i%s.W+.5, Math.floor(i/s.W)+.5, 2.5)));
    if (officeBound(ag.vt)) {
      const office = this.objs('office')[0]; if (!office) return null;
      if (office.generalPlacement && !this.frontage()) {
        const walks = classicOfficeWalkingField(this, office);
        const bays = classicOfficeParking(this, reach, walks);
        bays.sort((a, b) => walks.get(a) - walks.get(b));
        return bays.find(free) ?? null;
      }
      const oi = this.idx(office.door.x, office.door.y);
      const cands = [];
      for (let i = 0; i < s.ground.length; i++) if (s.ground[i] === G.PARKING && reach[i]) cands.push(i);
      const d = this.distField([oi], (n) => this.pedNbr(n));
      cands.sort((a, b) => (d.get(a) ?? 999) - (d.get(b) ?? 999));
      if (office.generalPlacement) return cands.find(i => d.has(i) && free(i)) ?? null;
      const c = cands.find(free) ?? cands[0];
      if (c != null) return c;
      // fall back: any asphalt near office
      return this.nearestVehCell(oi, taken, reach);
    }
    if (!u) return null;
    if (u.access === 'drive') {
      const fr = this.unitFront(u).map((c) => this.idx(c.x, c.y)).filter((i) => reach[i]);
      return fr.find(free) ?? (s.secure || this.frontage() ? null : fr[0] ?? null);
    }
    const fc = this.unitFront(u).find((c) => s.hall[u.f || 0][this.idx(c.x, c.y)] === 1);
    if (!fc) return null;
    const d = this.distField([this.node(u.f || 0, fc.x, fc.y)], (n) => this.pedNbr(n));
    const load = [], park = [];
    for (let i = 0; i < s.ground.length; i++) {
      if (!reach[i] || !d.has(i)) continue;
      if (s.ground[i] === G.LOADING) load.push(i); else if (s.ground[i] === G.PARKING || s.ground[i] === G.ASPHALT) park.push(i);
    }
    load.sort((a, b) => d.get(a) - d.get(b)); park.sort((a, b) => d.get(a) - d.get(b));
    const l = load.find(free);
    if(l!=null){
      if(s.weather==='rain' && D.courtCells?.size){
        const dry=load.find(i=>d.get(i)<=d.get(l)+4 && D.courtCells.has(i) && free(i));
        if(dry!=null)return dry;
      }
      return l;
    }
    const pk = park.filter((i) => s.ground[i] === G.PARKING).find(free);
    if (pk != null) { ag.exp.walk += 10; return pk; }
    const any = park.find(free); if (any != null) { ag.exp.walk += 10; return any; }
    if (load.length && !preview) this.thought(ag, 'Loading bays are full.', 'bad', {location:{obj:u.id,building:D.shellAt[this.idx(u.x,u.y)]||null,x:load[0]%s.W,y:Math.floor(load[0]/s.W),f:0},loadingBays:load.length,overflowAvailable:false});
    return s.secure || this.frontage() ? null : load[0] ?? null;
  }
  nearestVehCell(i0, taken, reach = this.D.vehReach) {
    const p = this.bfs([i0], (n) => reach[n] && !taken.has(n) && VEH_GROUND.has(this.s.ground[n]), (n) => {
      const W = this.s.W, x = n % W, y = (n / W) | 0; return DIRS.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => this.inb(a, b)).map(([a, b]) => this.idx(a, b));
    }, 3000);
    return p ? p[p.length - 1] : null;
  }
  // Compare the whole stocked-cart circuit, not merely the first walk from
  // the vehicle. Cart travel is slower than walking; the freight graph excludes
  // stairs. Only consider operating stations and never reserve stock here.
  cartCircuit(ag,u,corrals,maxPickup=44) {
    const s=this.s,f=u.f||0;
    const front=this.unitFront(u).find(c=>s.hall[f][this.idx(c.x,c.y)]===1);
    if(!front||!corrals.length)return null;
    const start=this.node(ag.f,Math.floor(ag.x),Math.floor(ag.y));
    const finish=this.node(f,front.x,front.y);
    const node=c=>this.node(c.f||0,c.x,c.y);
    const prior=this.navCart;
    let foot,freight;
    try {
      this.navCart=false;foot=this.distField([start],n=>this.pedNbr(n,ag));
      this.navCart=true;freight=this.distField([finish],n=>this.pedNbr(n,ag));
    } finally {this.navCart=prior;}
    const rows=[];
    for(const station of corrals){
      const cart=this.cartsAt(station.id)[0];if(!cart)continue;
      const home=s.objects[cart.home];
      const ret=home?.type==='corral'&&home.cstate==='operating'?home:this.objs('corral').find(c=>c.cstate==='operating');
      if(!ret)continue;
      const a=foot.get(node(station)),b=freight.get(node(station)),c=freight.get(node(ret)),d=foot.get(node(ret));
      if(a==null||a>maxPickup||b==null||c==null||d==null)continue;
      rows.push({station,ret,score:a+d+(.21/.17)*(b+c)});
    }
    rows.sort((a,b)=>a.score-b.score||a.station.id-b.station.id);
    for(const {station,ret} of rows){
      // The real multi-floor path must also satisfy the existing direct
      // freight-elevator planner, which is stricter than the distance field.
      const probe={...ag,cart:1,f:station.f||0,x:station.x+.5,y:station.y+.5};
      if((station.f||0)!==f&&!this.goTo(probe,f,front.x,front.y))continue;
      Object.assign(probe,{f,x:front.x+.5,y:front.y+.5});
      if((ret.f||0)!==f&&!this.goTo(probe,ret.f||0,ret.x,ret.y))continue;
      if(this.goTo(ag,station.f||0,station.x,station.y))return station;
    }
    return null;
  }
  afterPark(ag, u) {
    const s = this.s;
    if (officeBound(ag.vt)) {
      const office = this.objs('office')[0];
      if (!office || !this.goTo(ag, 0, office.door.x, office.door.y)) { this.thought(ag, "I can't find the office entrance.", 'bad'); ag.failed = true; this.depart(ag); return; }
      ag.st = 'toOffice'; return;
    }
    if (!u) { this.depart(ag); return; }
    if (u.access === 'drive') { this.arriveUnit(ag, u); return; }
    if (ag.needCart) {
      const corrals = this.objs('corral').filter((c) => c.cstate === 'operating');
      const withCart = corrals.filter((c) => this.cartsAt(c.id).length);
      const station=withCart.length>1?this.cartCircuit(ag,u,withCart):null;
      if(station){ag.corral=station.id;ag.st='toCorral';return;}
      let p = withCart.length ? this.goToAny(ag, withCart.map((c) => this.node(c.f || 0, c.x, c.y))) : null;
      if (p && p.length > 45) p = null; // too far to bother
      if (p) { const n = this.unnode(p[p.length - 1]); ag.corral = corrals.find((c) => (c.f || 0) === n.f && c.x === n.x && c.y === n.y).id; ag.st = 'toCorral'; return; }
      if (corrals.length) {
        const q = this.goToAny(ag, corrals.map((c) => this.node(c.f || 0, c.x, c.y)));
        if (q && q.length < 45) { const n = this.unnode(q[q.length - 1]); ag.corral = corrals.find((c) => (c.f || 0) === n.f && c.x === n.x && c.y === n.y).id; ag.st = 'toCorral'; return; }
      }
      ag.exp.noCart = true;
    }
    this.walkToUnit(ag, u);
  }
  cartsAt(corralId) { return this.s.carts.filter((c) => c.st === 'corral' && c.corral === corralId && c.cond >= 0.2); }
  claimCart(ag) {
    const c = this.cartsAt(ag.corral)[0]; if (!c) return false;
    c.st = 'inuse'; c.corral = null; c.uses++; ag.cart = c.id; ag.cartHome = c.home;
    this.wear(c, 0.012);
    this.emit('cart_take', { x: ag.x, y: ag.y, f: ag.f });
    return true;
  }
  walkToUnit(ag, u) {
    const s = this.s; const f = u.f || 0;
    const fc = this.unitFront(u).find((c) => s.hall[f][this.idx(c.x, c.y)] === 1);
    let ok = fc && this.goTo(ag, f, fc.x, fc.y);
    if (!ok && fc && ag.cart) { // no freight path (e.g. elevator down): leave the cart and hand-carry up the stairs
      const cartId = ag.cart; ag.cart = null; ok = this.goTo(ag, f, fc.x, fc.y); ag.cart = cartId;
      if (ok) { this.dropCart(ag); ag.exp.noCart = true; ag.exp.walk += 25; this.thought(ag, 'Elevator is down - carrying it up the stairs.', 'bad'); }
    }
    if (!ok) { this.thought(ag, "I can't reach my unit.", 'bad'); ag.failed = true; if (ag.cart) this.dropCart(ag); this.goToVehicle(ag); return; }
    ag.st = 'walk';
    if (ag.vt === 'movein' || ag.vt === 'bigaccess' || ag.vt === 'moveout') ag.carry = true;
  }
  arriveUnit(ag, u) {
    if (lostKeyAt(this, ag, u)) return; // MG-HUB-3: a tenant who lost their key goes home locked out and asks the office
    const door = doorAt(this, ag, u); if (door === 'blocked') return; // MG-HUB-4: this door cycle wears the roll-up door; a jammed door blocks routine access
    const base = { access: 35, bigaccess: 90, movein: 150, moveout: 140 }[ag.vt] || 40;
    const noCartPenalty = u.access === 'interior' && ag.needCart && !ag.cart ? 1.7 : 1;
    ag.wait = Math.round(base * noCartPenalty) * (door === 'slow' ? 2 : 1); ag.st = 'atunit'; u.doorT = this.s.t; u.doorOpen = true;
    this.emit('rollup', { x: u.x, y: u.y, f: u.f || 0, open: true });
    const darkHall = u.access === 'interior' && this.D.lit[u.f || 0][this.idx(Math.floor(ag.x), Math.floor(ag.y))] < 0.4;
    if (darkHall) { ag.exp.dark = true; this.thought(ag, 'The hallway is dark.', 'bad'); }
    else if (ag.vt === 'movein' && u.renovated) { const fin = u.livingFinish && u.livingFinish !== 'classic' ? u.livingFinish + ' ' : ''; this.thought(ag, `Love the refurbished ${fin}finish on Unit ${u.num}.`, 'good'); }
  }
  joinCompany() { enroll(this.s); }
  tenantBelongings(u) { return room(this.s,u); }
  finishAtUnit(ag, u) {
    if(this.s.tenantExperience===2 && !ag.failed && ['access','bigaccess','movein'].includes(ag.vt))
      noteArrival(this,ag,u);
    returnVisit(this,ag,u);
    const s = this.s;
    u.doorOpen = false; this.emit('rollup', { x: u.x, y: u.y, f: u.f || 0, open: false });
    ag.carry = false;
    if (ag.vt === 'movein') {
      u.commercial = 'occupied';
      this.emit('movedin', { unit: u.id });
    }
    if (u.access === 'interior' && ag.cart) this.milestone('first_cart_trip');
    if (u.access === 'interior') { // GDD §24: some visitors stop at the building's restroom on the way out
      const sh = this.D.shellAt[this.idx(u.x, u.y)], long = ag.vt === 'movein' || ag.vt === 'moveout' || ag.vt === 'bigaccess';
      const rr = this.objs('restroom').filter((r) => this.amenityWorks(r) && this.D.shellAt[this.idx(r.x, r.y)] === sh).sort((a, b) => (a.dirt || 0) - (b.dirt || 0))[0];
      if (rr) { ag.rrUse = long || this.rnd() < 0.15; if (ag.rrUse) ag.rrWant = rr.id; }
    }
    if (ag.vt === 'moveout') { const L = s.leases[u.lease]; if (L) this.endLease(L, 'moveout'); }
    if ((ag.vt === 'access' || ag.vt === 'bigaccess') && this.rnd() < 0.5) { // GDD §26 maintenance complaint
      const lt = this.objs('light').find((l) => (l.f || 0) === (u.f || 0) && l.cstate === 'operating' && !this.works(l) && Math.abs(l.x - u.x) + Math.abs(l.y - u.y) <= 7);
      if (lt && powerOnly(lt)) this.convo({ key: 'light' + lt.id, who: this.custName(ag), sev: 'attention', obj: lt.id, ttl: 10 * 60, text: 'The light near my unit is out. (It has no power: ' + powerText(this) + ' A repair cannot fix this.)', actions: [{ label: 'Dismiss' }] }); // MG-HUB-4: power, not a failed light
      else if (lt) { this.ensureRepairTask(lt); this.convo({ key: 'light' + lt.id, who: this.custName(ag), sev: 'attention', obj: lt.id, ttl: 10 * 60,
        text: `The light near my unit is out.`, actions: [{ label: 'Assign repair', action: { type: 'ownerTaskFor', obj: lt.id } }, { label: 'Call an electrician ($250)', action: { type: 'cv', op: 'vendorFor', obj: lt.id } }, { label: 'Log it for later' }] }); }
    }
    if (u.access === 'drive') { this.depart(ag); return; }
    this.returnVisitCart(ag);
  }
  returnVisitCart(ag) {
    const s=this.s;
    if (ag.cart) {
      const corrals = this.objs('corral').filter((c) => c.cstate === 'operating');
      const home = s.objects[ag.cartHome];
      const target = home && home.cstate === 'operating' ? home : corrals[0];
      let p = target && this.goTo(ag, target.f || 0, target.x, target.y) ? ag.path : null;
      const pReturn = p ? (p.length < 28 ? 0.93 : 0.78) : 0;
      if (p && (ag.escortCart || this.rnd() < pReturn)) { ag.corral = target.id; ag.st = 'retCart'; return; }
      this.dropCart(ag);
    }
    this.goToVehicle(ag);
  }
  dropCart(ag) {
    const c = this.cartById(ag.cart); ag.cart = null; if (!c) return;
    c.st = c.cond < 0.2 ? 'damaged' : 'stranded'; c.corral = null; c.f = ag.f; c.x = Math.floor(ag.x) + 0.5; c.y = Math.floor(ag.y) + 0.5; c.since = this.s.t;
    this.emit('cart_left', { f: c.f, x: c.x, y: c.y });
  }
  restroomTrip(ag) {
    const s = this.s, rr = s.objects[ag.rrWant]; ag.rrWant = null;
    if (!rr || rr.type !== 'restroom' || !this.amenityWorks(rr)) return false;
    const f = rr.f || 0, hd = DIRS.find(([dx, dy]) => this.inb(rr.x + dx, rr.y + dy) && s.hall[f][this.idx(rr.x + dx, rr.y + dy)] === 1);
    if (!hd || !this.goTo(ag, f, rr.x + hd[0], rr.y + hd[1]) || ag.path.length > 70) return false;
    ag.rr = rr.id; ag.st = 'toRest'; return true;
  }
  goToVehicle(ag) {
    if (!ag.publicVisit && ag.rrWant && !ag.cart && this.restroomTrip(ag)) return;
    const veh = this.vehAt(ag.veh);
    if (!veh) { this.depart(ag); return; }
    if (!this.goTo(ag, 0, Math.floor(veh.x), Math.floor(veh.y))) { if (ag.cart) this.dropCart(ag); this.depart(ag); return; }
    ag.st = 'back';
  }
  depart(ag) {
    const s = this.s, veh = this.vehAt(ag.veh);
    this.recordExperience(ag);
    ag.hidden = true; ag.st = 'leave'; this.leaveElevator(ag);
    removeGateAgent(s, ag.gateId, ag.id);
    if (!veh) { s.agents = s.agents.filter((x) => x !== ag); return; }
    if (recessed(s,s.objects[ag.gateId]) && veh.parked!=null) {
      // Waiting for the exit lane happens at the trip destination, off the main aisle.
      const busy=s.vehicles.some(v=>v!==veh && v.mapleExit && v.y<30);
      if(busy){ ag.st='waitForExit'; veh.moving=false; return; }
      veh.mapleExit=true;
    }
    const parkedBefore = veh.parked, destBefore = veh.dest;
    veh.parked = null; veh.dest = null; veh.moving = true;
    const p = s.parcel;
    const toEast = s.secure && ag.exitGoal != null ? ag.exitGoal % s.W === s.W-1 :
      (ag.retail ? retailRand(this) : this.rnd()) < 0.5;
    const goal = this.idx(toEast ? s.W - 1 : 0, toEast ? p.y1 + 3 : p.y1 + 2);
    if (s.secure) ag.exitGoal = goal;
    const Gt = this.frontage()?.desc.gate;
    if (recessed(s,s.objects[ag.gateId]) && ag.failed && veh.y>=Gt.approachY && veh.x>=Gt.inbound.x0 && veh.x<Gt.inbound.x1+1 && veh.path?.length) {
      // A denied arrival backs out along its actual approach before another is admitted.
      veh.reversing=true; this.setVehPath(veh,veh.path.slice(0,Math.max(1,veh.pi)).reverse()); return;
    }
    if (s.secure) {
      const start = this.idx(Math.floor(veh.x), Math.floor(veh.y));
      if (ag.failed && !s.secure[start] && !ag.publicVisit && veh.approachPath?.includes(start)) {
        const approach = veh.approachPath;
        veh.reversing = true;
        this.setVehPath(veh,approach.slice(0,approach.indexOf(start)+1).reverse());
        return;
      }
      const mode = { dir: s.secure[start] && !ag.publicVisit ? 'out' : 'public', visitor:!!ag.publicVisit };
      const publicTaken = ag.publicVisit && new Set(s.vehicles.filter(car => car !== veh && car.dest != null && !s.secure[car.dest]).map(car => car.dest));
      const path = this.bfs([start], n => n === goal, n => {
        const next = this.vehNbr(n,mode);
        return publicTaken ? next.filter(j => !publicTaken.has(j)) : next;
      });
      if (!path) {
        ag.st = 'waitForExit'; veh.parked = parkedBefore; veh.dest = destBefore;
        veh.moving = false; this.setVehPath(veh,null); return;
      }
      const crossing = path.findIndex((n, k) => k && s.secure[n] !== s.secure[path[k-1]]);
      const lane = crossing > 0 ? boundaryLane(this.D.security,path[crossing-1],path[crossing]) : null;
      ag.exitGate = lane?.gate.id ?? null;
      const held = (route, live) => {
        const laneBusy = lane?.direction === 'two-way' &&
          s.agents.some(a => a !== ag && this.approachingGate(a,lane.gate.id) && live(this.vehAt(a.veh)));
        const publicDriveBusy = ag.publicVisit && s.agents.some(a => {
          if (a === ag || !a.publicVisit || !['drive','leave'].includes(a.st)) return false;
          const car = this.vehAt(a.veh);
          return car && live(car) && (a.st === 'drive' || car.y < p.y1 + 2);
        });
        return laneBusy || publicDriveBusy || this.opposedAtGate(route,veh,live);
      };
      let route = path;
      if (held(path, () => true)) {
        // OPS-01: a driver may not wait forever for vehicles that have not moved for STALL_MIN minutes: they can
        // be stopped by this driver's own parked car. Leave by a route clear of them, when one exists.
        const live = v => !v || v.stall == null || s.t - v.stall < STALL_MIN;
        const stalled = s.vehicles.filter(v => v !== veh && !live(v));
        const blocked = new Set(stalled.map(v => vehicleCell(this, v)));
        route = stalled.length && !blocked.has(start) ? this.bfs([start], n => n === goal, n => {
          const next = this.vehNbr(n,mode).filter(j => !blocked.has(j));
          return publicTaken ? next.filter(j => !publicTaken.has(j)) : next;
        }) : null;
        if (!route || held(route, live)) {
          ag.st = 'waitForExit';
          veh.parked = parkedBefore; veh.dest = destBefore; veh.moving = false;
          this.setVehPath(veh,null); return;
        }
        this.emit('exit_unstall', { veh: veh.id, around: stalled.map(v => v.id) });
      }
      this.setVehPath(veh, route);
      return;
    }
    const path = this.bfs([this.idx(Math.floor(veh.x), Math.floor(veh.y))], n=>n===goal, n=>this.vehNbr(n,ag.publicVisit ? publicDrive : ag.gateId));
    if (!path && Gt) { ag.st='waitForExit'; veh.moving=false; veh.path=null; return; }
    this.setVehPath(veh, path || [goal]);
  }
  recordExperience(ag) {
    if (ag.recorded || ag.kind !== 'cust') return; ag.recorded = true;
    const s = this.s, e = ag.exp, u = ag.unit && s.objects[ag.unit];
    // Observational only: the existing once-per-visit guard above prevents
    // duplicated settlements when an exit lane requires retries.
    if(u&&s.livingPlan){
      const rec=s.livingPlan.alternatives.flatMap(a=>a.orders).find(r=>r.id===u.order);
      if(rec){
        const v=rec.visits ||= {count:0,failed:0};
        v.count++;if(ag.failed)v.failed++;
        v.last={day:this.day,walk:e.walk||0,cartWait:e.cart||0,elevatorWait:e.elev||0,noCart:!!e.noCart,dark:!!e.dark,failed:!!ag.failed};
      }
    }
    const dims = {};
    dims.access = clamp(1 - Math.max(0, e.gate - 6) / 40, 0, 1);
    if (u && u.access === 'interior') {
      const cartPen = e.noCart ? 0.35 : clamp(e.cart / 30, 0, 0.3);
      dims.convenience = clamp(1 - cartPen - clamp(e.elev / 60, 0, 0.4) - clamp((e.walk - 20) / 160, 0, 0.25) - clamp(e.door / 25, 0, 0.12) - (e.rain ? 0.08 : 0) - clamp((ag.friction || 0) / 60, 0, 0.1), 0, 1);
    } else if (u) dims.convenience = 1;
    if (e.dirtN) dims.cleanliness = clamp(1.05 - (e.dirt / e.dirtN) * 1.3, 0, 1);
    if (u) dims.security = Math.min(this.unitSecurity(u), e.dark ? 0.45 : 1);
    if (u && u.env === 'climate') { const hv = this.D.hvac[this.D.shellAt[this.idx(u.x, u.y)]]; dims.climate = hv && hv.cap >= hv.load ? 1 : 0.2; }
    if (ag.vt === 'prospect' || e.office > 0) dims.service = clamp(1 - e.office / 60, 0, 1);
    if (u && u.lease && s.leases[u.lease]) dims.value = clamp(1.4 - (s.leases[u.lease].rent / this.marketRent(u)) * 0.6, 0, 1);
    if (u && u.access === 'interior') { // GDD §24 amenities: restroom + fountain in this building
      const sh = this.D.shellAt[this.idx(u.x, u.y)], long = ag.vt === 'movein' || ag.vt === 'moveout' || ag.vt === 'bigaccess';
      const rr = this.objs('restroom').filter((r) => this.amenityWorks(r) && this.D.shellAt[this.idx(r.x, r.y)] === sh).sort((a, b) => (a.dirt || 0) - (b.dirt || 0))[0];
      const fo = this.objs('fountain').some((r) => this.amenityWorks(r) && this.D.shellAt[this.idx(r.x, r.y)] === sh);
      let c;
      if (rr) {
        const used = ag.rrUse != null ? ag.rrUse : long || this.rnd() < 0.15;
        if (used && !ag.rrDone) { rr.dirt = Math.min(1, (rr.dirt || 0) + 0.035); rr.uses = (rr.uses || 0) + 1; }
        c = used && rr.dirt > 0.6 ? 0.5 : 0.95;
        if (used && rr.dirt > 0.6 && this.rnd() < 0.4) this.thought(ag, 'That restroom needs cleaning.', 'bad', {location:{obj:rr.id,building:sh,x:rr.x,y:rr.y,f:rr.f||0}});
      } else { c = long ? 0.55 : 0.78; if (long && this.rnd() < 0.12) this.thought(ag, 'No restroom in this building?', 'bad'); }
      if (fo) c += 0.08;
      dims.comfort = clamp(c, 0, 1);
    }
    if (ag.failed) { dims.access = Math.min(dims.access, 0.2); dims.convenience = Math.min(dims.convenience ?? 1, 0.2); }
    for (const [k, v] of Object.entries(dims)) s.exp[k] = s.exp[k] * 0.93 + v * 0.07;
    const tn = ag.tenant && s.tenants[ag.tenant];
    if (tn) {
      const l=s.leases[tn.lease];
      if(s.tenantExperience===2 && l && s.objects[l.unit]) experience(this,tn,l,dims,'Visit',.18);
      else tn.sat = tn.sat * .82 + visitMean(tn,l,dims) * .18;
      tn.last=dims;
    }
    // a few positive notes so thoughts are not only complaints
    if (u && u.access === 'interior' && ag.elevWaited != null && ag.elevWaited < 6 && this.rnd() < 0.3) this.thought(ag, 'That elevator was quick.', 'good');
  }

  // ============================================================ OFFICE
  officeServerAgents() {
    const s = this.s, h = this.hour;
    return s.agents.filter((a) => {
      if (a.kind !== 'staff' || a.st !== 'office') return false;
      if (a.role === 'clerk') return h >= OFFICE_HOURS[0] && h < OFFICE_HOURS[1] && toMin(this.workRemaining(this.staffOf(a))) >= OFFICE_SERVE_MIN;
      if (a.role !== 'owner') return false;
      const st = this.staffOf(a);
      return toMin(this.workRemaining(st)) >= OFFICE_SERVE_MIN; // CAP-1: enough minutes for one whole service
    }).sort((a, b) => (a.role === 'clerk' ? -1 : 1) - (b.role === 'clerk' ? -1 : 1)); // Clerk takes the desk first, freeing Owner capacity.
  }
  officeServers() { return this.officeServerAgents().length; }
  officeDeskAgents() { // A2: everyone at the desk who can take any checkout (the Owner with at least one minute left)
    const s = this.s, h = this.hour;
    return s.agents.filter((a) => a.kind === 'staff' && a.st === 'office' && (a.role === 'clerk' ? h >= OFFICE_HOURS[0] && h < OFFICE_HOURS[1] && toMin(this.workRemaining(this.staffOf(a))) >= 1 : a.role === 'owner' && toMin(this.workRemaining(this.staffOf(a))) >= 1))
      .sort((a, b) => (a.role === 'clerk' ? -1 : 1) - (b.role === 'clerk' ? -1 : 1));
  }
  consumeOfficeWork(st, minutes = OFFICE_SERVE_MIN, reserved = false) { // CAP-1: whole minutes, no 30-minute minimum
    if (!st || !['owner', 'clerk'].includes(st.role)) return true;
    this.syncStaffWork(st);
    const need = Math.max(1, Math.ceil(Number(minutes) || 0));
    if (toMin(this.workRemaining(st)) < need) return false;
    st.workUsed = fromMin(toMin(st.workUsed) + need);
    st.officeUsed = fromMin(toMin(st.officeUsed) + need);
    if (st.role !== 'owner' || !this.s.today.ownerLocal || !reserved) {
      if (st.role === 'owner') this.recordLocalOwnerWork(need, need);
      recordWorkCategory(this, st.role, 'counter', need);
    }
    return true;
  }
  ownerServing(st) { // CAP-1: the Owner is busy at the counter until the current service ends
    return !!st && this.s.officeQ.some((id) => { const a = this.s.agents.find((x) => x.id === id); return a && a.serveT > 0 && a.serveBy === st.id; });
  }
  serveOffice() {
    const s = this.s;
    const busy = new Set(s.officeQ.map((id) => s.agents.find((x) => x.id === id)).filter((a) => a && a.serveT > 0 && a.serveBy).map((a) => a.serveBy));
    const free = (s.shop ? this.officeDeskAgents() : this.officeServerAgents()).filter((a) => !busy.has(a.sid));
    // A2 Leasing first (default On): prospects before shop-only customers; FIFO within each group
    const order = s.shop && s.shop.leasingFirst !== false ? [...s.officeQ.filter((id) => !s.agents.find((x) => x.id === id)?.retail), ...s.officeQ.filter((id) => s.agents.find((x) => x.id === id)?.retail)] : [...s.officeQ];
    for (const id of order) {
      if (!free.length) break;
      const a = s.agents.find((x) => x.id === id);
      if (!a || a.serveT > 0) continue;
      const p = a.rco || (a.retail ? a.rco = planShopper(this, a) : null);
      const minutes = a.serveResume || (p ? p.minutes : OFFICE_SERVE_MIN);
      if (!minutes) { a.rco = null; s.officeQ = s.officeQ.filter((x) => x !== a.id); a.hidden = false; shopperLeaveWithNothing(this, a, p); this.goToVehicle(a); continue; }
      const index = free.findIndex(server => toMin(this.workRemaining(this.staffOf(server))) >= minutes);
      if (index < 0) continue;
      const server = free.splice(index, 1)[0], st = this.staffOf(server);
      if (!this.consumeOfficeWork(st, minutes, true)) continue;
      a.serveT = minutes; a.serveBy = st && st.id || null;
      if (this.companyOwner) a.serveWorkDay = this.day;
      if (a.serveResume && p) a.checkoutSegment = minutes;
      delete a.serveResume;
    }
  }

  // ============================================================ ELEVATORS
  joinElevator(ag, el, destF) {
    if(ag.elev===el.id&&(ag.inElev||el.q.some(q=>q.includes(ag.id))))return;
    if(ag.elev)this.leaveElevator(ag);
    ag.prevSt = ag.st; ag.st = 'elev'; ag.elev = el.id; ag.elevDest = destF; ag.elevT0 = ag.elevQueuedAt??this.s.t;delete ag.elevQueuedAt;
    if (!el.q[ag.f].includes(ag.id)) el.q[ag.f].push(ag.id);
  }
  leaveElevator(ag) {
    if (!ag.elev) return; const el = this.s.objects[ag.elev]; ag.elev = null; ag.inElev = false;
    if (!el) return; el.q = el.q.map((q) => q.filter((x) => x !== ag.id)); el.riders = el.riders.filter((r) => r.a !== ag.id);
  }
  rescueElevatorRiders(el, agent) {
    if (!el.riders.length) { delete el.rescueAt; return; }
    // Emergency service clears the occupied cab on backup power. It never
    // boards new riders or restores ordinary service to the failed equipment.
    el.rescueAt ??= this.s.t + 10;
    if (this.s.t < el.rescueAt) return;
    const dest = el.riders[0].dest;
    const delta = dest - el.pos;
    el.pos = Math.abs(delta) <= .100000001 ? dest : el.pos + Math.sign(delta) * .1;
    const arrived = el.pos === dest;
    for (const r of el.riders) {
      const a = agent(r.a);
      if (!a) continue;
      a.f = Math.round(el.pos); a.x = el.x + .5; a.y = el.y + .5;
      const cart = a.cart && this.cartById(a.cart);
      if (cart) { cart.f = a.f; cart.x = a.x; cart.y = a.y; }
      if (arrived && r.dest === dest) {
        a.inElev = false; a.elev = null; a.st = a.prevSt; a.pi++;
      }
    }
    if (arrived) {
      el.riders = el.riders.filter(r => r.dest !== dest);
      el.tgt = null; el.door = 3;
      this.emit('elevator', { x: el.x, y: el.y, f: dest, obj: el.id });
    }
  }
  updateElevator(el) {
    const s = this.s; if (el.cstate !== 'operating') return;
    const agent = (id) => s.agents.find((a) => a.id === id);
    for (const q of el.q) for (const id of q) { const a = agent(id); if (a) { a.exp && a.exp.elev++; } }
    if(el.dispatchMode==='sweep-v1')for(const id of el.q.flat()){
      const a=agent(id);if(!a||!a.path||a.inElev||(this.works(el)&&s.t-a.elevT0<120))continue;
      const goal=this.unnode(a.path.at(-1)),from=this.node(a.f,Math.floor(a.x),Math.floor(a.y)),to=this.node(goal.f,goal.x,goal.y);
      const path=freightPath(this,from,to,a);if(!path)continue;
      const crossing=path.find((n,k)=>k>0&&this.unnode(n).f!==this.unnode(path[k-1]).f);
      if(crossing!=null&&this.D.elevAt[crossing%(s.W*s.H)]!==el.id){const t=a.elevT0;this.leaveElevator(a);a.st=a.prevSt;a.path=path;a.pi=0;a.elevQueuedAt=t;}
    }
    if (!this.works(el)) {
      // people without carts give up on the elevator and take the stairs if the building has them
      if (s.t % 3 === 0) for (const q of el.q) for (const id of [...q]) {
        const a = agent(id); if (!a || a.cart || s.t - a.elevT0 < 4 || !a.path) continue;
        const tgt = this.unnode(a.path[a.path.length - 1]), saved = [a.path, a.pi];
        if (this.goTo(a, tgt.f, tgt.x, tgt.y)) { this.leaveElevator(a); a.st = a.prevSt; if (a.kind === 'cust') this.thought(a, 'Taking the stairs instead.', 'neutral'); }
        else { a.path = saved[0]; a.pi = saved[1]; }
      }
      for (const q of el.q) for (const id of q) { const a = agent(id); if (a && a.kind === 'cust' && s.t - a.elevT0 === 5) { this.thought(a, el.unpowered ? 'The elevator has no power.' : 'The elevator is out of service.', 'bad'); } }
      const occupied = el.riders.length > 0;
      if ((occupied || el.q.some(q => q.length)) && !el.convoed) {
        el.convoed = true;
        if (powerOnly(el)) this.convo({ key: 'elev' + el.id, who: 'Tenant', text: (occupied ? 'Emergency elevator service is clearing the occupied cab. ' : "I've been waiting forever for the elevator. ") + 'The elevator has no power: ' + powerText(this) + ' A vendor cannot fix this; add electrical service or reduce loads.', sev: 'critical', obj: el.id, actions: [{ label: 'Dismiss' }] }); // MG-HUB-4: power, not a breakdown
        else { this.ensureRepairTask(el);
        const t = s.tasks.find((x) => x.obj === el.id);
        this.convo({ key: 'elev' + el.id, who: 'Tenant', text: occupied ? 'Emergency elevator service is clearing the occupied cab. Arrange repairs to restore service.' : "I've been waiting forever for the elevator.", sev: 'critical', obj: el.id,
          actions: [{ label: 'Call elevator vendor ($650)', action: { type: 'callVendor', task: t && t.id } }, { label: 'Dismiss' }] }); }
      }
      this.rescueElevatorRiders(el, agent);
      return;
    }
    // If regular power or service returns mid-rescue, resume at the rescue
    // destination rather than reversing an occupied cab between landings.
    if (el.rescueAt != null && el.riders.length && Math.abs(el.pos - Math.round(el.pos)) >= 1e-6) {
      el.tgt = el.riders[0].dest;
    }
    delete el.rescueAt;
    el.convoed = false;
    if(el.serviceTestUntil>s.t)return;
    if(el.dispatchMode==='sweep-v1'){const aboard=new Set(el.riders.map(r=>r.a));sweepElevator(this,el);for(const r of el.riders)if(!aboard.has(r.a)){const a=agent(r.a);if(a&&Number.isFinite(a.elevWaited))this.noteLiftWait(a.elevWaited);}return;} // GV-02: record each sweep-v1 boarding
    for (const r of el.riders) { const a = agent(r.a); if (a) { a.inElev = true; a.f = Math.round(el.pos); a.x = el.x + 0.5; a.y = el.y + 0.5; if (a.cart) { const c = this.cartById(a.cart); if (c) { c.f = a.f; c.x = a.x; c.y = a.y; } } } }
    if (el.door > 0) { el.door--; return; }
    const atFloor = Math.abs(el.pos - Math.round(el.pos)) < 1e-6; const fl = Math.round(el.pos);
    if (atFloor && (el.tgt === null || el.tgt === fl)) {
      let changed = false;
      for (const r of [...el.riders]) if (r.dest === fl) {
        const a = agent(r.a); el.riders = el.riders.filter((x) => x !== r); changed = true;
        if (a) { a.inElev = false; a.elev = null; a.f = fl; a.st = a.prevSt; a.pi++; }
      }
      const q = el.q[fl];
      while (q.length) {
        const a = agent(q[0]); if (!a) { q.shift(); continue; }
        const used = el.riders.reduce((acc, r) => acc + r.slots, 0), slots = a.cart ? 2 : 1;
        if (used + slots > el.cap) break;
        q.shift(); el.riders.push({ a: a.id, dest: a.elevDest, slots }); changed = true;
        const w = s.t - a.elevT0; a.elevWaited = w; el.avgWait = (el.avgWait || 0) * 0.85 + w * 0.15; el.lastBoardT = s.t; this.noteLiftWait(w); // GV-02
        if (a.kind === 'cust' && w > 40) this.thought(a, "I've been waiting forever for the elevator.", 'bad');
        a.inElev = true; this.wear(el, 0.0022); el.trips++;
      }
      if (changed) { el.door = 3; this.emit('elevator', { x: el.x, y: el.y, f: fl, obj: el.id }); }
      el.tgt = null;
      const other = el.riders.find((r) => r.dest !== fl);
      if (other) el.tgt = other.dest;
      else { for (let g = 0; g < el.q.length; g++) if (g !== fl && el.q[g].length) { el.tgt = g; break; } }
      if (el.tgt !== null) this.emit('elevator_move', { obj: el.id });
    }
    if (el.tgt !== null && el.door === 0) {
      const dir = Math.sign(el.tgt - el.pos); el.pos += dir / 10;
      if ((dir > 0 && el.pos >= el.tgt) || (dir < 0 && el.pos <= el.tgt)) { el.pos = el.tgt; }
    }
  }

  // ============================================================ STAFF + TASKS
  beginOwnerWorkTracking(source) {
    const s = this.s, { today, days } = s;
    // A day already in progress has no complete local measurement. Older portfolio
    // saves also cannot distinguish converted bookings from observed work.
    const partial = source !== 'new';
    if (today.ownerLocal) {
      if (s.ownerWorkObservedFrom == null) {
        s.ownerWorkObservedFrom = this.day + 1;
        today.ownerLocal.partial = true;
      }
      return;
    }
    s.ownerWorkObservedFrom ??= this.day + Number(partial);
    today.ownerLocal = { minutes: 0, counter: 0, afterHours: 0, partial };
    if (source === 'new') return;
    const owner = this.s.staff.find(st => st.role === 'owner');
    if (owner?.workDay === this.day) {
      for (const a of this.s.agents) {
        if (a.serveBy === owner.id && a.serveT > 0) a.serveWorkDay ??= this.day;
      }
      const reserved = Math.min(toMin(owner.officeUsed), this.ownerCounterReserved(owner));
      if (reserved) recordWorkCategory(this, 'owner', 'counter', -reserved);
    }
    if (source !== 'single') return;
    // Single-site history recorded capacity booked, including queued work.
    for (const d of days) if (d.workMeasured) d.companyOwnerBooked = toMin(d.ownerUsed);
  }
  // Report minutes where the work happened. Staff workUsed remains the shared budget, including bookings.
  recordLocalOwnerWork(minutes, counter = 0, afterHours = 0) {
    const local = this.s.today.ownerLocal;
    if (local) {
      local.minutes += minutes;
      local.counter += counter;
      local.afterHours += afterHours;
    }
  }
  taskWorkReserved(st) {
    return this.s.tasks.reduce((total, t) => {
      if (t.workBooked !== st.id || t.workBookedDay !== this.day) return total;
      const reserved = t.workBookedProg != null ?
        toMin(t.workHours) - Math.round(((t.prog || 0) - t.workBookedProg) * t.total) :
        Math.round(toMin(t.workHours) * (1 - (t.prog || 0)));
      return total + Math.max(0, reserved);
    }, 0);
  }
  ownerCounterReserved(st) {
    return this.s.agents.reduce((total, a) => total +
      (a.serveBy === st.id && a.serveWorkDay === this.day ? Math.max(0, a.serveT || 0) : 0), 0);
  }
  detachCompanyOwner() {
    const s = this.s, owner = s.staff.find(st => st.role === 'owner');
    if (!owner) return null;
    this.syncStaffWork(owner);
    for (const t of s.tasks) {
      if (t.assigned === owner.id && t.mg01Claim) this.act_mg01Leave({ token: t.mg01Claim.token });
      if (t.assigned === owner.id && t.hubClaim) (t.hubClaim.id === 'MG-02' ? this.act_hubLockLeave({ token: t.hubClaim.token }) : ['MG-07', 'MG-08', 'MG-09'].includes(t.hubClaim.id) ? this.act_hubMaintLeave({ token: t.hubClaim.token }) : t.hubClaim.yard ? this.act_yardFinish({ token: t.hubClaim.token, done: [] }) : t.hubClaim.id === 'MG-16' ? this.act_hubRetailLeave({ token: t.hubClaim.token }) : this.act_hubCartLeave({ token: t.hubClaim.token })); // MG-HUB-4: maintenance claims leave through their own activity // MG-HUB-3: each claim leaves through its own activity
      if (t.workBooked === owner.id) {
        if (t.workBookedDay === this.day) {
          const worked = Math.max(0, Math.round(((t.prog || 0) - (t.workBookedProg || 0)) * t.total));
          const unused = Math.max(0, toMin(t.workHours) - worked);
          owner.workUsed = fromMin(Math.max(0, toMin(owner.workUsed) - unused));
          if (worked && RETAIL_TASKS.includes(t.type)) recordRetailWork(this, 'owner', t.type === 'retail_receive' ? 'receive' : 'restock', worked);
          else if (worked) recordTaskMinutes(this, t, 'owner', worked);
        }
        t.workBooked = null; t.workBookedDay = null; delete t.workBookedProg; delete t.planStop;
      }
      if (t.assigned === owner.id) {
        t.assigned = null; t.queued = false;
        if (t.prog) t.resumeRemainder = true;
        if (t.type === 'carts') t.phase = 1;
      }
    }
    for (const id of s.officeQ) {
      const a = s.agents.find(ag => ag.id === id);
      if (!a || a.serveBy !== owner.id || !(a.serveT > 0)) continue;
      if ((a.serveWorkDay ?? this.day) === this.day) {
        const unused = Math.min(a.serveT, toMin(owner.officeUsed));
        owner.officeUsed = fromMin(toMin(owner.officeUsed) - unused);
        owner.workUsed = fromMin(Math.max(0, toMin(owner.workUsed) - unused));
        if (unused && !s.today.ownerLocal) recordWorkCategory(this, 'owner', 'counter', -unused);
      }
      if (a.rco) recordRetailWork(this, 'owner', 'checkout', (a.checkoutSegment ?? a.rco.minutes) - a.serveT);
      a.serveResume = a.serveT; a.serveT = 0; a.serveBy = null; delete a.serveWorkDay;
    }
    for (const ag of s.agents.filter(a => a.kind === 'staff' && a.role === 'owner')) {
      if (ag.cart) this.dropCart(ag);
      this.leaveElevator(ag);
    }
    s.agents = s.agents.filter(a => a.kind !== 'staff' || a.role !== 'owner');
    s.staff = s.staff.filter(st => st !== owner);
    return owner;
  }
  installCompanyOwner(owner) {
    const st = { ...owner, id: this.id() };
    this.s.staff.push(st);
    if (this.objs('office').some(o => o.cstate === 'operating')) this.spawnStaffAgent(st);
  }
  taskHours(t) {
    if (t?.resumeRemainder) return fromMin(Math.max(1, Math.round(t.total * (1 - t.prog))));
    const mins = Math.max(1, Number(t && (t.total || t.work)) || 60);
    return Math.max(0.5, Math.ceil(mins / 30) / 2); // clear half-hour blocks
  }
  syncStaffWork(st) {
    if (!st || !ROLES[st.role] || !this.workCapacity(st)) return;
    if (st.workDay !== this.day) { st.workDay = this.day; st.workUsed = 0; st.officeUsed = 0; }
  }
  workCapacity(st) { const base = st && ROLES[st.role] ? (ROLES[st.role].workHours || DELEGATED_HOURS[st.role] || 0) : 0; return base ? base + lgCrewHours(this, st) : 0; }
  workRemaining(st) {
    const cap = this.workCapacity(st); if (!cap) return 0;
    this.syncStaffWork(st);
    return fromMin(Math.max(0, toMin(cap) - toMin(st.workUsed))); // CAP-1: exact to the minute, never rounded up
  }
  // The same figure for screens and readings: it never touches the saved day counters.
  workLeft(st) { const cap = this.workCapacity(st); return cap ? fromMin(Math.max(0, toMin(cap) - (st.workDay === this.day ? toMin(st.workUsed) : 0))) : 0; }
  reserveTaskWork(st, t) {
    const cap = this.workCapacity(st); if (!cap) return true;
    this.syncStaffWork(st);
    if (t.workBooked === st.id && t.workBookedDay === this.day) return true;
    const need = this.taskHours(t); // task durations and booked blocks are unchanged by CAP-1
    if (toMin(this.workRemaining(st)) < toMin(need)) return false;
    st.workUsed = fromMin(toMin(st.workUsed) + toMin(need));
    t.workHours = need; t.workBooked = st.id; t.workBookedDay = this.day;
    if (this.companyOwner || t.resumeRemainder) t.workBookedProg = t.prog || 0;
    return true;
  }
  refundTaskWork(st, t) {
    if (!st || !t || t.workBooked !== st.id) return;
    if (t.workBookedDay === this.day) {
      this.syncStaffWork(st);
      st.workUsed = fromMin(Math.max(0, toMin(st.workUsed) - toMin(t.workHours || this.taskHours(t))));
    }
    t.workBooked = null; t.workBookedDay = null;
  }
  spawnStaffAgent(st) {
    const s = this.s, office = this.objs('office')[0];
    const ag = { id: this.id(), kind: 'staff', sid: st.id, role: st.role, st: 'office', hidden: true, f: 0, x: office ? staffLanding(office).x + 0.5 : 5, y: office ? staffLanding(office).y + 0.5 : 5, task: null, queue: [], path: null, pi: 0, exp: { walk: 0, dirt: 0, dirtN: 0, door: 0, elev: 0 }, look: st.id * 7919 };
    s.agents.push(ag); return ag;
  }
  staffOf(ag) { return this.s.staff.find((x) => x.id === ag.sid); }
  addTask(t) {
    const s = this.s;
    if (s.tasks.some((x) => x.type === t.type && x.obj != null && x.obj === t.obj)) return null;
    const task = { id: this.id(), created: s.t, pri: 0, assigned: null, total: t.work, prog: 0, ...t };
    s.tasks.push(task); this.emit('task_new', { task: task.id, pri: task.pri }); return task;
  }
  ensureRepairTask(o) {
    const complex = o.type === 'elevator' || o.type === 'hvac';
    const kind = { light: 'repair_light', camera: 'repair_camera', hvac: 'repair_hvac', elevator: 'repair_elevator', door: 'repair_door', gate: 'repair_keypad', fountain: 'repair_fountain' }[o.type] || 'repair_light';
    let t = this.s.tasks.find((x) => x.obj === o.id && (x.type === 'repair' || x.type === 'pm'));
    if (!t) t = this.addTask({ type: 'repair', need: complex ? 'repair_complex' : 'repair_simple', obj: o.id, label: `Repair ${this.objName(o)}`, work: WORK[kind], pri: o.cond < 0.2 ? 2 : 0 });
    else if (o.cond < 0.2) t.pri = Math.max(t.pri, 2);
    return t;
  }
  act_ownerTaskFor(a) { const o = this.s.objects[a.obj]; if (!o) return { ok: false }; const t = this.ensureRepairTask(o); return this.act_ownerTask({ task: t.id, forceOwner: a.forceOwner }); }
  act_ownerRoom(a) {
    const o = this.s.objects[a.obj]; if (!o || o.type !== 'restroom') return { ok: false };
    let t = this.s.tasks.find((x) => x.type === 'cleanroom' && x.obj === o.id);
    if (!t) t = this.addTask({ type: 'cleanroom', need: 'clean', obj: o.id, label: 'Clean restroom', work: WORK.clean_restroom });
    return t ? this.act_ownerTask({ task: t.id, forceOwner: a.forceOwner }) : { ok: false };
  }
  act_ownerClean(a) {
    const x = Math.floor(Number(a.x)), y = Math.floor(Number(a.y)), f = Math.floor(Number(a.f) || 0); // validate: a bad cell used to crash every later tick
    if (!this.inb(x, y) || f < 0 || f >= this.s.dirt.length) return { ok: false, msg: 'Nothing to clean there' };
    a = { ...a, x, y, f };
    const t = this.addTask({ type: 'clean', need: 'clean', obj: null, f: a.f, x: a.x, y: a.y, label: 'Clean ' + (this.D.shellAt[this.idx(a.x, a.y)] ? 'hallway' : 'loading area'), work: WORK.clean });
    return t ? this.act_ownerTask({ task: t.id, forceOwner: a.forceOwner }) : { ok: false };
  }
  generateTasks() {
    const s = this.s, D = this.D;
    const hasTech = s.staff.some((x) => x.role === 'tech'), walks = this.walkDetection();
    for (const o of Object.values(s.objects)) {
      if (o.cstate !== 'operating') continue;
      if (o.type === 'restroom' && (o.dirt || 0) > 0.55 && !walks) this.addTask({ type: 'cleanroom', need: 'clean', obj: o.id, label: 'Clean restroom', work: WORK.clean_restroom, pri: o.dirt > 0.8 ? 1 : 0 });
      if (['light', 'camera', 'hvac', 'elevator', 'gate', 'fountain'].includes(o.type) || (o.type === 'door' && o.kind === 'auto')) {
        if (o.cond < 0.45) { if (!walks || o.cond < 0.2) this.ensureRepairTask(o); } // OCS-07B P-10: faults stay immediate
        else if (s.policies.preventive && hasTech && o.cond < 0.68 && !s.tasks.some((x) => x.obj === o.id)) this.addTask({ type: 'pm', need: 'repair_simple', obj: o.id, label: `Preventive service: ${this.objName(o)}`, work: WORK.pm });
      }
    }
    for (const c of s.carts) {
      const worn = c.st === 'damaged' || (c.st === 'corral' && c.cond < 0.2); // worn-out carts returned to a corral used to sit there unusable forever
      if ((c.st === 'stranded' && s.t - c.since > 45) || worn) {
        if (!s.tasks.some((t) => t.type === 'carts' && t.cart === c.id)) this.addTask({ type: 'carts', need: 'carts', cart: c.id, obj: 'cart' + c.id, label: worn ? 'Repair damaged cart' : `Recover cart${c.f > 0 ? ' from Floor ' + (c.f + 1) : ''}`, work: worn ? 45 : WORK.carts, phase: 1 });
      }
    }
    const WH = s.W * s.H;
    if (!walks) for (let f = 0; f < s.dirt.length; f++) for (let i = 0; i < WH; i++) { // OCS-07B: with walks, dirt is found on the walk
      if (s.dirt[f][i] < 0.55) continue;
      const x = i % s.W, y = (i / s.W) | 0;
      if (s.tasks.some((t) => t.type === 'clean' && t.f === f && Math.abs(t.x - x) + Math.abs(t.y - y) < 6)) continue;
      this.addTask({ type: 'clean', need: 'clean', obj: null, f, x, y, label: 'Clean ' + (D.shellAt[i] ? (f > 0 ? `Floor ${f+1} hallway` : 'hallway') : 'loading area'), work: WORK.clean });
    }
    for (const t of s.tasks) if (t.unreachable != null && (s.objects[t.obj]?.type === 'light' || s.t - t.unreachable > 120)) t.unreachable = null;
  }
  taskCell(t, worker = null) {
    const s = this.s, D = this.D;
    const walkNear = (f, x, y) => {
      if (this.inb(x, y) && D.walk[f][this.idx(x, y)]) return { f, x, y };
      for (const [dx, dy] of DIRS) if (this.inb(x + dx, y + dy) && D.walk[f][this.idx(x + dx, y + dy)]) return { f, x: x + dx, y: y + dy };
      for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (this.inb(x + dx, y + dy) && D.walk[f][this.idx(x + dx, y + dy)]) return { f, x: x + dx, y: y + dy };
      return null;
    };
    if (t.type === 'makeready' || t.type === 'lockout' || (t.type === 'repair' && t.rollup)) { const u = s.objects[t.obj]; if (!u) return null; const fr = this.unitFront(u).find((c) => D.walk[u.f || 0][this.idx(c.x, c.y)]); return fr ? { f: u.f || 0, ...fr } : null; }
    if (t.type === 'clean') return walkNear(t.f, t.x, t.y);
    if (RETAIL_TASKS.includes(t.type)) return retailTaskCell(this, t);
    if (t.type === 'carts') {
      const c = this.cartById(t.cart); if (!c) return null;
      if (t.phase === 1) return c.st === 'damaged' && c.corral ? walkNear(c.f, Math.floor(c.x), Math.floor(c.y)) : walkNear(c.f, Math.floor(c.x), Math.floor(c.y));
      const home = s.objects[c.home] && s.objects[c.home].cstate === 'operating' ? s.objects[c.home] : this.objs('corral')[0];
      return home ? walkNear(home.f || 0, home.x, home.y) : null;
    }
    const o = s.objects[t.obj]; if (!o) return null;
    if (o.type === 'light' || o.type === 'camera' && o.mount) {
      // Light placement must not create permanently unserviceable equipment.
      // Work at the nearest reachable service point; other assets keep local access rules.
      const office=this.objs('office').find(o=>o.cstate==='operating');
      const origin=worker&&!worker.hidden?worker:office?{f:0,x:staffLanding(office,o).x,y:staffLanding(office,o).y}:worker;
      if(!origin)return null;
      const reach=this.distField([this.node(origin.f||0,Math.floor(origin.x),Math.floor(origin.y))],n=>this.pedNbr(n,worker));
      let best=null,score=Infinity;
      for(const n of reach.keys()){
        const c=this.unnode(n);if(!D.walk[c.f]?.[c.i])continue;
        const value=(c.x-o.x)**2+(c.y-o.y)**2+Math.abs(c.f-(o.f||0))*(s.W*s.W+s.H*s.H+1);
        if(value<score){best={f:c.f,x:c.x,y:c.y};score=value;}
      }
      return best;
    }
    if (o.type === 'gate' && s.secure) { const c = gateGeom(s,o)[0].middle; return walkNear(0,c.x,c.y); }
    if (o.type === 'gate') return recessed(s,o) ? walkNear(0,this.frontage().desc.gate.serviceX,o.y) : walkNear(0,o.x,o.y);
    if (o.type === 'hvac') { for (const [dx, dy] of DIRS) { const r = walkNear(0, o.x + dx, o.y + dy); if (r) return r; } return null; }
    if (o.type === 'elevator') return walkNear(0, o.x, o.y);
    if (o.type === 'door') return walkNear(0, o.x, o.y);
    return walkNear(o.f || 0, o.x, o.y);
  }
  startTask(ag, t) {
    const st = this.staffOf(ag);
    if (!this.reserveTaskWork(st, t)) return false;
    const c = this.taskCell(t, ag);
    if (ag.hidden) {
      const landing=staffLanding(this.objs('office')[0],c);
      if (landing) { ag.f=0; ag.x=landing.x+.5; ag.y=landing.y+.5; }
    }
    if (!c || !this.goTo(ag, c.f, c.x, c.y)) { this.refundTaskWork(st, t); t.unreachable = this.s.t; t.assigned = null; t.queued = false; ag.task = null; this.emit('refuse'); return false; }
    ag.task = t.id; t.assigned = ag.sid; ag.st = 'walk'; ag.hidden = false;
    this.emit('task_start', { task: t.id });
    return true;
  }
  releaseTask(ag) { const t = this.s.tasks.find((x) => x.id === ag.task); if (t) { if (t.planStop != null) planCleared(this, t); if (!t.prog) this.refundTaskWork(this.staffOf(ag), t); t.assigned = null; t.queued = false; } ag.task = null; }
  // OCS-07B: degraded equipment and dirt are found by property walks, except in Creative and the tutorial
  walkDetection() { const s = this.s; return !s.creative && !(s.tut?.on && !s.tut.done); }
  onShift() { const h = this.hour; return h >= 7 && h < 20; } // staff day shift (GDD §29)
  ownerMayAutoWork() { // Owner handles chores on their own when the office is quiet (after the tutorial)
    const s = this.s;
    if (!s.policies.ownerChores || (s.tut && s.tut.on && !s.tut.done)) return false;
    return this.ownerQuiet();
  }
  ownerQuiet() { // office hours, nobody queued, and nobody on site who may need the counter
    const s = this.s, h = this.hour;
    if (h < OFFICE_HOURS[0] || h >= OFFICE_HOURS[1] - 0.5) return false;
    if (s.officeQ.length) return false;
    if (s.staff.some((x) => x.role === 'clerk') ) return true;
    return !s.agents.some((a) => a.kind === 'cust' && a.vt === 'prospect');
  }
  ownerAutoRepairCovered(t) {
    // Durable eligibility, not readiness this minute: office demand, hours and used capacity may delay work.
    // Shared with reserve waiting so a valid job can wait for the scheduler without an owner decision.
    const s = this.s, owner = s.staff.find(st => st.role === 'owner');
    return !!(t && t.type === 'repair' && t.need === 'repair_simple' && !t.vendor && t.unreachable == null &&
      s.policies.ownerChores && !(s.tut?.on && !s.tut.done) && owner &&
      this.taskHours(t) <= this.workCapacity(owner) &&
      this.objs('office').some(o => o.cstate === 'operating') &&
      s.agents.some(a => a.kind === 'staff' && a.sid === owner.id && a.role === 'owner'));
  }
  staffForTask(t) {
    if (!t || t.vendor || t.unreachable != null || !this.onShift()) return null;
    if (t.need === 'carts' && !this.s.policies.porterCarts) return null;
    const need = this.taskHours(t);
    const rows = this.s.staff
      .filter((st) => st.role !== 'owner' && st.role !== 'clerk' && ROLES[st.role] && this.roleCan(st.role, t) && this.workRemaining(st) + 1e-9 >= need)
      .map((st) => ({ st, ag: this.s.agents.find((a) => a.sid === st.id) }))
      .filter((x) => x.ag)
      .sort((a, b) => {
        const aBusy = a.ag.task || (a.ag.queue && a.ag.queue.length) ? 1 : 0;
        const bBusy = b.ag.task || (b.ag.queue && b.ag.queue.length) ? 1 : 0;
        return aBusy - bBusy || this.workRemaining(b.st) - this.workRemaining(a.st) || a.st.id - b.st.id;
      });
    return rows.length ? rows[0] : null;
  }
  assignStaffFirst(t) {
    if (!t || t.assigned || t.vendor) return null;
    const row = this.staffForTask(t); if (!row) return null;
    const { st, ag } = row;
    const probe = { ...ag };
    const cell=this.taskCell(t,probe);
    if (probe.hidden) {
      const landing=staffLanding(this.objs('office')[0],cell);
      if (landing) { probe.f=0; probe.x=landing.x+.5; probe.y=landing.y+.5; }
    }
    if (!cell || !this.goTo(probe, cell.f, cell.x, cell.y)) { t.unreachable = this.s.t; return null; }
    if (ag.task || (ag.queue && ag.queue.length)) {
      if (!this.reserveTaskWork(st, t)) return null;
      ag.queue ||= [];
      if (!ag.queue.includes(t.id)) ag.queue.push(t.id);
      t.assigned = st.id; t.queued = true;
      return st;
    }
    return this.startTask(ag, t) ? st : null;
  }
  staffCanCover(t) { return !!this.staffForTask(t); }
  rebalanceOwnerQueue() {
    const owner = this.s.staff.find((x) => x.role === 'owner');
    const ag = owner && this.s.agents.find((x) => x.sid === owner.id);
    if (!owner || !ag || !ag.queue || !ag.queue.length) return;
    for (const id of [...ag.queue]) {
      const t = this.s.tasks.find((x) => x.id === id);
      if (!t || t.prog || t.ownerOverride || t.assigned !== owner.id || !t.queued || ag.task === t.id) continue;
      if (!this.staffForTask(t)) continue;
      const booking = { workBooked: t.workBooked, workBookedDay: t.workBookedDay, workHours: t.workHours };
      this.syncStaffWork(owner); const used = owner.workUsed;
      this.refundTaskWork(owner, t); t.assigned = null; t.queued = false;
      if (this.assignStaffFirst(t)) ag.queue = ag.queue.filter((x) => x !== id);
      else { owner.workUsed = used; Object.assign(t, booking, { assigned: owner.id, queued: true }); }
    }
  }
  // Who may do a job: the role lists in data.js, plus the retail eligibility in retail.js (A4, CAP-3).
  roleCan(role, t) { return !!(t && ((ROLES[role]?.can || []).includes(t.need) || retailRoleCan(role, t) || lostKeyRoleCan(role, t))); }
  // A4 CAP-3: counter first. A Clerk at the desk takes retail jobs only while nobody waits at the counter.
  counterWaiting() { return this.s.officeQ.some((id) => { const a = this.s.agents.find((x) => x.id === id); return a && !(a.serveT > 0); }); }
  clerkMayRetail() {
    const h = this.hour;
    return h >= OFFICE_HOURS[0] && h < OFFICE_HOURS[1] - 0.5 && !this.counterWaiting() &&
      !this.s.convos.some(c => c.staffHandling === 'Clerk' && this.convoAge(c) >= 15) &&
      !(this.s.tut?.on && !this.s.tut.done);
  }
  clerkOnDuty() { const h = this.hour; return h >= OFFICE_HOURS[0] && h < OFFICE_HOURS[1] && this.s.agents.some((a) => a.kind === 'staff' && a.role === 'clerk'); }
  pickTask(ag, ownerAuto = false, retailOnly = false) {
    const s = this.s, st = this.staffOf(ag);
    const left = this.workCapacity(st) ? this.workRemaining(st) : Infinity;
    const ownerRetailSkip = (t) => ownerAuto && RETAIL_TASKS.includes(t.type) && ((t.type === 'retail_restock' && s.shop?.ownerRestock === false) || (this.clerkOnDuty() && s.t - t.created < RETAIL.work.clerkFirst)); // CAP-5 toggle; the Clerk's first refusal
    const cands = s.tasks.filter((t) => !t.assigned && !t.vendor && !t.unreachable && this.roleCan(ag.role, t) && (!retailOnly || RETAIL_TASKS.includes(t.type)) && !ownerRetailSkip(t) && this.taskHours(t) <= left && (t.need !== 'carts' || s.policies.porterCarts || ownerAuto) && (!ownerAuto || ((t.need !== 'office' && (!t.need.startsWith('repair') || this.ownerAutoRepairCovered(t))) && !this.staffCanCover(t))))
      .sort((a, b) => (b.pri - a.pri) || (a.created - b.created));
    // Give wet-day courts a head start of at most 30 minutes within the
    // same cleaning priority. Leave non-cleaning slots and manual orders alone.
    if(s.weather==='rain' && this.D.courtCells?.size && cands.length>1){
      const rank=t=>t.created-(t.f===0&&this.D.courtCells.has(this.idx(t.x,t.y))?30:0);
      const clean=cands.filter(t=>t.type==='clean').sort((a,b)=>b.pri-a.pri||rank(a)-rank(b));
      let j=0;
      for(let i=0;i<cands.length;i++)if(cands[i].type==='clean')cands[i]=clean[j++];
    }
    // Keep cart recovery local when jobs are equally urgent and recently
    // created. Older work cannot be indefinitely leapfrogged. No effect on
    // assigned work, work-hour accounting or manual owner orders.
    if(!ag.hidden&&Number.isFinite(ag.x)&&Number.isFinite(ag.y)&&this.objs('corral').length>1){
      const recover=cands.filter(t=>t.type==='carts'&&t.phase===1);
      if(recover.length>1){
        const first=recover[0],near=recover.filter(t=>t.pri===first.pri&&t.created<=first.created+20);
        if(near.length>1){
          const prior=this.navCart;let field;
          try{this.navCart=false;field=this.distField([this.node(ag.f||0,Math.floor(ag.x),Math.floor(ag.y))],n=>this.pedNbr(n,ag));}
          finally{this.navCart=prior;}
          const rank=t=>{const cell=this.taskCell(t,ag);return cell?field.get(this.node(cell.f,cell.x,cell.y))??Infinity:Infinity;};
          const ranked=near.map(t=>({t,d:rank(t)})).sort((a,b)=>a.d-b.d||a.t.created-b.t.created);
          const set=new Set(near);let j=0;
          for(let i=0;i<cands.length;i++)if(set.has(cands[i]))cands[i]=ranked[j++].t;
        }
      }
    }
    for (const t of cands) {
      // Hired hands get first refusal before the Owner leaves the desk for automatic chores.
      if (ownerAuto && this.taskDelegation(t)?.status === 'available') continue;
      if (this.startTask(ag, t)) return true;
    }
    return false;
  }
  updateStaff(ag) {
    const s = this.s; const WS = ag.cart ? 0.19 : 0.24;
    if (ag.role === 'owner') this.rebalanceOwnerQueue();
    const t = ag.task && s.tasks.find((x) => x.id === ag.task);
    if (!t && (ag.task || ag.st === 'walk' || ag.st === 'work')) { ag.task = null; if (ag.st === 'walk' || ag.st === 'work') ag.st = 'idle'; if (ag.cart) this.dropCart(ag); }
    // A4 CAP-3: a Clerk on a retail job goes back to the counter when a customer waits; progress is kept (OCS-05).
    if (t && ag.role === 'clerk' && RETAIL_TASKS.includes(t.type) && (ag.st === 'walk' || ag.st === 'work') && this.counterWaiting()) { this.releaseTask(ag); ag.st = 'idle'; }
    switch (ag.st) {
      case 'office': case 'idle': {
        const serving = ag.role === 'owner' && this.ownerServing(this.staffOf(ag)); // CAP-1: no field work while serving
        if (!serving && ag.queue && ag.queue.length && (ag.role === 'owner' || this.onShift())) {
          const nt = s.tasks.find((x) => x.id === ag.queue[0]);
          if (!nt || nt.assigned !== ag.sid) ag.queue.shift();
          else if (this.reserveTaskWork(this.staffOf(ag), nt)) {
            ag.queue.shift(); nt.queued = false; if (this.startTask(ag, nt)) break;
          }
        }
        if (ag.role !== 'owner' && ag.role !== 'clerk' && s.t % 5 === 0 && this.onShift() && this.pickTask(ag)) break;
        if (ag.role === 'clerk' && ag.st === 'office' && s.t % 5 === 0 && s.shop && this.clerkMayRetail() && !this.ownerServing(this.staffOf(ag)) && this.pickTask(ag, false, true)) break; // never while serving
        if (ag.role === 'owner' && !serving && s.ownerPlan && s.t % 10 === 0 && !ag.queue?.length && planTick(this, ag)) break;
        if (ag.role === 'owner' && !serving && s.t % 10 === 0 && this.ownerMayAutoWork() && this.pickTask(ag, true)) break;
        if (ag.st === 'idle') {
          const landing=staffLanding(this.objs('office')[0],ag,this.frontage());
          if (landing && this.goTo(ag,0,landing.x,landing.y)) ag.st='home';
          else if (!this.frontage()) ag.st='office';
        }
        break;
      }
      case 'walk': {
        const r = this.moveAgent(ag, WS);
        if (r === 'done') {
          if (t.type === 'carts' && t.phase === 1) {
            const c = this.cartById(t.cart);
            if (c) { ag.cart = c.id; c.st = 'inuse'; c.corral = null; this.emit('cart_take', { x: ag.x, y: ag.y, f: ag.f }); }
            t.phase = 2; const dc = this.taskCell(t);
            if (!dc || !this.goTo(ag, dc.f, dc.x, dc.y)) { this.dropCart(ag); this.finishTask(t, ag, true); }
            break;
          }
          ag.st = 'work'; ag.wait = Math.max(1, Math.round(t.total * (1 - t.prog)));
          this.emit('work_start', { kind: t.type, x: ag.x, y: ag.y, f: ag.f, obj: t.obj });
        } else if (r === 'blocked') { this.releaseTask(ag); ag.st = 'idle'; }
        break;
      }
      case 'work': {
        if (this.companyOwner && ag.role === 'owner' && t.workBookedDay !== this.day) {
          t.resumeRemainder = true;
          if (!this.reserveTaskWork(this.staffOf(ag), t)) { this.releaseTask(ag); ag.st = 'idle'; break; }
        }
        if (ag.role === 'owner') this.recordLocalOwnerWork(1);
        ag.wait--; t.prog = clamp(1 - ag.wait / t.total, 0, 1);
        if (s.t % 15 === 0) this.emit('work_tick', { kind: t.type, x: ag.x, y: ag.y, f: ag.f });
        if (planWorked(this, ag, t)) break;
        if (ag.wait <= 0) { this.finishTask(t, ag); ag.st = 'idle'; }
        break;
      }
      case 'home': {
        const r = this.moveAgent(ag, WS);
        if (ag.queue && ag.queue.length && (ag.role === 'owner' || this.onShift())) { ag.st = 'idle'; break; }
        if (s.t % 5 === 0 && (ag.role !== 'owner' ? ag.role !== 'clerk' && this.onShift() : this.ownerMayAutoWork()) && this.pickTask(ag, ag.role === 'owner')) break;
        if (r === 'done' || r === 'blocked') { ag.st = 'office'; ag.hidden = true; }
        break;
      }
      case 'elev': break;
    }
  }
  finishTask(t, ag, aborted = false) {
    const s = this.s;
    const pending = s.tasks.includes(t);
    let completed = false;
    s.tasks = s.tasks.filter((x) => x !== t); if (s.ownerPlan) planCleared(this, t);
    if (ag) {
      ag.task = null;
      if (aborted && (ag.st === 'walk' || ag.st === 'work')) ag.st = 'idle';
    }
    if (aborted) return;
    const o = t.obj != null && s.objects[t.obj];
    if (t.type === 'makeready' && o) { completed = true; o.commercial = 'ready'; this.milestone('first_makeready'); this.emit('rentready', { unit: o.id, x: o.x, y: o.y, f: o.f || 0 }); }
    else if ((t.type === 'repair' || t.type === 'pm') && o) {
      completed = true;
      // choice, not chore: the Owner's quick fix is free but wears out sooner; a Tech or vendor restores it fully
      // MG-HUB-4: an Owner's hands-on preventive service is a quick service too (it used to restore 100%, bypassing the choice)
      const quick = (t.type === 'repair' || (t.type === 'pm' && MAINT.on)) && ag && ag.role === 'owner' && this.pressureOn();
      if (o.type === 'unit') { if (t.rollup) finishDoor(this, t, o, quick); this.milestone('first_repair'); this.emit('repaired', { obj: o.id, x: o.x, y: o.y, f: o.f || 0 }); } else { // MG-HUB-4: a unit's roll-up door
      // remember which units had no customer access, so the next access check can report how many this repair actually restored
      const track = s.companyGoalTracking && pending && t.type === 'repair';
      if (track) {
        const repaired = s.companyRepaired ??= [];
        if (repaired.length < 10 && !repaired.includes(o.id)) repaired.push(o.id);
      }
      const companyBreakdown = track && ['gate','door','elevator'].includes(o.type) &&
        (o.cond < 0.2 || (o.kcond ?? 1) < 0.2);
      (this.repairWatch ||= []).push({ obj: o.id, name: this.objName(o), companyBreakdown, units: this.objs('unit').filter((u) => u.blocked && u.accessHold == null).map((u) => u.id) });
      o.cond = quick ? Math.max(o.cond, 0.72) : 1; o.quickFix = quick; if (o.type === 'door' && o.keypad) o.kcond = quick ? 0.72 : 1; this.markDirty();
      this.milestone('first_repair'); this.emit('repaired', { obj: o.id, x: o.x, y: o.y, f: o.f || 0 });
      s.convos = s.convos.filter((c) => c.obj !== o.id);
      }
    } else if (RETAIL_TASKS.includes(t.type)) {
      completed = finishRetailTask(this, t, ag);
    } else if (t.type === 'lockout') {
      completed = finishLockout(this, t, ag); // MG-HUB-3: same settlement for the Owner, a Tech or the hands-on activity
    } else if (t.type === 'cleanroom' && o) {
      completed = true; o.dirt = 0; this.emit('cleaned', { x: o.x, y: o.y, f: o.f || 0 });
    } else if (t.type === 'clean') {
      completed = true;
      const r = 2.6;
      for (let y = Math.floor(t.y - r); y <= t.y + r; y++) for (let x = Math.floor(t.x - r); x <= t.x + r; x++) if (this.inb(x, y) && Math.hypot(x - t.x, y - t.y) <= r) s.dirt[t.f][this.idx(x, y)] = 0;
      this.emit('cleaned', { x: t.x, y: t.y, f: t.f });
    } else if (t.type === 'yard') { completed = settleYardStop(this, t); // The Art of Play rounds
    } else if (t.type === 'carts') {
      const c = this.cartById(t.cart);
      if (c) {
        if (c.st === 'damaged' || c.cond < 0.2) c.cond = 1;
        const home = s.objects[c.home] && s.objects[c.home].cstate === 'operating' ? s.objects[c.home] : this.objs('corral')[0];
        if (home) { completed = true; c.st = 'corral'; c.corral = home.id; c.f = home.f || 0; c.x = home.x; c.y = home.y; this.emit('cart_return', { x: home.x, y: home.y, f: home.f || 0 }); }
      }
      if (ag) ag.cart = null;
    }
    if (pending && completed) recordWork(this, t, ag);
    recordComebackWork(this, t, ag);
    if (ag && ag.role !== 'owner') this.milestone('first_delegated');
    this.emit('task_done', { type: t.type });
  }

  // ============================================================ NAMES / QUERIES
  objName(o) {
    if (!o) return '';
    switch (o.type) {
      case 'unit': return o.name;
      case 'door': return { std: 'Standard', wide: 'Wide Sliding', auto: 'Automatic' }[o.kind] + ' Door';
      case 'gate': return 'Gate Keypad';
      case 'hvac': return 'HVAC Plant';
      case 'stairs': return 'Stairwell';
      case 'power': return 'Electrical Service';
      case 'water': return 'Water Service';
      case 'fountain': return 'Water Fountain';
      case 'corral': return o.name || 'Cart Corral';
      case 'shell': return `Building (${o.floors} floor${o.floors > 1 ? 's' : ''})`;
      default: return o.type[0].toUpperCase() + o.type.slice(1);
    }
  }
  rentRoll() { return Object.values(this.s.leases).reduce((a, L) => a + L.rent, 0); }
  // honest money (concept §7): contracted rent split by whether the tenant is actually paying, and what is owed but not collected
  rentRollPaying() { return Object.values(this.s.leases).reduce((a, L) => a + (L.status === 'current' || L.status === 'plan' ? L.rent : 0), 0); }
  receivables() { const ls = Object.values(this.s.leases).filter((L) => this.owed(L) > 0); return { amt: ls.reduce((a, L) => a + this.owed(L), 0), n: ls.length }; }
  estDailyNet() { const pay = this.s.staff.reduce((a, st) => a + (st.wage || 0), 0); return Math.round(this.rentRollPaying() * 12 / 365 - this.dailyOpex().total - pay); }
  occupancy() {
    const us = this.objs('unit').filter((u) => u.cstate === 'operating');
    const occ = us.filter((u) => u.lease).length; return { n: us.length, occ, pct: us.length ? occ / us.length : 0 };
  }
  collected(days = 30) { return this.s.days.slice(-days).reduce((a, d) => a + d.rent, 0) + this.s.today.rent; }
  toText() {
    const s = this.s; const o = this.occupancy();
    return JSON.stringify({
      coords: 'grid x right, y down; street at bottom', mode: s.mode, day: this.day, time: fmtTime(s.t), speed: s.speed, cash: Math.round(s.cash), open: s.open,
      occupancy: `${o.occ}/${o.n}`, rentRoll: this.rentRoll(), tut: s.tut.on ? s.tut.beat : 'off',
      orders: s.orders.filter((x) => x.st === 'construction').map((x) => ({ id: x.id, label: x.label, prog: +x.prog.toFixed(2) })),
      ready: this.objs('unit').filter((u) => u.cstate === 'ready').map((u) => u.num),
      built: this.objs('unit').filter((u) => u.cstate === 'built').map((u) => ({ n: u.num, missing: u.missing })),
      tasks: s.tasks.map((t) => ({ id: t.id, label: t.label, a: t.assigned, pri: t.pri })),
      agents: s.agents.filter((a) => !a.hidden).map((a) => ({ k: a.kind, r: a.role || a.vt, st: a.st, f: a.f, x: +a.x.toFixed(1), y: +a.y.toFixed(1), cart: !!a.cart })),
      vehicles: s.vehicles.length, carts: s.carts.map((c) => c.st), staff: s.staff.map((x) => x.role), milestones: Object.keys(s.milestones),
      convos: s.convos.map((c) => c.text), lost: s.lost,
    });
  }
}

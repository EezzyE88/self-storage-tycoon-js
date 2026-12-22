import assert from 'node:assert/strict';
import fs from 'node:fs';
import {catalogueStarter} from '../../js/fo1catalogue.js';
import {Sim} from '../../js/sim.js';
import {livingBook, renovationCommand, renovationUnitCost, renovationEligibleUnits, renovationCompletedUnits, renovationUnitInfo, renovationProjection, renovationFollowUp, editLivingPlan, livingPhaseQuote, confirmLivingPhase, projectLiving} from '../../js/livingplan.js';
import {makeCedarCreek} from '../../js/scenarios.js';
import {comebackProgress} from '../../js/comeback.js';

// 1. Subset renovation from >=3 eligible vacant units: 2 of 3 renovated, 3rd untouched, exact charge & save/load
const sim = catalogueStarter({kind:'business', start:'starter', cash:20000});
sim.joinCompany();
sim.s.speed = 0;

function ensureVacantUnits(sim, count) {
  const leased = Object.values(sim.s.objects).filter(u => u.type === 'unit' && u.cstate === 'operating' && u.lease != null);
  while (renovationEligibleUnits(sim).length < count && leased.length) {
    const u = leased.shift();
    if (sim.s.leases && u.lease in sim.s.leases) delete sim.s.leases[u.lease];
    u.lease = null;
  }
  return renovationEligibleUnits(sim);
}

// Ensure at least 3 eligible operating vacant units with distinct worn conditions
const eligible = ensureVacantUnits(sim, 3);
assert(eligible.length >= 3, 'starter has at least 3 eligible operating vacant units (found ' + eligible.length + ')');
const [u1, u2, u3] = eligible;
u1.cond = 0.55;
u2.cond = 0.40;
u3.cond = 0.50;
const u1BeforeCond = u1.cond;
const u2BeforeCond = u2.cond;
const u3BeforeCond = u3.cond;
const u3BeforeFinish = u3.livingFinish;
const u3BeforeArea = u3.livingArea;

// Duplicate unit IDs rejected
assert.equal(renovationCommand(sim, [u1.id, u1.id], 'slate'), null, 'duplicate unit IDs rejected');

// Single-unit quote check (singular label + exact cost)
const singleCmd = renovationCommand(sim, [u1.id], 'slate');
assert(singleCmd && singleCmd.cost === renovationUnitCost(u1), 'single-unit renovation cost matches renovationUnitCost');

// Subset of 2 of 3 units
const expectedSubsetCost = renovationUnitCost(u1) + renovationUnitCost(u2);
const subsetCmd = renovationCommand(sim, [u1.id, u2.id], 'slate');
assert(subsetCmd && subsetCmd.type === 'renovate', 'subset renovation command created');
assert.equal(subsetCmd.cost, expectedSubsetCost, 'subset cost equals exact sum of selected units only');
assert(subsetCmd.cost < expectedSubsetCost + renovationUnitCost(u3), 'subset cost excludes unselected unit');

livingBook(sim, true);
assert(editLivingPlan(sim, subsetCmd).ok, 'subset renovation added to living plan');

const proj = projectLiving(sim);
assert(proj.valid && proj.cost === expectedSubsetCost, 'projection includes exact subset renovation cost');

const q = livingPhaseQuote(sim, 1);
assert(q && q.status === 'valid' && q.cost === expectedSubsetCost, 'phase quote covers exact subset renovation');
assert.equal(q.label, 'Finish renovation · 2 units', 'plural unit wording in 2-unit quote label');

const beforeCash = sim.s.cash;
const beforeLedger = sim.s.ledger.length;
const beforeCapex = sim.s.today?.capex || 0;
const r = confirmLivingPhase(sim, q.stamp);
assert(r.ok, 'confirmLivingPhase commits subset renovation: ' + r.msg);
assert.equal(sim.s.cash, beforeCash - expectedSubsetCost, 'cash reduced by exact subset cost only');
assert.equal(sim.s.ledger.length, beforeLedger + 1, 'renovation recorded in ledger');
assert.equal(sim.s.ledger.at(-1).cat, 'capex', 'ledger entry categorized as capex');
assert.equal(sim.s.ledger.at(-1).amt, -expectedSubsetCost, 'ledger entry amount matches subset cost');
assert.equal(sim.s.today?.capex || 0, beforeCapex + expectedSubsetCost, 'daily capex tracks exact subset spend');

// Verify selected units renovated and unselected 3rd unit completely untouched
assert(u1.cond > u1BeforeCond + 0.15, 'selected u1 condition improved');
assert(u2.cond > u2BeforeCond + 0.15, 'selected u2 condition improved');
assert.equal(u1.livingFinish, 'slate', 'selected u1 finish recorded');
assert.equal(u2.livingFinish, 'slate', 'selected u2 finish recorded');
assert.equal(u3.cond, u3BeforeCond, 'unselected u3 condition strictly unchanged');
assert.equal(u3.livingFinish, u3BeforeFinish, 'unselected u3 finish strictly unchanged');
assert.equal(u3.livingArea, u3BeforeArea, 'unselected u3 area strictly unchanged');

// Save/load preserves renovated subset, unchanged unselected unit, cash, and Pause
const saved = JSON.parse(JSON.stringify(sim.s));
const reloaded = new Sim(saved);
const u1After = reloaded.s.objects[u1.id];
const u2After = reloaded.s.objects[u2.id];
const u3After = reloaded.s.objects[u3.id];
assert.equal(reloaded.s.speed, 0, 'manual Pause preserved after reload');
assert.equal(reloaded.s.cash, beforeCash - expectedSubsetCost, 'cash preserved after reload');
assert(u1After.cond > u1BeforeCond + 0.15 && u1After.livingFinish === 'slate', 'selected u1 preserved after reload');
assert(u2After.cond > u2BeforeCond + 0.15 && u2After.livingFinish === 'slate', 'selected u2 preserved after reload');
assert.equal(u3After.cond, u3BeforeCond, 'unselected u3 condition preserved unchanged after reload');
assert.equal(u3After.livingFinish, u3BeforeFinish, 'unselected u3 finish preserved unchanged after reload');
assert(reloaded.s.livingPlan?.alternatives?.[0]?.orders?.length >= 1, 'livingPlan renovation order preserved after reload');
console.log('PASS subset selective renovation (2 of 3): exact charge, unselected unit untouched, save/load preserved');

// 2. Single-unit renovation singular label check
const sim1 = catalogueStarter({kind:'business', start:'starter', cash:20000});
sim1.joinCompany();
sim1.s.speed = 0;
const singleTarget = renovationEligibleUnits(sim1)[0];
singleTarget.cond = 0.55;
livingBook(sim1, true);
assert(editLivingPlan(sim1, renovationCommand(sim1, [singleTarget.id], 'classic')).ok);
const q1 = livingPhaseQuote(sim1, 1);
assert.equal(q1.label, 'Finish renovation · 1 unit', 'singular unit wording in 1-unit quote label');
console.log('PASS singular 1-unit renovation label');

// 3. Partial stale vacancy refusal: 2 units selected, 1 becomes leased before confirm -> 0 charge, 0 mutation
const sim2 = catalogueStarter({kind:'business', start:'starter', cash:20000});
sim2.joinCompany();
sim2.s.speed = 0;
const [s1, s2] = ensureVacantUnits(sim2, 3);
s1.cond = 0.50;
s2.cond = 0.55;
livingBook(sim2, true);
const cmd2 = renovationCommand(sim2, [s1.id, s2.id], 'sage');
assert(editLivingPlan(sim2, cmd2).ok);
const q2 = livingPhaseQuote(sim2, 1);
assert(q2 && q2.status === 'valid' && q2.stamp, 'initial 2-unit quote valid while both vacant');
// Unit s1 becomes leased before player confirms
s1.lease = 9999;
const staleProj = projectLiving(sim2);
assert(!staleProj.valid, 'projection marks partially-leased subset invalid');
const staleQ = livingPhaseQuote(sim2, 1);
assert(staleQ && staleQ.status === 'invalid' && !staleQ.stamp, 'phase quote invalid when any selected unit is leased');
const cashBeforeRefusal = sim2.s.cash;
const ledgerBeforeRefusal = sim2.s.ledger.length;
const refused = confirmLivingPhase(sim2, q2.stamp);
assert(!refused.ok, 'confirm refuses partially stale subset renovation');
assert.equal(sim2.s.cash, cashBeforeRefusal, 'zero cash charged on stale refusal');
assert.equal(sim2.s.ledger.length, ledgerBeforeRefusal, 'zero ledger entries on stale refusal');
assert.equal(s1.cond, 0.50, 'leased unit condition untouched on stale refusal');
assert.equal(s2.cond, 0.55, 'other selected unit condition untouched on stale refusal');
assert.equal(s1.livingFinish, undefined, 'leased unit finish untouched on stale refusal');
console.log('PASS partial stale vacancy refusal: 1 of 2 leased rejected with 0 charge and 0 mutation');

// 4. Multi-order phase quote deducts renovation cost from shadow cash
const sim3 = catalogueStarter({kind:'business', start:'starter', cash:500});
sim3.joinCompany();
sim3.s.speed = 0;
const target3 = renovationEligibleUnits(sim3)[0];
target3.cond = 0.2; // cost ~296, so two renovations exceed 500
livingBook(sim3, true);
const cmd3a = renovationCommand(sim3, [target3.id], 'classic');
const cmd3b = renovationCommand(sim3, [target3.id], 'slate');
assert(cmd3a.cost > 250 && cmd3a.cost * 2 > sim3.s.cash);
assert(editLivingPlan(sim3, cmd3a).ok && editLivingPlan(sim3, cmd3b).ok);
const q3 = livingPhaseQuote(sim3, 8);
assert(q3 && q3.rows.length === 1 && q3.blocked, 'phase quote stops at cash limit after deducting first renovation');
console.log('PASS multi-order phase quote tracks renovation cash accurately');

// 6. Cedar Creek scenario: differentiated Orders data, reserve warning, no-op prevention, operational benefit, preserved prep/driveway
const cedar = makeCedarCreek();
cedar.s.speed = 0;
livingBook(cedar, true);
const cEligible = renovationEligibleUnits(cedar, 'classic');
assert.equal(cEligible.length, 6, 'Cedar Creek starts with 6 eligible rear vacant units');
const infos = cEligible.map(u => ({ u, info: renovationUnitInfo(cedar, u, 'classic') }));
const byNum = Object.fromEntries(infos.map(x => [String(x.u.num), x]));
assert.equal(byNum['1011'].info.prepHours, 4, 'Unit 1011 shows 4h prep');
assert.equal(byNum['1011'].info.drivewayBlocked, false, 'Unit 1011 has no driveway block');
assert.equal(byNum['1012'].info.drivewayBlocked, true, 'Unit 1012 shows driveway blocked');
assert.equal(byNum['1012'].info.drivewayCost, 90, 'Unit 1012 shows $90 driveway repair');
assert.equal(byNum['1015'].info.drivewayBlocked, true, 'Unit 1015 shows driveway blocked');
assert.equal(byNum['1015'].info.drivewayCost, 90, 'Unit 1015 shows $90 driveway repair');
assert.equal(byNum['1016'].info.prepHours, 8, 'Unit 1016 shows 8h prep');
assert(byNum['1011'].info.rentUpside > 0, 'Unit 1011 shows positive market rent upside');

const u1011 = byNum['1011'].u;
const mktBefore = Math.round(cedar.marketRent(u1011));
const chanceBefore = cedar.leaseChance(u1011, { size: u1011.size, climate: false, keen: false });
const structBefore = cedar.s.structV || 0;
const cCmd = renovationCommand(cedar, [u1011.id], 'classic');
assert(cCmd && cCmd.cost === 120, 'Cedar Creek 100% unit refurbishment costs $120');
assert(editLivingPlan(cedar, cCmd).ok);
const cq = livingPhaseQuote(cedar, 1);
assert(cq && cq.status === 'valid' && cq.affordable, 'Cedar Creek Unit 1011 is affordable with $1,150 cash');
assert(cq.available > 0 && cq.available < cq.cost, 'Cedar Creek $120 commit leaves tight reserve cushion ($66 < $120)');
assert(cedar.financialPosition({ spend: 240 }).available < 0, 'Cedar Creek 2-unit $240 spend exceeds safe reserve cushion');
const cr = confirmLivingPhase(cedar, cq.stamp);
assert(cr.ok && cr.charged === 120, 'Cedar Creek commit charges exact $120');
assert.equal(cedar.s.cash, 1030, 'Cedar Creek cash drops $1,150 -> $1,030');
assert(cedar.s.structV > structBefore, 'Commit bumps structV so 3D yard refreshes immediately');
assert.equal(u1011.renovated, true, 'Unit 1011 marked renovated');
assert.equal(u1011.livingFinish, 'classic', 'Unit 1011 records Classic finish');
const mktAfter = Math.round(cedar.marketRent(u1011));
const chanceAfter = cedar.leaseChance(u1011, { size: u1011.size, climate: false, keen: false });
assert(mktAfter > mktBefore, 'Refurbished unit earns observable market rent lift (' + mktBefore + ' -> ' + mktAfter + ')');
assert(chanceAfter > chanceBefore, 'Refurbished unit earns modest leasing appeal lift');

// No-op repeat prevention on same finish at 100%, while restyle to another finish or wear restoration remains allowed
assert.equal(renovationEligibleUnits(cedar, 'classic').length, 5, 'Refurbished 100% Unit 1011 removed from Classic eligible list');
assert.equal(renovationCompletedUnits(cedar, 'classic').length, 1, 'Unit 1011 appears in Classic completed list');
assert.equal(renovationCommand(cedar, [u1011.id], 'classic'), null, 'Repeat Classic renovation on 100% Classic unit refused');
assert(renovationCommand(cedar, [u1011.id], 'slate') !== null, 'Restyling Unit 1011 to a different finish (Slate) is allowed');
// Unrelated Cedar Creek preparation & restoration requirements strictly preserved
const mr1011 = cedar.s.tasks.find(t => t.type === 'makeready' && t.obj === u1011.id);
assert(mr1011 && cedar.taskHours(mr1011) === 4, 'Unit 1011 4h makeready preparation task strictly preserved');
assert.equal(comebackProgress(cedar).restored, 0, 'Cedar Creek restored count stays 0/6 (renovation does not bypass prep)');
// Save/load preserves operational benefit and completed state
const cedarReloaded = new Sim(JSON.parse(JSON.stringify(cedar.s)));
const u1011Reloaded = cedarReloaded.s.objects[u1011.id];
assert.equal(u1011Reloaded.renovated, true, 'renovated flag persists after save/load');
assert.equal(Math.round(cedarReloaded.marketRent(u1011Reloaded)), mktAfter, 'market rent lift persists after save/load');
assert.equal(renovationCommand(cedarReloaded, [u1011Reloaded.id], 'classic'), null, 'no-op prevention persists after save/load');
// Reconciled actual leasing economics: askFor(u), signLease(u), and monthly billing all reflect the single +4% lift
const askBefore1011 = cedar.askFor(byNum['1012'].u); // unrenovated peer 10x10
const askAfter1011 = cedar.askFor(u1011);
assert.equal(askAfter1011, Math.round(askBefore1011 * 1.04), 'askFor(u) reflects single +4% refurbishment rent lift (' + askBefore1011 + ' -> ' + askAfter1011 + ')');
assert.equal(askAfter1011, mktAfter, 'Refurbished unit asking rent reconciles with refurbished market rent');
assert.equal(cedarReloaded.askFor(u1011Reloaded), askAfter1011, 'Refurbished asking rent persists after save/load');

// Actual lease signing collects reconciled refurbished rent, while unrenovated peer still signs at base rent
const leaseSim = new Sim(JSON.parse(JSON.stringify(cedar.s)));
const lu1011 = leaseSim.s.objects[u1011.id];
const lu1012 = leaseSim.s.objects[byNum['1012'].u.id];
const cashBeforeLease = leaseSim.s.cash;
const L1011 = leaseSim.signLease(lu1011, { size: lu1011.size, climate: false, keen: true, kind: 'online' });
assert.equal(L1011.rent, askAfter1011, 'Signed lease on refurbished Unit 1011 charges reconciled rent ($' + askAfter1011 + '/mo)');
assert.equal(leaseSim.s.cash - cashBeforeLease, askAfter1011, 'First-month rent cash collected equals reconciled refurbished rent');
const L1012 = leaseSim.signLease(lu1012, { size: lu1012.size, climate: false, keen: true, kind: 'online' });
assert.equal(L1012.rent, askBefore1011, 'Unrenovated Unit 1012 still signs at base asking rent ($' + askBefore1011 + '/mo)');
assert(L1011.rent > L1012.rent, 'Refurbished unit actually leases for more per month than unrenovated peer');

// Repeated finish-change protection (Classic -> Slate -> Sage): strictly zero bonus stacking
const restyleInfo = renovationUnitInfo(cedar, u1011, 'slate');
assert.equal(restyleInfo.kind, 'restyle', 'Switching finish on already-refurbished 100% unit is classified as restyle');
assert.equal(restyleInfo.askUpside, 0, 'Restyle advertises $0 additional rent upside');
assert.equal(restyleInfo.rentUpside, 0, 'Restyle advertises $0 additional market-value upside');
for (const nextFinish of ['slate', 'sage']) {
  const rCmd = renovationCommand(cedar, [u1011.id], nextFinish);
  assert(rCmd && rCmd.cost === 120, 'Restyle to ' + nextFinish + ' is valid and costs $120');
  assert(editLivingPlan(cedar, rCmd).ok);
  const rq = livingPhaseQuote(cedar, 1);
  assert(rq && rq.status === 'valid' && rq.stamp);
  const rr = confirmLivingPhase(cedar, rq.stamp);
  assert(rr.ok && rr.charged === 120, 'Restyle to ' + nextFinish + ' commits cleanly');
  assert(rr.msg.includes('rent unchanged'), 'Restyle commit message explicitly states rent unchanged: ' + rr.msg);
  assert.equal(u1011.livingFinish, nextFinish, 'Unit 1011 finish updated to ' + nextFinish);
  assert.equal(Math.round(cedar.marketRent(u1011)), mktAfter, 'marketRent does NOT stack after restyle to ' + nextFinish);
  assert.equal(cedar.askFor(u1011), askAfter1011, 'askFor does NOT stack after restyle to ' + nextFinish);
  assert.equal(cedar.leaseChance(u1011, { size: u1011.size, climate: false, keen: false }), chanceAfter, 'leaseChance does NOT stack after restyle to ' + nextFinish);
}
const postRestyleLease = cedar.signLease(u1011, { size: u1011.size, climate: false, keen: true, kind: 'online' });
assert.equal(postRestyleLease.rent, askAfter1011, 'Lease signed after Classic->Slate->Sage restyles still charges exact single-lift rent ($' + askAfter1011 + '/mo)');
console.log('PASS Cedar Creek renovation: differentiation, reserve warning, no-op prevention, reconciled +4% ask/lease rent, zero restyle stacking, preserved 4h prep & save/load');

// 4b. Exact investment projections and natural operational follow-up (A Place of Their Own UX refinement)
{
  const c2 = makeCedarCreek();
  livingBook(c2, true);
  const el = renovationEligibleUnits(c2, 'classic');
  const u1 = el.find(u => String(u.num) === '1011');
  const u2 = el.find(u => String(u.num) === '1012');
  assert(u1 && u2, 'Cedar Creek units 1011 and 1012 exist');
  const p1 = renovationProjection(c2, [u1.id], 'classic');
  assert.equal(p1.count, 1);
  assert.equal(p1.cost, 120);
  const expectedLift1 = renovationUnitInfo(c2, u1, 'classic').askUpside;
  assert(expectedLift1 > 0, 'Unit 1011 has positive monthly ask rent lift');
  assert.equal(p1.monthlyLift, expectedLift1, 'Unit 1011 exact monthly ask rent lift matches sim.askFor delta');
  assert.equal(p1.paybackMonths, Math.ceil(120 / expectedLift1), 'Unit 1011 simple payback matches ceil(cost / monthlyLift)');
  assert.equal(p1.restyleOnly, false);
  assert.equal(p1.needsPreLeaseWork, true);
  assert.equal(p1.prepCount, 1);
  assert.equal(p1.prepHoursTotal, 4);

  const p2 = renovationProjection(c2, [u1.id, u2.id], 'classic');
  assert.equal(p2.count, 2);
  assert.equal(p2.cost, 240);
  const expectedLift2 = renovationUnitInfo(c2, u1, 'classic').askUpside + renovationUnitInfo(c2, u2, 'classic').askUpside;
  assert.equal(p2.monthlyLift, expectedLift2, 'Multi-unit projection sums exact askUpside');
  assert.equal(p2.paybackMonths, Math.ceil(240 / expectedLift2), 'Multi-unit simple payback uses combined monthly lift');
  assert.equal(p2.drivewayCount, 1, 'Multi-unit projection counts driveway-blocked unit 1012');
  assert.equal(p2.drivewayCostTotal, 90, 'Multi-unit projection sums driveway cost ($90)');

  // Commit Unit 1011 and check follow-up + restyle projection ($0/mo, no payback)
  const cmd = renovationCommand(c2, [u1.id], 'classic');
  assert(editLivingPlan(c2, cmd).ok);
  const q = livingPhaseQuote(c2, 1);
  assert(confirmLivingPhase(c2, q.stamp).ok);

  const fuPrep = renovationFollowUp(c2, [u1.id]);
  assert(fuPrep && fuPrep.unitId === u1.id && fuPrep.kind === 'prep', 'Follow-up after renovating Unit 1011 targets prep');
  assert.equal(fuPrep.label, 'Locate & prep (4h)', 'Single-unit prep follow-up label is exact');

  const pRestyle = renovationProjection(c2, [u1.id], 'slate');
  assert.equal(pRestyle.count, 1);
  assert.equal(pRestyle.cost, 120);
  assert.equal(pRestyle.monthlyLift, 0, 'Restyle projection reports exact $0/mo lift');
  assert.equal(pRestyle.paybackMonths, null, 'Restyle projection has null payback (no misleading ROI)');
  assert.equal(pRestyle.restyleOnly, true, 'Restyle projection flags restyleOnly=true');

  // Remove prep task -> follow-up becomes plain Locate Unit
  c2.s.tasks = (c2.s.tasks || []).filter(t => !(t.type === 'makeready' && t.obj === u1.id));
  const fuReady = renovationFollowUp(c2, [u1.id]);
  assert(fuReady && fuReady.kind === 'locate' && fuReady.label === 'Locate Unit 1011', 'Ready unit follow-up falls back cleanly to Locate Unit');
  console.log('PASS exact investment projections (single, multi-unit, restyle $0/mo) and natural operational follow-up');
}

// 5. UI and CSS guards for mobile sheet and selective renovation picker
const uiSrc = fs.readFileSync(new URL('../../js/ui.js', import.meta.url), 'utf8');
assert(uiSrc.includes("title==='A Place of Their Own'"), 'ui.js sheet() must include A Place of Their Own in build-dock check');
assert(!uiSrc.includes('TOOLS[c.tool].name') && !uiSrc.includes('TOOLS[selected.tool].name'), 'livingHtml must use cmdName guard for renovate commands');
assert(uiSrc.includes("case 'livingRenoToggle'") && uiSrc.includes("case 'livingRenoAll'") && uiSrc.includes("case 'livingRenoClear'"), 'ui.js must expose selective renovation toggle/all/clear actions');
assert(uiSrc.includes('living-reno-total'), 'ui.js must render live total before confirming');
const cssSrc = fs.readFileSync(new URL('../../css/game.css', import.meta.url), 'utf8');
assert(cssSrc.includes('div.living-compare{'), 'game.css must scope .living-compare to div so section.living-plan.living-compare does not collapse into 2 columns');
assert(cssSrc.includes('.living-reno-unit{'), 'game.css must style selective renovation unit rows');
assert(uiSrc.includes('living-reno-warn') && uiSrc.includes('living-reno-done'), 'ui.js must render reserve warning and completed finish block');
assert(uiSrc.includes('Refurbishment') && uiSrc.includes('o.renovated && o.livingFinish'), 'ui.js unit card must display refurbishment finish and value');
assert(cssSrc.includes('.living-reno-warn{') && cssSrc.includes('.living-reno-done{'), 'game.css must style reserve warning and completed finish block');
const rendSrc = fs.readFileSync(new URL('../../js/render.js', import.meta.url), 'utf8');
assert(uiSrc.includes('living-confirm') && uiSrc.includes('living-result') && uiSrc.includes('livingReviewCancel'), 'ui.js includes renovation confirmation, before/after result card, and cancel review');
assert(uiSrc.includes('focusUnitForSheet(') && rendSrc.includes('focusUnitForSheet('), 'ui.js and render.js wire sheet-aware mobile camera framing');
console.log('PASS ui.js build-dock guard covers A Place of Their Own sheet title');

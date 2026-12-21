import assert from 'node:assert/strict';
import fs from 'node:fs';
import {catalogueStarter} from '../../js/fo1catalogue.js';
import {Sim} from '../../js/sim.js';
import {livingBook, renovationCommand, renovationUnitCost, renovationEligibleUnits, editLivingPlan, livingPhaseQuote, confirmLivingPhase, projectLiving} from '../../js/livingplan.js';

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

// 5. UI and CSS guards for mobile sheet and selective renovation picker
const uiSrc = fs.readFileSync(new URL('../../js/ui.js', import.meta.url), 'utf8');
assert(uiSrc.includes("title==='A Place of Their Own'"), 'ui.js sheet() must include A Place of Their Own in build-dock check');
assert(!uiSrc.includes('TOOLS[c.tool].name') && !uiSrc.includes('TOOLS[selected.tool].name'), 'livingHtml must use cmdName guard for renovate commands');
assert(uiSrc.includes("case 'livingRenoToggle'") && uiSrc.includes("case 'livingRenoAll'") && uiSrc.includes("case 'livingRenoClear'"), 'ui.js must expose selective renovation toggle/all/clear actions');
assert(uiSrc.includes('living-reno-total'), 'ui.js must render live total before confirming');
const cssSrc = fs.readFileSync(new URL('../../css/game.css', import.meta.url), 'utf8');
assert(cssSrc.includes('div.living-compare{'), 'game.css must scope .living-compare to div so section.living-plan.living-compare does not collapse into 2 columns');
assert(cssSrc.includes('.living-reno-unit{'), 'game.css must style selective renovation unit rows');
console.log('PASS ui.js build-dock guard covers A Place of Their Own sheet title');

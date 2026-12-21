import assert from 'node:assert/strict';
import fs from 'node:fs';
import {catalogueStarter} from '../../js/fo1catalogue.js';
import {Sim} from '../../js/sim.js';
import {livingBook, renovationCommand, editLivingPlan, livingPhaseQuote, confirmLivingPhase, projectLiving} from '../../js/livingplan.js';

const sim = catalogueStarter({kind:'business', start:'starter', cash:60000});
sim.joinCompany();
sim.s.speed = 0;
const units = Object.values(sim.s.objects).filter(u => u.type === 'unit' && u.cstate === 'operating' && !u.lease);
assert(units.length >= 1, 'need at least one vacant operating unit');
const target = units[0];
target.cond = 0.55; // force wear so improvement is observable
const beforeCond = target.cond;
const beforeCash = sim.s.cash;
const beforeLedger = sim.s.ledger.length;
const beforeCapex = sim.s.today?.capex || 0;

livingBook(sim, true);
const cmd = renovationCommand(sim, [target.id], 'slate');
assert(cmd && cmd.type === 'renovate' && cmd.cost > 0, 'renovation command created');
assert(editLivingPlan(sim, cmd).ok);

const proj = projectLiving(sim);
assert(proj.valid && proj.cost === cmd.cost, 'projection includes renovation cost');

const q = livingPhaseQuote(sim);
assert(q && q.status === 'valid' && q.cost === cmd.cost, 'phase quote covers renovation');
assert(q.label === 'Finish renovation · 1 unit', 'singular unit wording in quote label');
const r = confirmLivingPhase(sim, q.stamp);
assert(r.ok, r.msg);
assert(sim.s.cash === beforeCash - cmd.cost, 'exact cash charged');
assert(sim.s.ledger.length === beforeLedger + 1, 'renovation recorded in ledger');
assert(sim.s.ledger.at(-1).cat === 'capex' && sim.s.ledger.at(-1).amt === -cmd.cost, 'ledger capex entry matches exact charge');
assert((sim.s.today?.capex || 0) === beforeCapex + cmd.cost, 'daily capex tracks renovation spend');
const after = sim.s.objects[target.id];
assert(after.livingFinish === 'slate', 'finish recorded');
assert(after.cond > beforeCond, 'condition improved');
assert(sim.s.livingPlan.alternatives[0].commands.length === 0, 'command consumed');

// Save/load round-trip
const saved = JSON.parse(JSON.stringify(sim.s));
const reloaded = new Sim(saved);
assert(reloaded.s.objects[target.id].livingFinish === 'slate');
assert(reloaded.s.objects[target.id].cond > beforeCond);
console.log('PASS selective renovation: condition lift, identity recorded, cash & ledger charged, save/load preserved');

// Stale renovation refusal when a queued vacant unit becomes leased before commit
const sim2 = catalogueStarter({kind:'business', start:'starter', cash:60000});
sim2.joinCompany();
sim2.s.speed = 0;
const target2 = Object.values(sim2.s.objects).find(u => u.type === 'unit' && u.cstate === 'operating' && !u.lease);
livingBook(sim2, true);
const cmd2 = renovationCommand(sim2, [target2.id], 'sage');
assert(editLivingPlan(sim2, cmd2).ok);
const q2 = livingPhaseQuote(sim2);
assert(q2 && q2.status === 'valid' && q2.stamp);
target2.lease = 999; // leased before commit
const staleProj = projectLiving(sim2);
assert(!staleProj.valid, 'projection marks leased renovation invalid');
const staleQuote = livingPhaseQuote(sim2);
assert(staleQuote && staleQuote.status === 'invalid' && !staleQuote.stamp, 'quote refuses leased unit');
const cashBeforeRefusal = sim2.s.cash;
const refused = confirmLivingPhase(sim2, q2.stamp);
assert(!refused.ok && sim2.s.cash === cashBeforeRefusal, 'confirm refuses stale renovation without charging');
console.log('PASS stale renovation refusal: leased unit rejected at projection, quote and commit');

// Multi-order phase quote deducts renovation cost from shadow cash
const sim3 = catalogueStarter({kind:'business', start:'starter', cash:500});
sim3.joinCompany();
sim3.s.speed = 0;
const target3 = Object.values(sim3.s.objects).find(u => u.type === 'unit' && u.cstate === 'operating' && !u.lease);
target3.cond = 0.2; // cost ~296, so two renovations exceed 500
livingBook(sim3, true);
const cmd3a = renovationCommand(sim3, [target3.id], 'classic');
const cmd3b = renovationCommand(sim3, [target3.id], 'slate');
assert(cmd3a.cost > 250 && cmd3a.cost * 2 > sim3.s.cash);
assert(editLivingPlan(sim3, cmd3a).ok && editLivingPlan(sim3, cmd3b).ok);
const q3 = livingPhaseQuote(sim3, 8);
assert(q3 && q3.rows.length === 1 && q3.blocked, 'phase quote stops at cash limit after deducting first renovation');
console.log('PASS multi-order phase quote tracks renovation cash accurately');

// Mobile sheet build-dock guard covers 'A Place of Their Own' title
const uiSrc = fs.readFileSync(new URL('../../js/ui.js', import.meta.url), 'utf8');
assert(uiSrc.includes("title==='A Place of Their Own'"), 'ui.js sheet() must include A Place of Their Own in build-dock check');
assert(!uiSrc.includes('TOOLS[c.tool].name') && !uiSrc.includes('TOOLS[selected.tool].name'), 'livingHtml must use cmdName guard for renovate commands');
const cssSrc = fs.readFileSync(new URL('../../css/game.css', import.meta.url), 'utf8');
assert(cssSrc.includes('div.living-compare{'), 'game.css must scope .living-compare to div so section.living-plan.living-compare does not collapse into 2 columns');
console.log('PASS ui.js build-dock guard covers A Place of Their Own sheet title');

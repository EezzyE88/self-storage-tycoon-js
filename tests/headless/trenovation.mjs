import assert from 'node:assert/strict';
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

livingBook(sim, true);
const cmd = renovationCommand(sim, [target.id], 'slate');
assert(cmd && cmd.type === 'renovate' && cmd.cost > 0, 'renovation command created');
assert(editLivingPlan(sim, cmd).ok);

const proj = projectLiving(sim);
assert(proj.valid && proj.cost === cmd.cost, 'projection includes renovation cost');

const q = livingPhaseQuote(sim);
assert(q && q.status === 'valid' && q.cost === cmd.cost, 'phase quote covers renovation');
const r = confirmLivingPhase(sim, q.stamp);
assert(r.ok, r.msg);
assert(sim.s.cash < beforeCash, 'cash charged');
const after = sim.s.objects[target.id];
assert(after.livingFinish === 'slate', 'finish recorded');
assert(after.cond > beforeCond, 'condition improved');
assert(sim.s.livingPlan.alternatives[0].commands.length === 0, 'command consumed');

// Save/load round-trip
const saved = JSON.parse(JSON.stringify(sim.s));
const reloaded = new Sim(saved);
assert(reloaded.s.objects[target.id].livingFinish === 'slate');
assert(reloaded.s.objects[target.id].cond > beforeCond);
console.log('PASS selective renovation: condition lift, identity recorded, cash charged, save/load preserved');

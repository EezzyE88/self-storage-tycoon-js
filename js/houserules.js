// House rules: optional handicaps for replaying a scenario you already know. They only make a run harder, they are
// chosen before it starts, and the scenario's own start, goals, deadline and stars never change.
import { deviceStore } from './devicestore.js';
export const HOUSE_RULES = {
  shoestring: { name: 'Shoestring', text: 'Start with 30% less cash.', not: ['comeback'] },
  solo: { name: 'Owner-operated', text: 'No hiring. Whoever is here on day one is the whole team.', not: ['comeback'] },
  quiet: { name: 'Quiet street', text: '12% fewer shoppers all run.', not: ['comeback'] },
  handshake: { name: 'A handshake deal', text: 'No rent increases for existing tenants.', not: ['comeback', 'ratereset'] },
};
export const rulesFor = (id) => Object.entries(HOUSE_RULES).filter(([, R]) => !R.not.includes(id)).map(([k, R]) => ({ id: k, ...R }));
export function applyHouseRule(sim, rule) {
  const s = sim.s; if (!s.scenario || !HOUSE_RULES[rule] || HOUSE_RULES[rule].not.includes(s.scenario.id)) return false;
  s.scenario.house = rule;
  if (rule === 'shoestring') { s.cash = Math.round(s.cash * 0.7 / 50) * 50; if (s.scenario.start) s.scenario.start.cash = s.cash; }
  if (rule === 'quiet') s.opts = { ...(s.opts || {}), demand: ((s.opts && s.opts.demand) || 1) * 0.88 };
  return true;
}
export const houseRule = (sim) => sim.s.scenario?.house || null;
export function houseBlocks(sim, a) {
  const r = houseRule(sim); if (!r || sim.s.scenario.status !== 'active') return null;
  if (r === 'solo' && a.type === 'hire') return 'House rule: no hiring this run.';
  if (r === 'handshake' && a.type === 'rentReview') return 'House rule: no rent increases for existing tenants this run.';
  return null;
}
const KEY = 'sst-house-rules-v1';
export function readHouse(store = deviceStore()) { try { const o = JSON.parse(store.getItem(KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } }
export function recordHouse(s, won, store = deviceStore()) {
  const c = s.scenario; if (!c?.house || !won) return false; try { const o = readHouse(store); (o[c.id] ||= {})[c.house] = true; store.setItem(KEY, JSON.stringify(o)); return true; } catch { return false; }
}

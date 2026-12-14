// MG-HUB-5R1 Corrective Integration — The Art of Leasing
// Genuine customer-driven decisions using the existing authoritative economic model (decideLease scoring).
// No parallel lease engine. Bounded, evidence-supported consultation benefit only.
// Size comparisons, availability revalidation, and tour support.

import { productKey } from './sim.js';

export function deriveNeeds(prospect) {
  const size = prospect.size || '10x10';
  const climate = !!prospect.climate;
  const items = {
    '5x5': 'boxes and small furniture',
    '5x10': 'studio contents',
    '10x10': 'a 1–2 bedroom apartment',
    '10x20': 'a 2–3 bedroom or vehicle'
  }[size] || 'personal belongings';
  return { size, climate, items, requested: size };
}

export function unitSnapshot(sim, u) {
  return {
    id: u.id,
    num: u.num != null ? u.num : u.id,
    size: u.size,
    env: u.env,
    floor: u.f || 0,
    access: u.access || 'walk',
    rent: sim.askFor(u),
    market: sim.marketRent(u),
    conv: u.conv || 1,
    ready: u.cstate === 'operating' && u.commercial === 'ready' && !u.blocked
  };
}

export function candidateUnits(sim, needs) {
  const units = sim.objs('unit').filter(u => u.cstate === 'operating' && !u.blocked && u.commercial === 'ready');
  const exact = units.filter(u => u.size === needs.size && (needs.climate ? u.env === 'climate' : u.env === 'std'));
  // Meaningful size comparisons: one step up and one step down when available.
  const sizes = ['5x5', '5x10', '10x10', '10x20'];
  const idx = sizes.indexOf(needs.size);
  const up = idx >= 0 && idx < sizes.length - 1 ? sizes[idx + 1] : null;
  const down = idx > 0 ? sizes[idx - 1] : null;
  const larger = up ? units.filter(u => u.size === up && (needs.climate ? u.env === 'climate' : u.env === 'std')) : [];
  const smaller = down ? units.filter(u => u.size === down && (needs.climate ? u.env === 'climate' : u.env === 'std')) : [];
  return {
    exact: exact.slice(0, 3).map(u => unitSnapshot(sim, u)),
    larger: larger.slice(0, 2).map(u => unitSnapshot(sim, u)),
    smaller: smaller.slice(0, 2).map(u => unitSnapshot(sim, u)),
    totalReady: units.length
  };
}

export function fitLabel(needs, unit) {
  if (unit.size === needs.size && (needs.climate === (unit.env === 'climate'))) return 'good fit';
  if (unit.size === needs.size) return 'size match, environment differs';
  const order = { '5x5': 1, '5x10': 2, '10x10': 3, '10x20': 4 };
  if ((order[unit.size] || 0) > (order[needs.size] || 0)) return 'more space';
  return 'tighter';
}

export function consultationBenefit(fit) {
  // Bound to real fit. Modest, not a keen override. Max ~0.06.
  if (fit === 'good fit') return 0.06;
  if (fit === 'more space' || fit === 'size match, environment differs') return 0.03;
  return 0.01;
}

export function revalidateUnit(sim, unitId, needs) {
  const u = sim.s.objects[unitId];
  if (!u) return { ok: false, reason: 'gone' };
  if (u.cstate !== 'operating' || u.commercial !== 'ready' || u.blocked) return { ok: false, reason: 'unavailable' };
  if (u.lease) return { ok: false, reason: 'leased' };
  const snap = unitSnapshot(sim, u);
  // Pricing revalidation: asking rent must still be the current authoritative ask
  if (Math.abs(snap.rent - sim.askFor(u)) > 0.5) return { ok: false, reason: 'priceChanged' };
  return { ok: true, unit: u, snapshot: snap };
}

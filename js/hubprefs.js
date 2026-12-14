// SST Activity Hub (MG-HUB-1): player preferences and personal records. No DOM rendering, no three.js, no save data:
// they live on this device only and never change a property (practice isolation).
const SETTINGS_KEY = 'sst.hub.settings.v1', RECORDS_KEY = 'sst.hub.records.v1';
const store = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const reduceDefault = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

// Player preferences live on this device only (not in a save): they never change a property.
export function hubSettings() {
  const d = { stick: true, turn: 'steer', hand: 'right', sens: 1, reduce: reduceDefault(), offers: true, haptics: true, counter: true };
  const s = store(SETTINGS_KEY) || {};
  return { stick: s.stick !== false, turn: s.turn === 'strafe' ? 'strafe' : d.turn, hand: s.hand === 'left' ? 'left' : d.hand,
    sens: Number.isFinite(s.sens) ? Math.max(0.4, Math.min(2, s.sens)) : d.sens, reduce: typeof s.reduce === 'boolean' ? s.reduce : d.reduce, offers: s.offers !== false, haptics: s.haptics !== false, counter: s.counter !== false }; // MG-HUB-5R3: offer to help counter customers
}
export function saveHubSettings(patch) { const n = { ...hubSettings(), ...patch }; put(SETTINGS_KEY, n); return n; }
export function hubRecords() { const r = store(RECORDS_KEY) || {}; return { carts: r.carts | 0, best: Number.isFinite(r.best) ? r.best : null, smooth: r.smooth | 0, practice: r.practice | 0, practiceBest: Number.isFinite(r.practiceBest) ? r.practiceBest : null, locks: r.locks | 0, lockBest: Number.isFinite(r.lockBest) ? r.lockBest : null, units: r.units | 0, unitBest: Number.isFinite(r.unitBest) ? r.unitBest : null, fixes: r.fixes | 0, fixBest: Number.isFinite(r.fixBest) ? r.fixBest : null }; }
export function noteRecord(kind, secs, bumps) {
  const r = hubRecords();
  if (kind === 'practice') { r.practice++; if (r.practiceBest == null || secs < r.practiceBest) r.practiceBest = secs; }
  else if (kind === 'moveout') { r.units++; if (r.unitBest == null || secs < r.unitBest) r.unitBest = secs; } // MG-HUB-2
  else if (kind === 'lock') { r.locks++; if (r.lockBest == null || secs < r.lockBest) r.lockBest = secs; } // MG-HUB-3
  else if (kind === 'fix') { r.fixes++; if (r.fixBest == null || secs < r.fixBest) r.fixBest = secs; } // MG-HUB-4
  else { r.carts++; if (r.best == null || secs < r.best) r.best = secs; if (!bumps) r.smooth++; }
  put(RECORDS_KEY, r); return r;
}


// VA-01 presentation preferences: device-local, versioned, never part of a game save. Covers what the player hears and
// sees (volumes, mute, music, sound captions, graphics quality). Corrupt or missing values fall back to defaults and
// storage that is unavailable (private mode, quota) simply means nothing persists; play is never blocked.
import { deviceStore } from './devicestore.js';
const KEY = 'sst-presentation-v1';
export const PRESENT_DEFAULTS = Object.freeze({ v: 1, master: 0.75, sfx: 0.6, music: 0.4, amb: 0.35, musicOn: true, muted: false, captions: false, quality: 'auto', camAngle: 'street' }); // VA-01R2: overhead view angle (street-facing or the original 45° corner view)
const unit = (x, d) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : d);
const bool = (x, d) => (typeof x === 'boolean' ? x : d);

export function cleanPrefs(raw) {
  const d = PRESENT_DEFAULTS, o = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return { v: 1, master: unit(o.master, d.master), sfx: unit(o.sfx, d.sfx), music: unit(o.music, d.music), amb: unit(o.amb, d.amb),
    musicOn: bool(o.musicOn, d.musicOn), muted: bool(o.muted, d.muted), captions: bool(o.captions, d.captions),
    quality: o.quality === 'auto' || o.quality === 0 || o.quality === 1 || o.quality === 2 ? o.quality : d.quality,
    camAngle: o.camAngle === 'corner' || o.camAngle === 'street' ? o.camAngle : d.camAngle };
}
export function readPrefs(store = deviceStore()) {
  try { return cleanPrefs(JSON.parse(store.getItem(KEY) || 'null')); } catch { return cleanPrefs(null); }
}
// Merges a partial change into what is stored; returns the cleaned result (whether or not it could be written).
export function writePrefs(patch, store = deviceStore()) {
  const next = cleanPrefs({ ...readPrefs(store), ...patch });
  try { store.setItem(KEY, JSON.stringify(next)); } catch {}
  return next;
}
export const PRESENT_KEY = KEY;

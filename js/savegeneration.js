// Save codes and all browser storage belong to this game build's save generation.
export const SAVE_GENERATION = 'sst-redevelopment-1';
// Private review shares a host with older builds. Keep the writer lock,
// journal, IndexedDB, autosaves and kept games separate on that route.
// Exported save codes and ordinary game paths retain their generation.
const namespace = globalThis.location?.pathname?.startsWith('/coherence-review/')
  ? 'sst.coherenceReview1' : globalThis.location?.pathname?.startsWith('/belonging-review/')
  ? 'sst.belongingReview1' : globalThis.location?.pathname?.startsWith('/presence-review/')
  ? 'sst.presenceReview1' : globalThis.location?.pathname?.startsWith('/mastery-review/')
  ? 'sst.masteryReview1' : globalThis.location?.pathname?.startsWith('/living-review/')
  ? 'sst.livingReview1' : 'sst.redevelopment1';
export const SAVE_KEYS = Object.freeze({
  main: namespace + '.autosave.main', backup: namespace + '.autosave.backup',
  kept: namespace + '.kept.previous', archive: namespace + '.kept.archive',
  probe: namespace + '.probe', archiveProbe: namespace + '.probe.archive',
  durable: namespace + '.autosave.durable',
});

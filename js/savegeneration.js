// FS-01 private candidate. Save generation, not a Project Runtime revision.
// Fixed before adapter initialization; no URL can opt into legacy slots.
export const SAVE_GENERATION = 'sst-fresh-2';
export const SAVE_KEYS = Object.freeze({
  main: 'sst.fresh2.autosave.main', backup: 'sst.fresh2.autosave.backup',
  kept: 'sst.fresh2.kept.previous', archive: 'sst.fresh2.kept.archive',
  probe: 'sst.fresh2.probe', archiveProbe: 'sst.fresh2.probe.archive',
  durable: 'sst.fresh2.autosave.durable',
});
export const LEGACY_BUILD_URL = 'https://rawcdn.githack.com/EezzyE88/self-storage-tycoon-js/077a96262a6b896d1f1941558044acf569f797f9/index.html';

// Save codes and all browser storage belong to this game build's save generation.
export const SAVE_GENERATION = 'sst-redevelopment-1';
const namespace = 'sst.redevelopment1';
export const SAVE_KEYS = Object.freeze({
  main: namespace + '.autosave.main', backup: namespace + '.autosave.backup',
  kept: namespace + '.kept.previous', archive: namespace + '.kept.archive',
  probe: namespace + '.probe', archiveProbe: namespace + '.probe.archive',
  durable: namespace + '.autosave.durable',
});

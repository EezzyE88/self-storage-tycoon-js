// Each save generation owns a separate checkpoint database and control record.
import { SAVE_KEYS } from './savegeneration.js';
const zero = () => ({ epoch: 0, revision: 0, atMs: 0, cleared: false });
const stampOK = s => s && ['epoch', 'revision', 'atMs'].every(k => Number.isSafeInteger(s[k]) && s[k] >= 0);
export const checkpointRecord = r => r && typeof r.code === 'string' && r.meta && typeof r.meta === 'object';
export function checkpointOrder(a, b) {
  const A = a?.checkpoint, B = b?.checkpoint;
  if (stampOK(A) && stampOK(B)) return A.epoch - B.epoch || A.revision - B.revision;
  return (a?.at || 0) - (b?.at || 0) || Number(stampOK(A)) - Number(stampOK(B));
}
export async function recoverCheckpoints(records, validate) {
  const seen = new Set(), valid = []; let damaged = false;
  for (const record of records.filter(checkpointRecord).sort((a, b) => checkpointOrder(b, a))) {
    if (seen.has(record.code)) continue; seen.add(record.code);
    let ok = false; try { ok = (await validate(record.code)).ok; } catch {}
    if (ok) valid.push(record); else if (!valid.length) damaged = true;
  }
  return { main: valid[0] || null, backup: valid[1] || null, damaged };
}
// An exit record is only a recovery candidate while its committed base is
// current, or an earlier save from the same document has since committed.
export function recoverExitJournal(records, control, shared) {
  if (!stampOK(control)) return null;
  const eligible = records.filter(r => {
    if (!stampOK(r.base) || !stampOK(r.checkpoint) || typeof r.writer !== 'string') return false;
    if (!Number.isSafeInteger(r.checkpoint.token) || r.checkpoint.token < 0) return false;
    if (checkpointOrder(r, { checkpoint: control }) <= 0) return false;
    if (shared && checkpointOrder(shared, { checkpoint: control }) > 0) return false;
    const sameBase = r.base.epoch === control.epoch && r.base.revision === control.revision && r.base.atMs === control.atMs;
    return sameBase || (r.writer === control.writer && r.checkpoint.epoch === control.epoch);
  });
  // Two divergent exits based on the same commit have no confirmed winner.
  return new Set(eligible.map(r => r.writer)).size === 1
    ? eligible.sort((a, b) => checkpointOrder(b, a))[0] : null;
}
const failure = (message, code = 'storage') => Object.assign(new Error(message), { code });

// Strict commits are bounded. A timed-out transaction is aborted, not later reported saved.
export function indexedCheckpointStore(factory, timeoutMs = 8000, allowRelaxed = false) {
  if (factory === undefined) { try { factory = globalThis.indexedDB; } catch { factory = null; } }
  let dbPromise, notifyLateOpen;
  const lateOpen = new Promise(resolve => { notifyLateOpen = resolve; });
  const open = () => dbPromise ||= new Promise((resolve, reject) => {
    if (!factory) return reject(failure('Durable storage unavailable', 'unsupported'));
    let done = false, timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      finish(failure('Opening durable storage timed out'));
    }, timeoutMs);
    const finish = (error, db) => { if (done) { db?.close(); return; } done = true; clearTimeout(timer); error ? reject(error) : resolve(db); };
    try {
      const req = factory.open(SAVE_KEYS.durable, 1);
      req.onupgradeneeded = () => { if (done) { req.transaction.abort(); return; } if (!req.result.objectStoreNames.contains('slots')) req.result.createObjectStore('slots'); };
      req.onerror = () => finish(req.error || failure('Durable storage could not open'));
      req.onblocked = () => finish(failure('Durable storage is blocked by another tab'));
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => db.close();
        if (timedOut) {
          dbPromise = Promise.resolve(db);
          notifyLateOpen();
        } else finish(null, db);
      };
    } catch (error) { finish(error); }
  });
  function transact(db, mode, run, active) {
    return new Promise((resolve, reject) => {
      let tx, error, result, done = false;
      const finish = err => { if (done) return; done = true; clearTimeout(timer); active?.(null); err ? reject(err) : resolve(result); };
      const timer = setTimeout(() => { error = failure('Durable save timed out'); try { tx?.abort(); } catch {} finish(error); }, timeoutMs);
      try {
        if (mode === 'readwrite') {
          try { tx = db.transaction('slots', mode, { durability: 'strict' }); }
          catch (err) {
            if (!allowRelaxed || (err.name !== 'TypeError' && err.name !== 'NotSupportedError')) throw err;
            tx = db.transaction('slots', mode);
          }
        } else tx = db.transaction('slots', mode);
        active?.(tx);
        const strict = tx.durability === 'strict';
        if (mode === 'readwrite' && !strict && !allowRelaxed) throw failure('Strict save completion is unavailable', 'unsupported');
        tx.oncomplete = () => finish();
        tx.onabort = () => finish(error || tx.error || failure('Durable transaction aborted'));
        tx.onerror = () => { error ||= tx.error; };
        run(tx.objectStore('slots'), value => { result = value; }, err => { error = err; tx.abort(); }, strict);
      } catch (err) { try { tx?.abort(); } catch {} finish(err); }
    });
  }
  return {
    lateOpen,
    async read() {
      return transact(await open(), 'readonly', (store, result) => {
        const values = {};
        for (const key of ['control', 'main', 'backup']) { const req = store.get(key); req.onsuccess = () => { values[key] = req.result || null; }; }
        result(values);
      });
    },
    async commit(op, active, ours) {
      return transact(await open(), 'readwrite', (store, result, abort, strict) => {
        const req = store.get('control');
        req.onsuccess = () => {
          try {
          const current = req.result || zero();
          // PX-02A: a write this tab started that timed out and then completed late is not another tab's change.
          const lateOwn = stampOK(current) && !!ours?.(current) && current.revision < op.control.revision;
          if (!lateOwn && (!stampOK(current) || current.epoch !== op.expected.epoch || current.revision !== op.expected.revision))
            return abort(failure('Saved progress changed in another tab. Reload before saving here.', 'conflict'));
          if (op.kind === 'replace') { store.delete('main'); store.delete('backup'); }
          else { if (op.previous) store.put(op.previous, 'backup'); store.put(op.record, 'main'); }
          const control = strict ? op.control : { ...op.control, strict: false };
          store.put(control, 'control'); result(control);
          } catch (error) { abort(error); }
        };
      }, active);
    },
  };
}

export function createDurableSave(storage, writer) {
  storage ??= indexedCheckpointStore(undefined, undefined, !!writer);
  let tail = Promise.resolve(), token = 0, activeTx = null, good = null;
  let disk = zero(), epoch = 0, next = 0, latest = 0;
  const attempted = new Map(); // PX-02A: controls this tab tried to commit (recognises its own late-completing writes)
  const D = {
    ok: null, status: 'checking', lastErr: '', lastAt: 0, snapshot: null, onChange: null,
    emit() { this.onChange?.(); },
    observe(records) { for (const r of records.filter(Boolean)) if (stampOK(r.checkpoint)) { epoch = Math.max(epoch, r.checkpoint.epoch); next = Math.max(next, r.checkpoint.revision); } },
    accept(record) { good = checkpointRecord(record) ? record : null; },
    ticket() { return { epoch, revision: ++next, atMs: Date.now(), token }; },
    allows(record, control = this.snapshot?.control) {
      if (!control) return true;
      if (stampOK(record?.checkpoint)) return record.checkpoint.epoch >= control.epoch && (!control.cleared || checkpointOrder(record, { checkpoint: control }) > 0);
      return !control.cleared && (!control.epoch || (record?.at || 0) * 1000 > control.atMs);
    },
    enqueue(kind, ticket, record) {
      const captured = ticket.token; latest = ticket.revision; this.latest = latest;
      this.status = 'pending'; this.lastErr = ''; this.emit();
      const task = tail.then(async () => {
        await this.ready;
        if (captured !== token) return { ok: false, stale: true };
        if (!this.ok) return { ok: false, reason: this.lastErr || 'Durable storage unavailable' };
        try {
          const control = { epoch: ticket.epoch, revision: ticket.revision, atMs: ticket.atMs, cleared: kind === 'replace', ...(writer ? { writer } : {}) };
          const previous = good?.checkpoint?.epoch === ticket.epoch ? good : null;
          attempted.set(ticket.revision, control); if (attempted.size > 16) attempted.delete(attempted.keys().next().value);
          const ours = c => { const a = attempted.get(c.revision); return !!a && a.epoch === c.epoch && a.atMs === c.atMs && (a.writer || '') === (c.writer || ''); };
          const committed = await storage.commit({ kind, expected: { ...disk }, control, record, previous }, tx => { activeTx = tx; }, ours);
          disk = committed; this.snapshot = kind === 'replace' ? { control, main: null, backup: null } : { control, main: record, backup: previous || this.snapshot?.backup || null };
          if (captured === token) good = kind === 'replace' ? null : record;
          if (committed.strict === false) {
            const reason = 'Strict save completion is unavailable. Export a save file or code to keep your progress.';
            if (captured === token) this.lastErr = reason;
            return { ok: false, stale: captured !== token, reason };
          }
          return { ok: true, stale: captured !== token };
        } catch (error) {
          if (captured === token) { this.lastErr = error.message || 'Durable save failed'; if (error.code === 'unsupported') this.ok = false; }
          return { ok: false, stale: captured !== token, reason: error.message, conflict: error.code === 'conflict' };
        }
      }).then(result => {
        if (captured === token && latest === ticket.revision) {
          this.status = result.ok ? (kind === 'replace' ? 'idle' : 'saved') : 'error';
          if (result.ok) this.lastAt = Date.now();
          this.emit();
        }
        return result;
      });
      tail = task.catch(() => {}); return task;
    },
    put(record, ticket = this.ticket()) {
      if (!checkpointRecord(record)) return Promise.resolve({ ok: false, reason: 'Invalid checkpoint' });
      return this.enqueue('put', ticket, { ...record, checkpoint: { epoch: ticket.epoch, revision: ticket.revision, atMs: ticket.atMs } });
    },
    replace() {
      token++; epoch++; good = null;
      try { activeTx?.abort(); } catch {}
      return this.enqueue('replace', this.ticket(), null);
    },
    clear() { return this.replace(); },
    idle() { return tail; },
  };
  D.readRecovery = async () => {
    const snapshot = await storage.read();
    const control = snapshot.control || zero();
    if (!stampOK(control)) throw failure('Durable save ordering record is damaged');
    return { ...snapshot, control };
  };
  D.adoptRecovery = snapshot => {
    disk = snapshot.control; epoch = disk.epoch; next = disk.revision;
    D.snapshot = snapshot; D.ok = true; D.status = 'idle'; D.lastErr = ''; D.emit();
    return snapshot;
  };
  D.lateOpen = storage.lateOpen;
  D.ready = D.readRecovery().then(D.adoptRecovery).catch(error => {
    D.ok = false; D.status = 'unavailable'; D.lastErr = error.message || 'Durable storage unavailable'; D.emit(); return null;
  });
  return D;
}

import { inspectionFigure } from './walks.js';
// Read-only, session-local inspection feedback. Never holds a worker at an old checkpoint.
// At high speed an entire round can finish between frames; acknowledge the actual log,
// not a replay of the work. Counts are completed checks, not claimed current positions.
export class InspectionPresentation {
  reset(sim) {
    this.state = sim.s;
    this.last = sim.s.walkLog?.at(-1) || null;
    this.until = 0; this.sampleAt = -Infinity; this.sampleKey = null; this.text = '';
  }
  update(sim, now) {
    const s = sim.s;
    if (this.state !== s) this.reset(sim);
    const last = s.walkLog?.at(-1) || null;
    if (last !== this.last) {
      this.last = last;
      this.until = last?.state === 'done' && last.checked > 0 ? now + 2500 : 0;
    }
    if (!sim.walkDetection() || s.policies?.walk === 'off') {
      this.until = 0; this.sampleKey = null; this.text = ''; return '';
    }
    const w = s.walk;
    if (w) this.until = 0; // a new or interrupted walk is never represented by a previous completion
    if (w?.state === 'active' && inspectionFigure(sim)) {
      const key = `${w.key}:${w.who}`;
      // Coalesce fast changes: do not enqueue intermediate checkpoints.
      if (key !== this.sampleKey || now - this.sampleAt >= 250) {
        this.sampleKey = key; this.sampleAt = now;
        this.text = `Property walk · ${w.checked} checked`;
      }
      return this.text;
    }
    this.sampleKey = null; this.text = '';
    return now < this.until && last ? `Property walk complete · ${last.checked} checked · ${last.found} found` : '';
  }
}

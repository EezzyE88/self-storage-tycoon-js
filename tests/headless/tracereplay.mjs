// Replays one recorded Maple action on the current tutorial. The recordings are kept exactly as captured. Two things
// differ since The Art of Longevity: the first tenant says hello (answered here as a player would), and a repair may
// carry another task number, so a recorded "send the Owner" goes to the same kind of job: the hallway light's.
export function replay(sim, a) {
  const s = sim.s; if (s.tut.flags.helloSent && !s.tut.flags.helloDone) sim.dispatch({ type: 'convo', id: -1, i: 1 });
  if (a.type === 'ownerTask' && !s.tasks.some((t) => t.id === a.task)) {
    const L = sim.objs('light').find((l) => l.x === 20 && l.y === 8), t = L && s.tasks.find((x) => x.obj === L.id && x.type !== 'makeready'); if (t) return sim.dispatch({ ...a, task: t.id });
  }
  return sim.dispatch(a);
}

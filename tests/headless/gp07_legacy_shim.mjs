// GP-07: seasonal customers, the seasonal rain chance and weather-shifted visits apply to open-market play.
// Fixtures that replay a digest or trace recorded before GP-07 turn that shaping off; everything else,
// including the established daily rain draw, then runs exactly as recorded.
export function withoutSeasons(Sim) {
  const own = Object.getOwnPropertyDescriptor(Sim.prototype, 'seasonShaped');
  Sim.prototype.seasonShaped = function () { return false; };
  return () => { Object.defineProperty(Sim.prototype, 'seasonShaped', own); };
}

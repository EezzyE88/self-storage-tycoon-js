// Historical behavior comparisons span the intentional FO-1 save-format break.
// Keep every gameplay field in the comparison and omit only this format marker.
export function behaviorJSON(state) {
  const { saveGeneration: _format, ...gameplay } = state;
  return JSON.stringify(gameplay);
}

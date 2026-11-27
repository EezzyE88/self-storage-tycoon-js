// CAP-1 (OCS Rev 1): one work ledger per worker, kept in hours on the staff record
// (workUsed / officeUsed) but always charged in whole minutes. No half-hour rounding.
export const OFFICE_SERVE_MIN = 25; // counter service time for one customer, in game minutes

export const toMin = (h) => Math.round((Number(h) || 0) * 60);
export const fromMin = (m) => m / 60;

// Half-hour-aligned values keep the established "7.5h" style; anything else shows minutes ("7h 35m").
export function fmtHours(h) {
  const m = Math.max(0, toMin(h));
  if (m % 30 === 0) return `${m / 60}h`;
  const hh = Math.floor(m / 60), mm = m % 60;
  return hh ? `${hh}h ${mm}m` : `${mm}m`;
}

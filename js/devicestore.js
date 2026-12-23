// This browser's small device-local store, or null where the browser refuses it. Reading the `localStorage` property can
// itself throw (all site data blocked, sandboxed page), so it is read here, inside a try, and never in a default argument.
// Null means "nothing is kept": callers already treat that as no stored value, and the save layer reports it separately.
export function deviceStore() { try { return globalThis.localStorage || null; } catch { return null; } }

/**
 * debugBus — a tiny DEV-only event bus for diagnosing translation failures.
 *
 * It is safe to import from production code: every method is a no-op unless
 * `import.meta.env.DEV` is true (Vite strips the DEV branch from production
 * builds via tree-shaking). UI code never depends on the React side of this;
 * it only publishes structured events through `debugEvent`.
 *
 * Events are kept in a bounded ring buffer so the panel can render the most
 * recent N without unbounded memory growth.
 *
 * Event shape:
 *   { t: number,      // epoch ms
 *     id: number,     // monotonic
 *     scope: string,  // e.g. 'provider', 'mymemory', 'deepl', 'factory'
 *     level: 'info' | 'warn' | 'error' | 'net',
 *     msg: string,
 *     data?: any }
 */

const MAX_EVENTS = 500;

const ENABLED = import.meta.env && import.meta.env.DEV === true;

const listeners = new Set();
let events = [];
let seq = 0;
let enabledFlag = ENABLED;

export function isDebugEnabled() {
  return enabledFlag;
}

/** Turn the bus on/off at runtime (used by the panel toggle). */
export function setDebugEnabled(on) {
  enabledFlag = ENABLED && !!on;
  publishInternal({ scope: 'bus', level: 'info', msg: `debug ${enabledFlag ? 'enabled' : 'disabled'}` });
}

/** Subscribe to new events. Returns an unsubscribe fn. */
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Get a snapshot of the buffered events (newest last). */
export function getEvents() {
  return events;
}

/** Clear the ring buffer. */
export function clearEvents() {
  events = [];
  listeners.forEach((fn) => fn(null));
}

function publishInternal(event) {
  if (!enabledFlag) return;
  events.push(event);
  if (events.length > MAX_EVENTS) events = events.slice(events.length - MAX_EVENTS);
  listeners.forEach((fn) => fn(event));
}

/**
 * Publish a debug event.
 * @param {{ scope?: string, level?: string, msg: string, data?: any }} e
 */
export function debugEvent(e) {
  if (!ENABLED || !enabledFlag) return;
  publishInternal({
    id: ++seq,
    t: Date.now(),
    scope: e.scope || 'app',
    level: e.level || 'info',
    msg: e.msg,
    data: e.data,
  });
}

/** Convenience for timing a block and recording latency. Returns a stop fn. */
export function timeEvent(scope, msg) {
  if (!ENABLED || !enabledFlag) return () => {};
  const start = performance.now();
  return (extra = {}) => {
    debugEvent({ scope, level: 'info', msg: `${msg} (${Math.round(performance.now() - start)}ms)`, data: extra });
  };
}

// Quietly record programmatic env at module load so the panel always has context.
if (ENABLED) {
  debugEvent({
    scope: 'env',
    level: 'info',
    msg: 'debug bus initialized',
    data: {
      VITE_TRANSLATE_PROVIDER: import.meta.env.VITE_TRANSLATE_PROVIDER ?? '(unset)',
      VITE_TRANSLATE_FROM: import.meta.env.VITE_TRANSLATE_FROM ?? '(unset)',
      VITE_TRANSLATE_TO: import.meta.env.VITE_TRANSLATE_TO ?? '(unset)',
      DEV: import.meta.env.DEV,
    },
  });
}

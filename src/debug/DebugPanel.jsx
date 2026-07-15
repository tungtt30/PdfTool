import { useEffect, useRef, useState } from 'react';
import {
  subscribe,
  getEvents,
  clearEvents,
  isDebugEnabled,
  setDebugEnabled,
  debugEvent,
} from './debugBus.js';

/**
 * DebugPanel — DEV-only floating console for diagnosing translation failures.
 * Rendered by App ONLY when import.meta.env.DEV is true, so it never reaches
 * production bundles.
 *
 * Shows:
 *   - provider/env config
 *   - a live, color-coded event log (factory / mymemory / deepl / net / error)
 *   - a "run self-test" button that translates a known sentence and logs the result,
 *     so you can reproduce "translation not working" without loading a PDF.
 */
const LEVEL_COLOR = {
  info: '#60a5fa',
  warn: '#fbbf24',
  error: '#f87171',
  net: '#34d399',
};

export default function DebugPanel() {
  const [events, setEvents] = useState(() => (isDebugEnabled() ? getEvents() : []));
  const [open, setOpen] = useState(true);
  const [enabled, setEnabled] = useState(isDebugEnabled());
  const logRef = useRef(null);

  useEffect(() => {
    if (!isDebugEnabled()) return;
    const unsub = subscribe((e) => {
      if (e === null) {
        setEvents([]);
        return;
      }
      setEvents(getEvents());
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (logRef.current && open) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [events, open]);

  const toggleEnabled = () => {
    const next = !enabled;
    setDebugEnabled(next);
    setEnabled(next);
    setEvents(next ? getEvents() : []);
  };

  const runSelfTest = async () => {
    debugEvent({ scope: 'selftest', level: 'info', msg: 'self-test started' });
    try {
      const { createProvider } = await import('../core/translation/providerFactory.js');
      const p = createProvider();
      const res = await p.translate(['Hello world', 'This is a test sentence.']);
      debugEvent({
        scope: 'selftest',
        level: 'info',
        msg: `self-test result: ${JSON.stringify(res)}`,
        data: { res },
      });
    } catch (err) {
      debugEvent({ scope: 'selftest', level: 'error', msg: 'self-test threw', data: { error: String(err?.message || err) } });
    }
  };

  if (!isDebugEnabled()) return null;

  return (
    <div
      style={{
        position: 'fixed',
        right: 12,
        bottom: 12,
        zIndex: 9999,
        width: open ? 420 : 'auto',
        maxHeight: open ? '70vh' : 'auto',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: 11,
        background: 'rgba(17,24,39,0.95)',
        color: '#e5e7eb',
        border: '1px solid #374151',
        borderRadius: 8,
        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 8px',
          background: '#111827',
          borderBottom: '1px solid #374151',
        }}
      >
        <strong style={{ color: '#f87171' }}>DEBUG</strong>
        <button onClick={toggleEnabled} style={btn(enabled ? '#065f46' : '#374151')}>
          {enabled ? 'live' : 'paused'}
        </button>
        <button onClick={runSelfTest} style={btn('#1e3a8a')}>self-test</button>
        <button onClick={() => clearEvents()} style={btn('#374151')}>clear</button>
        <button onClick={() => setOpen((o) => !o)} style={btn('#374151')}>
          {open ? '–' : '▸'}
        </button>
      </div>

      {open && (
        <div ref={logRef} style={{ overflowY: 'auto', padding: 8, lineHeight: 1.5 }}>
          {events.length === 0 && (
            <div style={{ color: '#6b7280' }}>no events yet — load a PDF or run self-test.</div>
          )}
          {events.map((e) => (
            <div key={e.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '2px 0' }}>
              <span style={{ color: '#6b7280' }}>{new Date(e.t).toLocaleTimeString()} </span>
              <span style={{ color: LEVEL_COLOR[e.level] || '#9ca3af' }}>[{e.level}]</span>{' '}
              <span style={{ color: '#93c5fd' }}>{e.scope}</span>{' '}
              <span>{e.msg}</span>
              {e.data != null && (
                <pre style={{ margin: '2px 0 4px', color: '#9ca3af', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                  {safeStringify(e.data)}
                </pre>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function btn(bg) {
  return {
    background: bg,
    color: '#e5e7eb',
    border: '1px solid #374151',
    borderRadius: 4,
    padding: '2px 6px',
    cursor: 'pointer',
    fontSize: 10,
  };
}

function safeStringify(v) {
  try {
    return typeof v === 'string' ? v : JSON.stringify(v, null, 2);
  } catch {
    return String(v);
  }
}

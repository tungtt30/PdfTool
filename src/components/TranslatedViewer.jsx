import { useEffect, useRef } from 'react';

/**
 * TranslatedViewer — right pane: same original page canvas as background, with translated
 * text overlaid at the original span coordinates. Hovering a translated span highlights the
 * matching original span (and vice-versa) via shared data-span-id.
 */
export default function TranslatedViewer({
  page,
  scale = 1.5,
  textItems = [],
  translations = [],
  hoveredId,
  onHover,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    if (!page || !canvasRef.current) return;
    import('../core/pdf/pdfRenderer.js').then(async ({ renderPageToCanvas }) => {
      if (cancelled) return;
      await renderPageToCanvas(page, canvasRef.current, scale);
    });
    return () => {
      cancelled = true;
    };
  }, [page, scale]);

  return (
    <div className="relative inline-block" style={{ position: 'relative' }}>
      <canvas ref={canvasRef} className="block" />
      <div className="absolute inset-0">
        {textItems.map((item, idx) => (
          <span
            key={item.id}
            data-span-id={item.id}
            className={`text-span${hoveredId === item.id ? ' highlight' : ''}`}
            style={{
              left: item.x,
              top: item.y,
              fontSize: item.fontSize,
              lineHeight: 1.2,
              color: '#1f2937',
              background: 'rgba(255,255,255,0.82)',
              padding: '0 1px',
            }}
            onMouseEnter={() => onHover && onHover(item.id)}
            onMouseLeave={() => onHover && onHover(null)}
          >
            {translations[idx] || item.str}
          </span>
        ))}
      </div>
    </div>
  );
}
import { useEffect, useRef } from 'react';

/**
 * PdfViewer — left pane: renders the original PDF page to a canvas (layout intact)
 * and overlays the original text spans for hover-sync with the translation pane.
 */
export default function PdfViewer({ page, scale = 1.5, textItems = [], hoveredId, onHover }) {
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
        {textItems.map((item) => (
          <span
            key={item.id}
            data-span-id={item.id}
            className={`text-span${hoveredId === item.id ? ' highlight' : ''}`}
            style={{
              left: item.x,
              top: item.y,
              fontSize: item.fontSize,
              lineHeight: 1,
              color: 'transparent',
            }}
            onMouseEnter={() => onHover && onHover(item.id)}
            onMouseLeave={() => onHover && onHover(null)}
          >
            {item.str}
          </span>
        ))}
      </div>
    </div>
  );
}
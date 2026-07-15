import { useCallback, useEffect, useMemo, useState } from 'react';
import Toolbar from './components/Toolbar.jsx';
import PdfViewer from './components/PdfViewer.jsx';
import TranslatedViewer from './components/TranslatedViewer.jsx';
import { createProvider } from './core/translation/providerFactory.js';
import { loadGlossary } from './core/translation/glossary.js';
import { loadPdf, extractPageText } from './core/pdf/pdfExtractor.js';

const SCALE = 1.5;

// DEV-only debug console. `import.meta.env.DEV` is false in production builds,
// so both this import binding and the <DebugPanel/> render below are stripped.
const DebugPanel = import.meta.env.DEV
  ? (await import('./debug/DebugPanel.jsx')).default
  : null;

export default function App() {
  const provider = useMemo(() => createProvider(), []);
  const glossary = useMemo(() => loadGlossary(), []);

  const [doc, setDoc] = useState(null);
  const [page, setPage] = useState(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [textItems, setTextItems] = useState([]);
  const [translations, setTranslations] = useState([]);
  const [hoveredId, setHoveredId] = useState(null);
  const [error, setError] = useState(null);

  const handleFile = useCallback(async (file) => {
    setLoading(true);
    setError(null);
    try {
      const buf = await file.arrayBuffer();
      const pdf = await loadPdf(buf);
      setDoc(pdf);
      setNumPages(pdf.numPages);
      setPageNum(1);
    } catch (e) {
      setError('Không thể mở PDF: ' + e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load the current page + extract text whenever page changes.
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    (async () => {
      const p = await doc.getPage(pageNum);
      if (cancelled) return;
      setPage(p);
      const { items } = await extractPageText(p, SCALE);
      if (cancelled) return;
      setTextItems(items);
      setTranslations([]);
      try {
        const segs = items.map((it) => it.str);
        const result = await provider.translate(segs, { glossary });
        if (!cancelled) setTranslations(result);
      } catch (e) {
        if (!cancelled) setError('Lỗi dịch: ' + e.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [doc, pageNum, provider, glossary]);

  return (
    <div className="flex h-full flex-col bg-gray-100">
      <Toolbar
        onFile={handleFile}
        pageNum={pageNum}
        numPages={numPages}
        onPrev={() => setPageNum((n) => Math.max(1, n - 1))}
        onNext={() => setPageNum((n) => Math.min(numPages, n + 1))}
        loading={loading}
      />
      {error && (
        <div className="bg-red-100 px-4 py-2 text-sm text-red-700">{error}</div>
      )}
      <div className="flex flex-1 overflow-auto">
        <div className="flex-1 overflow-auto border-r border-gray-300 p-4">
          <h2 className="mb-2 text-xs font-semibold uppercase text-gray-500">Bản gốc</h2>
          {doc && page ? (
            <PdfViewer
              page={page}
              scale={SCALE}
              textItems={textItems}
              hoveredId={hoveredId}
              onHover={setHoveredId}
            />
          ) : (
            <EmptyState />
          )}
        </div>
        <div className="flex-1 overflow-auto p-4">
          <h2 className="mb-2 text-xs font-semibold uppercase text-gray-500">Bản dịch</h2>
          {doc && page ? (
            <TranslatedViewer
              page={page}
              scale={SCALE}
              textItems={textItems}
              translations={translations}
              hoveredId={hoveredId}
              onHover={setHoveredId}
            />
          ) : (
            <EmptyState />
          )}
        </div>
      </div>
      {DebugPanel && <DebugPanel />}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex h-64 items-center justify-center text-sm text-gray-400">
      Chọn một file PDF để bắt đầu.
    </div>
  );
}
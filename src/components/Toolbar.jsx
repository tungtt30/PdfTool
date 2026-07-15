import { useRef } from 'react';

/**
 * Toolbar — file upload + page navigation. Kept presentational; logic lives in App.
 */
export default function Toolbar({ onFile, pageNum, numPages, onPrev, onNext, loading }) {
  const inputRef = useRef(null);

  return (
    <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-2">
      <button
        className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        onClick={() => inputRef.current?.click()}
        disabled={loading}
      >
        {loading ? 'Đang xử lý…' : 'Mở PDF'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
        }}
      />
      <div className="ml-auto flex items-center gap-2 text-sm">
        <button
          className="rounded border px-2 py-1 disabled:opacity-40"
          onClick={onPrev}
          disabled={pageNum <= 1}
        >
          ‹
        </button>
        <span>
          Trang {pageNum} / {numPages || '?'}
        </span>
        <button
          className="rounded border px-2 py-1 disabled:opacity-40"
          onClick={onNext}
          disabled={pageNum >= (numPages || 1)}
        >
          ›
        </button>
      </div>
    </div>
  );
}
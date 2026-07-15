import * as pdfjsLib from 'pdfjs-dist';

// Vercel/static-safe worker resolution.
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).href;

/**
 * Loads a PDF document from an ArrayBuffer.
 * @param {ArrayBuffer} data
 * @returns {Promise<import('pdfjs-dist').PDFDocumentProxy>}
 */
export async function loadPdf(data) {
  return pdfjsLib.getDocument({ data }).promise;
}

/**
 * Extract text items with coordinates for a page.
 * pdf.js transforms are [a, b, c, d, e, f] where e,f are x,y in PDF space (origin bottom-left).
 * We convert to top-left origin using the viewport.
 *
 * @param {import('pdfjs-dist').PDFPageProxy} page
 * @param {number} scale
 * @returns {Promise<{width:number,height:number, items: Array<{id:number,str:string,x:number,y:number,width:number,height:number,fontSize:number}>}>}
 */
export async function extractPageText(page, scale = 1.5) {
  const viewport = page.getViewport({ scale });
  const textContent = await page.getTextContent();

  const items = [];
  let id = 0;
  for (const item of textContent.items) {
    if (!item.str || !item.str.trim()) continue;
    const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
    // tx[4], tx[5] = x, y (top-left). fontSize ~ sqrt(a^2 + b^2) * scale
    const x = tx[4];
    const y = tx[5];
    const fontSize = Math.hypot(item.transform[2], item.transform[3]) * scale;
    const width = (item.width || item.str.length * fontSize * 0.5) * scale;
    const height = fontSize;

    items.push({
      id: id++,
      str: item.str,
      x,
      y: y - height, // top-left y for absolutely positioned div
      width,
      height,
      fontSize,
    });
  }

  return {
    width: viewport.width,
    height: viewport.height,
    items,
  };
}

export { pdfjsLib };
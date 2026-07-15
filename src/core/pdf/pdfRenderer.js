import { pdfjsLib } from './pdfExtractor.js';

/**
 * Renders a PDF page to a canvas, preserving the original layout (images/charts/vectors).
 * The translated text is overlaid separately by the UI; this only draws the page image.
 *
 * @param {import('pdfjs-dist').PDFPageProxy} page
 * @param {HTMLCanvasElement} canvas
 * @param {number} scale
 * @returns {Promise<{width:number,height:number}>}
 */
export async function renderPageToCanvas(page, canvas, scale = 1.5) {
  const viewport = page.getViewport({ scale });
  const context = canvas.getContext('2d');
  canvas.width = viewport.width;
  canvas.height = viewport.height;

  await page.render({ canvasContext: context, viewport }).promise;
  return { width: viewport.width, height: viewport.height };
}

export { pdfjsLib };
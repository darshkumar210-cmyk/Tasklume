import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export async function loadPdfJsDocument(data: ArrayBuffer) {
  const copy = data.slice(0);
  const loadingTask = pdfjsLib.getDocument({ data: copy });
  return loadingTask.promise;
}

export async function renderPdfPageToDataUrl(
  pdfDoc: Awaited<ReturnType<typeof loadPdfJsDocument>>,
  pageNumber: number,
  scale = 0.5,
  mimeType: 'image/png' | 'image/jpeg' = 'image/png',
  quality = 0.9,
): Promise<{ dataUrl: string; width: number; height: number; blob: Blob }> {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable in this browser.');
  }

  if (mimeType === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  await page.render({ canvasContext: ctx, viewport, canvas }).promise;

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to render page image.'))),
      mimeType,
      quality,
    );
  });

  const dataUrl = canvas.toDataURL(mimeType, quality);
  return {
    dataUrl,
    width: canvas.width,
    height: canvas.height,
    blob,
  };
}

export function parsePageRangeExpression(expr: string, totalPages: number): number[] {
  const cleaned = expr.trim();
  if (!cleaned) {
    throw new Error('Enter at least one page number or range (for example: 1, 3-5).');
  }

  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);
  const indices: number[] = [];
  const seen = new Set<number>();

  for (const part of parts) {
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        throw new Error(`Range "${part}" is outside the document page count (1–${totalPages}).`);
      }
      const step = start <= end ? 1 : -1;
      for (let p = start; step > 0 ? p <= end : p >= end; p += step) {
        if (!seen.has(p - 1)) {
          seen.add(p - 1);
          indices.push(p - 1);
        }
      }
    } else if (/^\d+$/.test(part)) {
      const num = Number(part);
      if (num < 1 || num > totalPages) {
        throw new Error(`Page ${num} is outside the document page count (1–${totalPages}).`);
      }
      if (!seen.has(num - 1)) {
        seen.add(num - 1);
        indices.push(num - 1);
      }
    } else {
      throw new Error(`Invalid page syntax "${part}". Use numbers or ranges like "1, 3-5".`);
    }
  }

  return indices;
}

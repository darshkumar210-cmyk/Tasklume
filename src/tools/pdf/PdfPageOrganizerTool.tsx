import { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { ArrowLeft, ArrowRight, CheckCircle2, Download, Loader2, RotateCw, Trash2, Undo2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, reportToolEvent, stripFileExtension } from '../../utils/format';
import { loadPdfJsDocument, renderPdfPageToDataUrl } from '../../utils/pdfjs';

interface OrganizedPage {
  id: string;
  originalIndex: number;
  pageNumber: number;
  rotation: number;
  thumbUrl?: string;
}

export default function PdfPageOrganizerTool() {
  const [source, setSource] = useState<{ file: File; bytes: ArrayBuffer; pageCount: number } | null>(null);
  const [initialPages, setInitialPages] = useState<OrganizedPage[]>([]);
  const [pages, setPages] = useState<OrganizedPage[]>([]);
  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<{ blob: Blob; pages: number } | null>(null);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    setError(null);
    setOutputBlob(null);
    setPages([]);

    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const pageCount = doc.getPageCount();
      setSource({ file, bytes, pageCount });
      setLoadingThumbs(true);

      const pdfJsDoc = await loadPdfJsDocument(bytes);
      const loaded: OrganizedPage[] = [];
      const previewLimit = Math.min(pageCount, 48);

      for (let i = 1; i <= pageCount; i += 1) {
        let thumbUrl: string | undefined;
        if (i <= previewLimit) {
          const rendered = await renderPdfPageToDataUrl(pdfJsDoc, i, 0.35, 'image/jpeg', 0.75);
          thumbUrl = rendered.dataUrl;
        }
        loaded.push({
          id: `page-${i}-${crypto.randomUUID()}`,
          originalIndex: i - 1,
          pageNumber: i,
          rotation: 0,
          thumbUrl,
        });
      }

      setInitialPages(loaded);
      setPages(loaded);
    } catch {
      setError(`Could not open "${file.name}". Ensure it is a valid, unencrypted PDF.`);
      setSource(null);
    } finally {
      setLoadingThumbs(false);
    }
  };

  const movePage = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= pages.length) return;
    setOutputBlob(null);
    setPages((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const rotatePage = (id: string) => {
    setOutputBlob(null);
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, rotation: (p.rotation + 90) % 360 } : p)),
    );
  };

  const deletePage = (id: string) => {
    if (pages.length <= 1) {
      setError('A PDF must contain at least one page.');
      return;
    }
    setError(null);
    setOutputBlob(null);
    setPages((prev) => prev.filter((p) => p.id !== id));
  };

  const handleExport = async () => {
    if (!source || pages.length === 0) return;
    setProcessing(true);
    setError(null);
    setOutputBlob(null);

    try {
      const srcDoc = await PDFDocument.load(source.bytes);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(
        srcDoc,
        pages.map((p) => p.originalIndex),
      );

      copied.forEach((copiedPage, idx) => {
        const addedRotation = pages[idx].rotation;
        if (addedRotation !== 0) {
          const current = copiedPage.getRotation().angle;
          copiedPage.setRotation(degrees((current + addedRotation) % 360));
        }
        outDoc.addPage(copiedPage);
      });

      const outBytes = await outDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      setOutputBlob({ blob, pages: pages.length });
      reportToolEvent('pdf-page-organizer', 'complete', 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export organized PDF.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        maxFileSizeBytes={80 * 1024 * 1024}
        label="Drop a PDF to reorder, rotate, or delete pages"
        hint="Up to 80 MB · Lossless page rotation and ordering"
        validateFile={(file) =>
          file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
            ? null
            : `"${file.name}" is not a PDF file.`
        }
        onFilesSelected={handleFile}
      />

      {source && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{source.file.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Showing {pages.length} of {source.pageCount} original pages
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPages(initialPages);
                  setOutputBlob(null);
                  setError(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Order
              </button>
              <button
                type="button"
                onClick={handleExport}
                disabled={processing || pages.length === 0}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-1.5 text-xs font-semibold text-white transition-colors disabled:opacity-50"
              >
                {processing && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                Export Organized PDF
              </button>
            </div>
          </div>

          {loadingThumbs && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Loading page thumbnails...
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {pages.map((page, idx) => (
              <div
                key={page.id}
                className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3"
              >
                <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {page.thumbUrl ? (
                    <img
                      src={page.thumbUrl}
                      alt={`Original page ${page.pageNumber}`}
                      style={{ transform: `rotate(${page.rotation}deg)` }}
                      className="max-h-full max-w-full object-contain transition-transform duration-150"
                    />
                  ) : (
                    <span className="font-mono text-xs text-slate-400">Page {page.pageNumber}</span>
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  <span>Pos {idx + 1}</span>
                  <span>Orig P.{page.pageNumber}</span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-1 border-t border-slate-100 dark:border-slate-800 pt-2">
                  <button
                    type="button"
                    onClick={() => movePage(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move page ${page.pageNumber} left`}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => movePage(idx, 1)}
                    disabled={idx === pages.length - 1}
                    aria-label={`Move page ${page.pageNumber} right`}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => rotatePage(page.id)}
                    aria-label={`Rotate page ${page.pageNumber} 90 degrees`}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePage(page.id)}
                    aria-label={`Delete page ${page.pageNumber}`}
                    className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {outputBlob && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Organized PDF ready
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                {outputBlob.pages} page{outputBlob.pages === 1 ? '' : 's'} · {formatBytes(outputBlob.blob.size)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                outputBlob.blob,
                `${stripFileExtension(source?.file.name || 'document')}-organized.pdf`,
              )
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Organized PDF
          </button>
        </div>
      )}
    </div>
  );
}

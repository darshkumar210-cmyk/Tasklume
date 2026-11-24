import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Check, CheckCircle2, Download, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, reportToolEvent, stripFileExtension } from '../../utils/format';
import { loadPdfJsDocument, parsePageRangeExpression, renderPdfPageToDataUrl } from '../../utils/pdfjs';

interface PageThumb {
  pageNumber: number;
  thumbUrl?: string;
}

export default function PdfPageExtractorTool() {
  const [source, setSource] = useState<{ file: File; bytes: ArrayBuffer; pageCount: number } | null>(null);
  const [thumbs, setThumbs] = useState<PageThumb[]>([]);
  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<{ blob: Blob; pages: number } | null>(null);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    setError(null);
    setOutputBlob(null);
    setThumbs([]);
    setSelectedPages([]);

    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const pageCount = doc.getPageCount();
      setSource({ file, bytes, pageCount });
      setRangeText(pageCount > 1 ? '1' : '1');
      setSelectedPages([1]);

      setLoadingThumbs(true);
      const pdfJsDoc = await loadPdfJsDocument(bytes);
      const previewLimit = Math.min(pageCount, 40);
      const rendered: PageThumb[] = [];
      for (let i = 1; i <= previewLimit; i += 1) {
        const res = await renderPdfPageToDataUrl(pdfJsDoc, i, 0.35, 'image/jpeg', 0.75);
        rendered.push({ pageNumber: i, thumbUrl: res.dataUrl });
      }
      for (let i = previewLimit + 1; i <= pageCount; i += 1) {
        rendered.push({ pageNumber: i });
      }
      setThumbs(rendered);
    } catch {
      setError(`Could not read "${file.name}". Ensure it is a valid, unencrypted PDF.`);
      setSource(null);
    } finally {
      setLoadingThumbs(false);
    }
  };

  const togglePage = (pageNum: number) => {
    setOutputBlob(null);
    setSelectedPages((prev) => {
      const next = prev.includes(pageNum)
        ? prev.filter((p) => p !== pageNum)
        : [...prev, pageNum].sort((a, b) => a - b);
      setRangeText(next.join(', '));
      return next;
    });
  };

  const handleRangeChange = (val: string) => {
    setRangeText(val);
    setOutputBlob(null);
    if (!source) return;
    try {
      const indices = parsePageRangeExpression(val, source.pageCount);
      setSelectedPages(indices.map((idx) => idx + 1));
      setError(null);
    } catch {
      // Allow user to finish typing range syntax
    }
  };

  const handleExtract = async () => {
    if (!source) return;
    setProcessing(true);
    setError(null);
    setOutputBlob(null);

    try {
      const indices = parsePageRangeExpression(rangeText, source.pageCount);
      const srcDoc = await PDFDocument.load(source.bytes);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(srcDoc, indices);
      for (const page of copied) {
        outDoc.addPage(page);
      }
      const outBytes = await outDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      setOutputBlob({ blob, pages: indices.length });
      reportToolEvent('pdf-page-extractor', 'complete', 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to extract selected pages.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        maxFileSizeBytes={80 * 1024 * 1024}
        label="Drop a PDF file to extract pages"
        hint="Up to 80 MB · Click thumbnails or type page ranges"
        validateFile={(file) =>
          file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
            ? null
            : `"${file.name}" is not a PDF file.`
        }
        onFilesSelected={handleFile}
      />

      {source && (
        <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{source.file.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {source.pageCount} pages · {formatBytes(source.file.size)}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  const all = Array.from({ length: source.pageCount }, (_, i) => i + 1);
                  setSelectedPages(all);
                  setRangeText(`1-${source.pageCount}`);
                }}
                className="text-blue-700 dark:text-blue-400 hover:underline"
              >
                Select all
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedPages([]);
                  setRangeText('');
                }}
                className="text-slate-500 hover:underline"
              >
                Clear selection
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Pages to extract (e.g. <span className="font-mono">1, 3-5, 8</span>)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={rangeText}
                onChange={(e) => handleRangeChange(e.target.value)}
                placeholder="1, 3-5"
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleExtract}
                disabled={processing || !rangeText.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Extract Pages
              </button>
            </div>
          </div>

          {loadingThumbs && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-2">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Rendering page previews...
            </div>
          )}

          {thumbs.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 max-h-96 overflow-y-auto pt-2">
              {thumbs.map((thumb) => {
                const isSelected = selectedPages.includes(thumb.pageNumber);
                return (
                  <button
                    key={thumb.pageNumber}
                    type="button"
                    onClick={() => togglePage(thumb.pageNumber)}
                    className={`relative flex flex-col items-center rounded-lg border p-2 transition-colors ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="relative w-full aspect-[3/4] overflow-hidden rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      {thumb.thumbUrl ? (
                        <img
                          src={thumb.thumbUrl}
                          alt={`Page ${thumb.pageNumber}`}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="font-mono text-xs text-slate-400">P.{thumb.pageNumber}</span>
                      )}
                      {isSelected && (
                        <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                    <span className="mt-1.5 font-mono text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                      Page {thumb.pageNumber}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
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
                Extracted PDF ready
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
                `${stripFileExtension(source?.file.name || 'document')}-extracted.pdf`,
              )
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Extracted PDF
          </button>
        </div>
      )}
    </div>
  );
}

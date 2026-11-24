import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { AlertTriangle, CheckCircle2, Download, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, reportToolEvent, stripFileExtension } from '../../utils/format';
import { loadPdfJsDocument, renderPdfPageToDataUrl } from '../../utils/pdfjs';

export default function PdfCompressorTool() {
  const [source, setSource] = useState<{ file: File; bytes: ArrayBuffer; pageCount: number } | null>(null);
  const [mode, setMode] = useState<'structural' | 'raster'>('structural');
  const [quality, setQuality] = useState(0.68);
  const [scale, setScale] = useState(1.25);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    blob: Blob;
    originalSize: number;
    outputSize: number;
    reduced: boolean;
  } | null>(null);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    setError(null);
    setResult(null);
    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      setSource({ file, bytes, pageCount: doc.getPageCount() });
    } catch {
      setError(`Could not open "${file.name}". Ensure it is a valid, unencrypted PDF.`);
      setSource(null);
    }
  };

  const handleCompress = async () => {
    if (!source) return;
    setProcessing(true);
    setError(null);
    setResult(null);
    setProgress('Analyzing PDF streams...');

    try {
      let outBytes: Uint8Array;

      if (mode === 'structural') {
        const srcDoc = await PDFDocument.load(source.bytes);
        const cleanDoc = await PDFDocument.create();
        const copied = await cleanDoc.copyPages(srcDoc, srcDoc.getPageIndices());
        for (const page of copied) {
          cleanDoc.addPage(page);
        }
        outBytes = await cleanDoc.save({ useObjectStreams: true, addDefaultPage: false });
      } else {
        const pdfJsDoc = await loadPdfJsDocument(source.bytes);
        const outDoc = await PDFDocument.create();
        for (let p = 1; p <= source.pageCount; p += 1) {
          setProgress(`Optimizing page ${p} of ${source.pageCount}...`);
          const rendered = await renderPdfPageToDataUrl(pdfJsDoc, p, scale, 'image/jpeg', quality);
          const jpgBuffer = await rendered.blob.arrayBuffer();
          const jpgImage = await outDoc.embedJpg(jpgBuffer);
          const origPage = await pdfJsDoc.getPage(p);
          const origViewport = origPage.getViewport({ scale: 1 });
          const page = outDoc.addPage([origViewport.width, origViewport.height]);
          page.drawImage(jpgImage, {
            x: 0,
            y: 0,
            width: origViewport.width,
            height: origViewport.height,
          });
        }
        outBytes = await outDoc.save({ useObjectStreams: true });
      }

      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      const reduced = blob.size < source.file.size;
      setResult({
        blob,
        originalSize: source.file.size,
        outputSize: blob.size,
        reduced,
      });
      reportToolEvent('pdf-compressor', 'complete', 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF optimization failed.');
    } finally {
      setProcessing(false);
      setProgress('');
    }
  };

  const savingsPct =
    result && result.originalSize > 0
      ? (((result.originalSize - result.outputSize) / result.originalSize) * 100).toFixed(1)
      : '0';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        maxFileSizeBytes={60 * 1024 * 1024}
        label="Drop a PDF file to optimize"
        hint="Up to 60 MB · Verified real byte comparison"
        validateFile={(file) =>
          file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
            ? null
            : `"${file.name}" is not a PDF file.`
        }
        onFilesSelected={handleFile}
      />

      {source && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{source.file.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {source.pageCount} pages · Original size: {formatBytes(source.file.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSource(null);
                setResult(null);
              }}
              className="text-xs text-slate-500 hover:text-red-600 dark:hover:text-red-400"
            >
              Remove file
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setMode('structural')}
              className={`rounded-lg border p-3.5 text-left transition-colors ${
                mode === 'structural'
                  ? 'border-blue-600 bg-blue-50/60 dark:border-blue-400 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
              }`}
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Lossless Structural Cleanup
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Preserves selectable text and vectors while repacking PDF object streams.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('raster')}
              className={`rounded-lg border p-3.5 text-left transition-colors ${
                mode === 'raster'
                  ? 'border-blue-600 bg-blue-50/60 dark:border-blue-400 dark:bg-blue-950/30'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
              }`}
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Scan / Image Optimization
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Re-compresses heavy scanned pages at web JPEG quality (converts pages to images).
              </p>
            </button>
          </div>

          {mode === 'raster' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                JPEG Quality: <span className="font-mono tabular-nums">{Math.round(quality * 100)}%</span>
                <input
                  type="range"
                  min={0.3}
                  max={0.92}
                  step={0.05}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-1.5 w-full accent-blue-600"
                />
              </label>

              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Render Resolution: <span className="font-mono tabular-nums">{scale}x</span>
                <input
                  type="range"
                  min={0.75}
                  max={2}
                  step={0.25}
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="mt-1.5 w-full accent-blue-600"
                />
              </label>
            </div>
          )}

          <button
            type="button"
            onClick={handleCompress}
            disabled={processing}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {processing ? progress || 'Optimizing...' : 'Optimize PDF'}
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {result && result.reduced && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                Reduced by {savingsPct}% ({formatBytes(result.originalSize)} → {formatBytes(result.outputSize)})
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Processed locally without uploading your document.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadBlob(
                result.blob,
                `${stripFileExtension(source?.file.name || 'document')}-compressed.pdf`,
              )
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Compressed PDF
          </button>
        </div>
      )}

      {result && !result.reduced && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-2"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                File size did not decrease ({formatBytes(result.originalSize)} → {formatBytes(result.outputSize)})
              </p>
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                {mode === 'structural'
                  ? 'This PDF already uses compact compressed streams. Keep your original file, or switch to "Scan / Image Optimization" if the PDF contains large scanned pages.'
                  : 'At this resolution and quality setting, the re-encoded pages are larger than the original file. Lower the JPEG quality or resolution slider and try again.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

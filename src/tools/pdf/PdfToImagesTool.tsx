import { useState } from 'react';
import JSZip from 'jszip';
import { Archive, CheckCircle2, Download, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, reportToolEvent, stripFileExtension } from '../../utils/format';
import { loadPdfJsDocument, renderPdfPageToDataUrl } from '../../utils/pdfjs';

interface RenderedImage {
  pageNumber: number;
  filename: string;
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
}

export default function PdfToImagesTool() {
  const [source, setSource] = useState<{ file: File; bytes: ArrayBuffer; pageCount: number } | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [scale, setScale] = useState<number>(1.5);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<RenderedImage[]>([]);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    setError(null);
    setImages([]);

    try {
      const bytes = await file.arrayBuffer();
      const doc = await loadPdfJsDocument(bytes);
      setSource({ file, bytes, pageCount: doc.numPages });
    } catch {
      setError(`Could not open "${file.name}". Ensure it is a valid, unencrypted PDF.`);
      setSource(null);
    }
  };

  const handleConvert = async () => {
    if (!source) return;
    setProcessing(true);
    setError(null);
    setImages([]);

    try {
      const pdfDoc = await loadPdfJsDocument(source.bytes);
      const baseName = stripFileExtension(source.file.name);
      const ext = format === 'image/png' ? 'png' : 'jpg';
      const rendered: RenderedImage[] = [];

      for (let p = 1; p <= source.pageCount; p += 1) {
        setProgress(`Rendering page ${p} of ${source.pageCount}...`);
        const res = await renderPdfPageToDataUrl(pdfDoc, p, scale, format, 0.9);
        rendered.push({
          pageNumber: p,
          filename: `${baseName}-page-${p}.${ext}`,
          dataUrl: res.dataUrl,
          blob: res.blob,
          width: res.width,
          height: res.height,
        });
      }

      setImages(rendered);
      reportToolEvent('pdf-to-images', 'complete', 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert PDF pages.');
    } finally {
      setProcessing(false);
      setProgress('');
    }
  };

  const handleDownloadZip = async () => {
    if (!source || images.length === 0) return;
    const zip = new JSZip();
    for (const img of images) {
      zip.file(img.filename, img.blob);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, `${stripFileExtension(source.file.name)}-images.zip`);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        maxFileSizeBytes={60 * 1024 * 1024}
        label="Drop a PDF to export pages as PNG or JPG images"
        hint="Up to 60 MB · Rendered locally via PDF.js"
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
                {source.pageCount} page{source.pageCount === 1 ? '' : 's'} · {formatBytes(source.file.size)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Output Image Format
              </span>
              <div className="flex gap-2">
                {[
                  { label: 'PNG (Lossless)', value: 'image/png' as const },
                  { label: 'JPG (Compact)', value: 'image/jpeg' as const },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFormat(opt.value)}
                    className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      format === opt.value
                        ? 'bg-blue-600 text-white dark:bg-blue-600'
                        : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Resolution Scale
              </span>
              <div className="flex gap-2">
                {[
                  { label: '1x (72 DPI)', value: 1 },
                  { label: '1.5x (108 DPI)', value: 1.5 },
                  { label: '2x (144 DPI)', value: 2 },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setScale(opt.value)}
                    className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      scale === opt.value
                        ? 'bg-blue-600 text-white dark:bg-blue-600'
                        : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConvert}
            disabled={processing}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {processing ? progress || 'Rendering pages...' : 'Convert Pages to Images'}
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {images.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                Rendered {images.length} page image{images.length === 1 ? '' : 's'}
              </span>
            </div>
            {images.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadZip}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200"
              >
                <Archive className="h-4 w-4" aria-hidden="true" />
                Download All (.zip)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((img) => (
              <div
                key={img.pageNumber}
                className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3"
              >
                <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                  <img
                    src={img.dataUrl}
                    alt={`Converted page ${img.pageNumber}`}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Page {img.pageNumber}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {img.width}×{img.height} · {formatBytes(img.blob.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(img.blob, img.filename)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Save
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

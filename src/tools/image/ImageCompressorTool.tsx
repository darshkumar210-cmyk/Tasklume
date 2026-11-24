import { useState } from 'react';
import imageCompression from 'browser-image-compression';
import { AlertTriangle, CheckCircle2, Download, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, reportToolEvent, stripFileExtension } from '../../utils/format';

export default function ImageCompressorTool() {
  const [source, setSource] = useState<{ file: File; previewUrl: string; width: number; height: number } | null>(null);
  const [quality, setQuality] = useState(0.78);
  const [maxDimension, setMaxDimension] = useState<number>(1920);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; previewUrl: string; smaller: boolean } | null>(null);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    setError(null);
    setResult(null);

    const previewUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setSource({ file, previewUrl, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(previewUrl);
      setError(`Could not decode "${file.name}". Please upload a valid JPG, PNG, or WebP image.`);
    };
    img.src = previewUrl;
  };

  const handleCompress = async () => {
    if (!source) return;
    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      const compressed = await imageCompression(source.file, {
        initialQuality: quality,
        maxWidthOrHeight: maxDimension > 0 ? maxDimension : undefined,
        useWebWorker: true,
        alwaysKeepResolution: maxDimension === 0,
      });

      const previewUrl = URL.createObjectURL(compressed);
      setResult({
        blob: compressed,
        previewUrl,
        smaller: compressed.size < source.file.size,
      });
      reportToolEvent('image-compressor', 'complete', 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress image.');
    } finally {
      setProcessing(false);
    }
  };

  const savingsPct =
    source && result && source.file.size > 0
      ? (((source.file.size - result.blob.size) / source.file.size) * 100).toFixed(1)
      : '0';

  const ext = source?.file.type === 'image/png' ? 'png' : source?.file.type === 'image/webp' ? 'webp' : 'jpg';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        maxFileSizeBytes={30 * 1024 * 1024}
        label="Drop a JPG, PNG, or WebP image to compress"
        hint="Up to 30 MB · Runs locally using Web Workers"
        validateFile={(file) =>
          ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
            ? null
            : `"${file.name}" is not a supported JPG, PNG, or WebP image.`
        }
        onFilesSelected={handleFile}
      />

      {source && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{source.file.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {source.width}×{source.height} px · {formatBytes(source.file.size)}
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
              Remove
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Quality: <span className="font-mono tabular-nums">{Math.round(quality * 100)}%</span>
              <input
                type="range"
                min={0.15}
                max={0.95}
                step={0.05}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-1.5 w-full accent-blue-600"
              />
            </label>

            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Max Width / Height
              <select
                value={maxDimension}
                onChange={(e) => setMaxDimension(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value={0}>Keep original dimensions</option>
                <option value={2560}>2560 px (2K)</option>
                <option value={1920}>1920 px (Full HD)</option>
                <option value={1280}>1280 px (Web Hero)</option>
                <option value={800}>800 px (Blog / Card)</option>
              </select>
            </label>
          </div>

          <button
            type="button"
            onClick={handleCompress}
            disabled={processing}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {processing ? 'Compressing...' : 'Compress Image'}
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {source && result && (
        <div className="space-y-4">
          {result.smaller ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    Saved {savingsPct}% ({formatBytes(source.file.size)} → {formatBytes(result.blob.size)})
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Compare the visual preview below before downloading.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadBlob(
                    result.blob,
                    `${stripFileExtension(source.file.name)}-compressed.${ext}`,
                  )
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 whitespace-nowrap shrink-0"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Compressed
              </button>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
              <div className="text-sm text-slate-800 dark:text-slate-200">
                <p className="font-semibold tabular-nums">
                  Output is not smaller ({formatBytes(source.file.size)} → {formatBytes(result.blob.size)})
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  This image is already well-compressed. Lower the quality slider or max dimension, or keep your original file.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                Original · {formatBytes(source.file.size)}
              </p>
              <img
                src={source.previewUrl}
                alt="Original upload preview"
                className="h-56 w-full rounded-lg bg-slate-100 dark:bg-slate-800 object-contain"
              />
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                Compressed · {formatBytes(result.blob.size)}
              </p>
              <img
                src={result.previewUrl}
                alt="Compressed output preview"
                className="h-56 w-full rounded-lg bg-slate-100 dark:bg-slate-800 object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

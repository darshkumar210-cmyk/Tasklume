import { useState } from 'react';
import { CheckCircle2, Download, Link2, Link2Off, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, reportToolEvent, stripFileExtension } from '../../utils/format';

export default function ImageResizerTool() {
  const [source, setSource] = useState<{
    file: File;
    img: HTMLImageElement;
    origW: number;
    origH: number;
  } | null>(null);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [lockAspect, setLockAspect] = useState(true);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [quality, setQuality] = useState(0.9);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; url: string; w: number; h: number } | null>(null);

  const handleFile = (files: File[]) => {
    const file = files[0];
    setError(null);
    setOutput(null);

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setSource({ file, img, origW: img.naturalWidth, origH: img.naturalHeight });
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      if (file.type === 'image/jpeg') setFormat('image/jpeg');
      else if (file.type === 'image/webp') setFormat('image/webp');
      else setFormat('image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError(`Could not decode "${file.name}". Upload a valid JPG, PNG, or WebP image.`);
    };
    img.src = url;
  };

  const updateWidth = (val: number) => {
    const safeW = Math.max(1, Math.min(10000, Math.round(val) || 1));
    setWidth(safeW);
    if (lockAspect && source) {
      setHeight(Math.max(1, Math.round((safeW / source.origW) * source.origH)));
    }
  };

  const updateHeight = (val: number) => {
    const safeH = Math.max(1, Math.min(10000, Math.round(val) || 1));
    setHeight(safeH);
    if (lockAspect && source) {
      setWidth(Math.max(1, Math.round((safeH / source.origH) * source.origW)));
    }
  };

  const handleResize = async () => {
    if (!source) return;
    setProcessing(true);
    setError(null);

    try {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');

      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(source.img, 0, 0, width, height);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Failed to export resized image.'))),
          format,
          quality,
        );
      });

      const url = URL.createObjectURL(blob);
      setOutput({ blob, url, w: width, h: height });
      reportToolEvent('image-resizer', 'complete', 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resize failed.');
    } finally {
      setProcessing(false);
    }
  };

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        maxFileSizeBytes={30 * 1024 * 1024}
        label="Drop an image to resize"
        hint="Supports JPG, PNG, and WebP · High-quality Canvas resampling"
        validateFile={(file) =>
          ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
            ? null
            : `"${file.name}" must be JPG, PNG, or WebP.`
        }
        onFilesSelected={handleFile}
      />

      {source && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{source.file.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Original: {source.origW} × {source.origH} px · {formatBytes(source.file.size)}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[0.75, 0.5, 0.25].map((scale) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => {
                    setWidth(Math.max(1, Math.round(source.origW * scale)));
                    setHeight(Math.max(1, Math.round(source.origH * scale)));
                  }}
                  className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500"
                >
                  {scale * 100}%
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Width (px)
              <input
                type="number"
                min={1}
                max={10000}
                value={width}
                onChange={(e) => updateWidth(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
              />
            </label>

            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Height (px)
              <input
                type="number"
                min={1}
                max={10000}
                value={height}
                onChange={(e) => updateHeight(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100"
              />
            </label>

            <button
              type="button"
              onClick={() => setLockAspect((prev) => !prev)}
              className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                lockAspect
                  ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lockAspect ? <Link2 className="h-4 w-4" aria-hidden="true" /> : <Link2Off className="h-4 w-4" aria-hidden="true" />}
              {lockAspect ? 'Aspect Locked' : 'Free Proportions'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Output Format
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg' | 'image/webp')}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </select>
            </label>

            {format !== 'image/png' && (
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Quality: <span className="font-mono tabular-nums">{Math.round(quality * 100)}%</span>
                <input
                  type="range"
                  min={0.3}
                  max={1}
                  step={0.05}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2.5 w-full accent-blue-600"
                />
              </label>
            )}
          </div>

          <button
            type="button"
            onClick={handleResize}
            disabled={processing}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Resize Image
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {output && source && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  Resized to {output.w} × {output.h} px
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  Output size: {formatBytes(output.blob.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadBlob(output.blob, `${stripFileExtension(source.file.name)}-${output.w}x${output.h}.${ext}`)
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Resized Image
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <img
              src={output.url}
              alt="Resized image preview"
              className="mx-auto max-h-80 rounded-lg bg-slate-100 dark:bg-slate-800 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

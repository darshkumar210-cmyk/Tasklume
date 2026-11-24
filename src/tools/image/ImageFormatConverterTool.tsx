import { useState } from 'react';
import { CheckCircle2, Download, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, reportToolEvent, stripFileExtension } from '../../utils/format';

export default function ImageFormatConverterTool() {
  const [source, setSource] = useState<{ file: File; img: HTMLImageElement; w: number; h: number } | null>(null);
  const [targetFormat, setTargetFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [quality, setQuality] = useState(0.9);
  const [bgFill, setBgFill] = useState('#ffffff');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<{ blob: Blob; url: string; ext: string } | null>(null);

  const handleFile = (files: File[]) => {
    const file = files[0];
    setError(null);
    setOutput(null);

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setSource({ file, img, w: img.naturalWidth, h: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError(`Could not decode "${file.name}". Upload a supported image file.`);
    };
    img.src = url;
  };

  const handleConvert = async () => {
    if (!source) return;
    setProcessing(true);
    setError(null);

    try {
      const canvas = document.createElement('canvas');
      canvas.width = source.w;
      canvas.height = source.h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');

      if (targetFormat === 'image/jpeg') {
        ctx.fillStyle = bgFill;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.drawImage(source.img, 0, 0);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Format conversion failed.'))),
          targetFormat,
          quality,
        );
      });

      const ext = targetFormat === 'image/webp' ? 'webp' : targetFormat === 'image/jpeg' ? 'jpg' : 'png';
      const url = URL.createObjectURL(blob);
      setOutput({ blob, url, ext });
      reportToolEvent('image-format-converter', 'complete', 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,.jpg,.jpeg,.png,.webp,.gif,.svg"
        maxFileSizeBytes={30 * 1024 * 1024}
        label="Drop an image to convert between JPG, PNG, and WebP"
        hint="Supports JPG, PNG, WebP, GIF, and SVG inputs"
        validateFile={(file) =>
          file.type.startsWith('image/') ? null : `"${file.name}" is not a recognized image file.`
        }
        onFilesSelected={handleFile}
      />

      {source && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{source.file.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {source.w} × {source.h} px · {formatBytes(source.file.size)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Convert To
              </span>
              <div className="flex gap-2">
                {[
                  { label: 'WebP', value: 'image/webp' as const },
                  { label: 'JPG', value: 'image/jpeg' as const },
                  { label: 'PNG', value: 'image/png' as const },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTargetFormat(opt.value)}
                    className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      targetFormat === opt.value
                        ? 'bg-blue-600 text-white dark:bg-blue-600'
                        : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {targetFormat !== 'image/png' && (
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

            {targetFormat === 'image/jpeg' && (
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Background Fill (for transparent PNGs)
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="color"
                    value={bgFill}
                    onChange={(e) => setBgFill(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded border border-slate-200 dark:border-slate-700 bg-white p-0.5"
                  />
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{bgFill}</span>
                </div>
              </label>
            )}
          </div>

          <button
            type="button"
            onClick={handleConvert}
            disabled={processing}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Convert Image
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
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Converted to {output.ext.toUpperCase()}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  {formatBytes(source.file.size)} → {formatBytes(output.blob.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => downloadBlob(output.blob, `${stripFileExtension(source.file.name)}.${output.ext}`)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download .{output.ext.toUpperCase()}
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <img
              src={output.url}
              alt="Converted format preview"
              className="mx-auto max-h-72 rounded-lg bg-slate-100 dark:bg-slate-800 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

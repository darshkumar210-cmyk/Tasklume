import React, { useRef, useState } from 'react';
import { CheckCircle2, Crop, Download } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, reportToolEvent, stripFileExtension } from '../../utils/format';

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const ASPECT_PRESETS = [
  { label: 'Free', ratio: null },
  { label: '1:1', ratio: 1 },
  { label: '16:9', ratio: 16 / 9 },
  { label: '4:3', ratio: 4 / 3 },
  { label: '3:2', ratio: 3 / 2 },
];

export default function ImageCropperTool() {
  const [source, setSource] = useState<{
    file: File;
    img: HTMLImageElement;
    url: string;
    natW: number;
    natH: number;
  } | null>(null);
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 100, h: 100 });
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [output, setOutput] = useState<{ blob: Blob; url: string; w: number; h: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{
    mode: 'move' | 'resize';
    clientX: number;
    clientY: number;
    initialCrop: CropRect;
  } | null>(null);

  const handleFile = (files: File[]) => {
    const file = files[0];
    setError(null);
    setOutput(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const natW = img.naturalWidth;
      const natH = img.naturalHeight;
      const w = Math.round(natW * 0.7);
      const h = Math.round(natH * 0.7);
      setSource({ file, img, url, natW, natH });
      setCrop({
        x: Math.round((natW - w) / 2),
        y: Math.round((natH - h) / 2),
        w,
        h,
      });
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

  const applyAspectPreset = (ratio: number | null) => {
    setAspectRatio(ratio);
    setOutput(null);
    if (!source || !ratio) return;

    let w = crop.w;
    let h = Math.round(w / ratio);
    if (h > source.natH) {
      h = source.natH;
      w = Math.round(h * ratio);
    }
    const x = Math.min(crop.x, source.natW - w);
    const y = Math.min(crop.y, source.natH - h);
    setCrop({ x: Math.max(0, x), y: Math.max(0, y), w: Math.max(10, w), h: Math.max(10, h) });
  };

  const startPointerDrag = (
    e: React.PointerEvent,
    mode: 'move' | 'resize',
  ) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragStartRef.current = {
      mode,
      clientX: e.clientX,
      clientY: e.clientY,
      initialCrop: { ...crop },
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStartRef.current || !source || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const scaleX = source.natW / rect.width;
    const scaleY = source.natH / rect.height;
    const dx = Math.round((e.clientX - dragStartRef.current.clientX) * scaleX);
    const dy = Math.round((e.clientY - dragStartRef.current.clientY) * scaleY);
    const init = dragStartRef.current.initialCrop;

    if (dragStartRef.current.mode === 'move') {
      const nextX = Math.max(0, Math.min(source.natW - init.w, init.x + dx));
      const nextY = Math.max(0, Math.min(source.natH - init.h, init.y + dy));
      setCrop({ ...init, x: nextX, y: nextY });
    } else {
      let nextW = Math.max(20, Math.min(source.natW - init.x, init.w + dx));
      let nextH = aspectRatio
        ? Math.round(nextW / aspectRatio)
        : Math.max(20, Math.min(source.natH - init.y, init.h + dy));
      if (init.y + nextH > source.natH) {
        nextH = source.natH - init.y;
        if (aspectRatio) nextW = Math.round(nextH * aspectRatio);
      }
      setCrop({ ...init, w: Math.max(20, nextW), h: Math.max(20, nextH) });
    }
  };

  const endPointerDrag = () => {
    dragStartRef.current = null;
  };

  const handleCrop = async () => {
    if (!source) return;
    setError(null);

    try {
      const canvas = document.createElement('canvas');
      canvas.width = crop.w;
      canvas.height = crop.h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');

      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, crop.w, crop.h);
      }

      ctx.drawImage(source.img, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Failed to crop image.'))),
          format,
          0.92,
        );
      });

      const url = URL.createObjectURL(blob);
      setOutput({ blob, url, w: crop.w, h: crop.h });
      reportToolEvent('image-cropper', 'complete', 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cropping failed.');
    }
  };

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        maxFileSizeBytes={30 * 1024 * 1024}
        label="Drop an image to crop"
        hint="Drag the selection frame or enter exact pixel coordinates"
        validateFile={(file) =>
          file.type.startsWith('image/') ? null : `"${file.name}" is not a supported image.`
        }
        onFilesSelected={handleFile}
      />

      {source && (
        <div className="space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {ASPECT_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyAspectPreset(preset.ratio)}
                  className={`min-h-[40px] sm:min-h-[34px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    aspectRatio === preset.ratio
                      ? 'bg-blue-600 text-white dark:bg-blue-600'
                      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              Selection: {crop.w} × {crop.h} px (Source: {source.natW} × {source.natH})
            </span>
          </div>

          {/* Interactive crop canvas */}
          <div className="flex justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900/90 p-3">
            <div
              ref={containerRef}
              onPointerMove={handlePointerMove}
              onPointerUp={endPointerDrag}
              onPointerCancel={endPointerDrag}
              className="relative inline-block select-none touch-none max-w-full"
            >
              <img
                src={source.url}
                alt="Crop workspace"
                draggable={false}
                className="block max-h-[420px] w-auto object-contain opacity-65"
              />
              <div
                onPointerDown={(e) => startPointerDrag(e, 'move')}
                style={{
                  left: `${(crop.x / source.natW) * 100}%`,
                  top: `${(crop.y / source.natH) * 100}%`,
                  width: `${(crop.w / source.natW) * 100}%`,
                  height: `${(crop.h / source.natH) * 100}%`,
                }}
                className="absolute cursor-move border-2 border-blue-400 bg-blue-400/10 shadow-[0_0_0_9999px_rgba(2,6,23,0.45)] overflow-hidden"
              >
                <div
                  onPointerDown={(e) => startPointerDrag(e, 'resize')}
                  title="Drag to resize selection"
                  aria-label="Drag to resize crop area"
                  className="absolute bottom-0 right-0 h-8 w-8 sm:h-5 sm:w-5 cursor-nwse-resize bg-blue-500/90 border-tl-2 border-white touch-none flex items-center justify-center"
                >
                  <span className="h-2 w-2 rounded-full bg-white/90 sm:hidden" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
            {(
              [
                { label: 'X (px)', key: 'x', max: source.natW - crop.w },
                { label: 'Y (px)', key: 'y', max: source.natH - crop.h },
                { label: 'Width', key: 'w', max: source.natW - crop.x },
                { label: 'Height', key: 'h', max: source.natH - crop.y },
              ] as const
            ).map((field) => (
              <label key={field.key} className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {field.label}
                <input
                  type="number"
                  min={field.key === 'w' || field.key === 'h' ? 10 : 0}
                  max={Math.max(10, field.max)}
                  value={crop[field.key]}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(field.max, Number(e.target.value) || 0));
                    setCrop((prev) => ({ ...prev, [field.key]: val }));
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100"
                />
              </label>
            ))}

            <button
              type="button"
              onClick={handleCrop}
              className="col-span-2 sm:col-span-1 inline-flex h-11 sm:h-9 items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 text-xs font-semibold text-white transition-colors"
            >
              <Crop className="h-3.5 w-3.5" aria-hidden="true" />
              Crop &amp; Preview
            </button>
          </div>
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
                  Cropped to {output.w} × {output.h} px
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  {formatBytes(output.blob.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => downloadBlob(output.blob, `${stripFileExtension(source.file.name)}-cropped.${ext}`)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Cropped Image
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <img
              src={output.url}
              alt="Cropped result preview"
              className="mx-auto max-h-72 rounded-lg bg-slate-100 dark:bg-slate-800 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useRef, useState } from 'react';
import { Check, Copy, Pipette } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { copyToClipboard, reportToolEvent } from '../../utils/format';

interface ColorInfo {
  hex: string;
  rgb: string;
  hsl: string;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): string {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function formatColor(r: number, g: number, b: number): ColorInfo {
  return {
    hex: rgbToHex(r, g, b),
    rgb: `rgb(${r}, ${g}, ${b})`,
    hsl: rgbToHsl(r, g, b),
  };
}

export default function ImageColorPickerTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [hoverColor, setHoverColor] = useState<ColorInfo | null>(null);
  const [pinnedColor, setPinnedColor] = useState<ColorInfo | null>(null);
  const [palette, setPalette] = useState<ColorInfo[]>([]);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const extractPalette = (ctx: CanvasRenderingContext2D, w: number, h: number): ColorInfo[] => {
    const stepX = Math.max(1, Math.floor(w / 40));
    const stepY = Math.max(1, Math.floor(h / 40));
    const data = ctx.getImageData(0, 0, w, h).data;
    const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();

    for (let y = 0; y < h; y += stepY) {
      for (let x = 0; x < w; x += stepX) {
        const idx = (y * w + x) * 4;
        const a = data[idx + 3];
        if (a < 128) continue;
        const r = Math.round(data[idx] / 24) * 24;
        const g = Math.round(data[idx + 1] / 24) * 24;
        const b = Math.round(data[idx + 2] / 24) * 24;
        const key = `${r},${g},${b}`;
        const existing = buckets.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          buckets.set(key, { r: data[idx], g: data[idx + 1], b: data[idx + 2], count: 1 });
        }
      }
    }

    return Array.from(buckets.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)
      .map((entry) => formatColor(entry.r, entry.g, entry.b));
  };

  const handleFile = (files: File[]) => {
    const file = files[0];
    setError(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImageLoaded(true);
      requestAnimationFrame(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const extracted = extractPalette(ctx, img.naturalWidth, img.naturalHeight);
        setPalette(extracted);
        if (extracted[0]) setPinnedColor(extracted[0]);
        reportToolEvent('image-color-picker', 'complete', 'local');
        URL.revokeObjectURL(url);
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setError(`Could not read "${file.name}". Upload a valid image.`);
    };
    img.src = url;
  };

  const sampleAtEvent = (e: { clientX: number; clientY: number }): ColorInfo | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    const x = Math.min(canvas.width - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width)));
    const y = Math.min(canvas.height - 1, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height)));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    return formatColor(pixel[0], pixel[1], pixel[2]);
  };

  const copyVal = async (val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedValue(val);
      setTimeout(() => setCopiedValue(null), 1500);
    }
  };

  const activeColor = hoverColor || pinnedColor;

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/jpeg,image/png,image/webp,image/svg+xml,.jpg,.jpeg,.png,.webp,.svg"
        maxFileSizeBytes={25 * 1024 * 1024}
        label="Drop an image to inspect pixel colors and extract its palette"
        hint="Click or tap anywhere on the image to pin a HEX, RGB, or HSL color"
        validateFile={(file) =>
          file.type.startsWith('image/') ? null : `"${file.name}" is not a recognized image file.`
        }
        onFilesSelected={handleFile}
      />

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {imageLoaded && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-3 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                const picked = sampleAtEvent(e);
                if (picked) {
                  setPinnedColor(picked);
                  if (e.pointerType !== 'mouse') setHoverColor(null);
                }
              }}
              onPointerMove={(e) => {
                if (e.pointerType === 'mouse' || e.buttons > 0) {
                  setHoverColor(sampleAtEvent(e));
                }
              }}
              onPointerLeave={() => setHoverColor(null)}
              className="max-h-[420px] max-w-full cursor-crosshair rounded-lg object-contain touch-pan-y"
            />
          </div>

          <div className="space-y-5">
            {activeColor && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 dark:border-slate-700"
                    style={{ backgroundColor: activeColor.hex }}
                  />
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <Pipette className="h-3.5 w-3.5" aria-hidden="true" />
                      {hoverColor ? 'Hovering pixel' : 'Pinned color'}
                    </p>
                    <p className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                      {activeColor.hex}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {[activeColor.hex, activeColor.rgb, activeColor.hsl].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => copyVal(val)}
                      className="flex min-h-[44px] w-full items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-800 dark:text-slate-200 hover:border-blue-500"
                    >
                      <span className="truncate">{val}</span>
                      {copiedValue === val ? (
                        <Check className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {palette.length > 0 && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Dominant Palette
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {palette.map((color) => (
                    <button
                      key={color.hex}
                      type="button"
                      onClick={() => {
                        setPinnedColor(color);
                        void copyVal(color.hex);
                      }}
                      className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-left hover:border-blue-500 transition-colors"
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded border border-slate-200 dark:border-slate-700"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="font-mono text-xs text-slate-800 dark:text-slate-200">
                        {color.hex}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

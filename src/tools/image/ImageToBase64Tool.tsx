import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { copyToClipboard, formatBytes, reportToolEvent } from '../../utils/format';

export default function ImageToBase64Tool() {
  const [source, setSource] = useState<{
    name: string;
    size: number;
    mime: string;
    dataUri: string;
  } | null>(null);
  const [tab, setTab] = useState<'datauri' | 'raw' | 'html' | 'css'>('datauri');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (files: File[]) => {
    const file = files[0];
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setError('Could not encode file to Base64.');
        return;
      }
      setSource({
        name: file.name,
        size: file.size,
        mime: file.type || 'application/octet-stream',
        dataUri: reader.result,
      });
      reportToolEvent('image-to-base64', 'complete', 'local');
    };
    reader.onerror = () => setError('Failed to read image file.');
    reader.readAsDataURL(file);
  };

  const getSnippet = (): string => {
    if (!source) return '';
    if (tab === 'datauri') return source.dataUri;
    if (tab === 'raw') {
      const idx = source.dataUri.indexOf(',');
      return idx >= 0 ? source.dataUri.slice(idx + 1) : source.dataUri;
    }
    if (tab === 'html') {
      return `<img src="${source.dataUri}" alt="${source.name.replace(/"/g, '&quot;')}" />`;
    }
    return `background-image: url("${source.dataUri}");`;
  };

  const snippet = getSnippet();

  const handleCopy = async () => {
    if (!snippet) return;
    const ok = await copyToClipboard(snippet);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="image/*"
        maxFileSizeBytes={10 * 1024 * 1024}
        label="Drop an image to encode as Base64"
        hint="Supports PNG, JPG, WebP, SVG, GIF up to 10 MB"
        validateFile={(file) =>
          file.type.startsWith('image/') ? null : `"${file.name}" is not a valid image.`
        }
        onFilesSelected={handleFile}
      />

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {source && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
            <div className="flex items-center gap-3">
              <img
                src={source.dataUri}
                alt={source.name}
                className="h-12 w-12 rounded-lg border border-slate-200 dark:border-slate-700 bg-white object-contain p-1"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{source.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  File: {formatBytes(source.size)} · Base64 length: {snippet.length.toLocaleString()} chars
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied ? 'Copied!' : 'Copy Output'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'datauri', label: 'Data URI' },
                { id: 'raw', label: 'Raw Base64' },
                { id: 'html', label: 'HTML <img>' },
                { id: 'css', label: 'CSS Background' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <textarea
            readOnly
            value={snippet}
            rows={8}
            aria-label="Encoded Base64 output"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 focus:border-blue-600 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}

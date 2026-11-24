import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import { Archive, CheckCircle2, Download, Loader2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, reportToolEvent, stripFileExtension } from '../../utils/format';
import { parsePageRangeExpression } from '../../utils/pdfjs';

interface SplitPart {
  name: string;
  pages: number;
  blob: Blob;
}

export default function PdfSplitterTool() {
  const [sourceFile, setSourceFile] = useState<{ file: File; bytes: ArrayBuffer; pageCount: number } | null>(null);
  const [mode, setMode] = useState<'all' | 'ranges'>('all');
  const [rangeInput, setRangeInput] = useState('1-2');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputs, setOutputs] = useState<SplitPart[]>([]);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    setError(null);
    setOutputs([]);
    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const pageCount = doc.getPageCount();
      if (pageCount < 2) {
        setError('This PDF only has 1 page. Upload a multi-page PDF to split it.');
        setSourceFile(null);
        return;
      }
      setSourceFile({ file, bytes, pageCount });
      setRangeInput(`1-${Math.ceil(pageCount / 2)}; ${Math.ceil(pageCount / 2) + 1}-${pageCount}`);
    } catch {
      setError(`Could not load "${file.name}". Ensure it is a valid, unencrypted PDF.`);
      setSourceFile(null);
    }
  };

  const handleSplit = async () => {
    if (!sourceFile) return;
    setProcessing(true);
    setError(null);
    setOutputs([]);

    try {
      const srcDoc = await PDFDocument.load(sourceFile.bytes);
      const baseName = stripFileExtension(sourceFile.file.name);
      const results: SplitPart[] = [];

      if (mode === 'all') {
        for (let i = 0; i < sourceFile.pageCount; i += 1) {
          const outDoc = await PDFDocument.create();
          const [copied] = await outDoc.copyPages(srcDoc, [i]);
          outDoc.addPage(copied);
          const outBytes = await outDoc.save();
          results.push({
            name: `${baseName}-page-${i + 1}.pdf`,
            pages: 1,
            blob: new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }),
          });
        }
      } else {
        const groups = rangeInput
          .split(';')
          .map((g) => g.trim())
          .filter(Boolean);
        if (groups.length === 0) {
          throw new Error('Enter one or more page groups separated by semicolons (e.g. "1-3; 4-6").');
        }

        for (let gIdx = 0; gIdx < groups.length; gIdx += 1) {
          const indices = parsePageRangeExpression(groups[gIdx], sourceFile.pageCount);
          const outDoc = await PDFDocument.create();
          const copiedPages = await outDoc.copyPages(srcDoc, indices);
          for (const page of copiedPages) {
            outDoc.addPage(page);
          }
          const outBytes = await outDoc.save();
          results.push({
            name: `${baseName}-part-${gIdx + 1}.pdf`,
            pages: indices.length,
            blob: new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }),
          });
        }
      }

      setOutputs(results);
      reportToolEvent('pdf-splitter', 'complete', 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to split PDF.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadZip = async () => {
    if (outputs.length === 0 || !sourceFile) return;
    const zip = new JSZip();
    for (const part of outputs) {
      zip.file(part.name, part.blob);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, `${stripFileExtension(sourceFile.file.name)}-split.zip`);
  };

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        maxFileSizeBytes={80 * 1024 * 1024}
        label="Drop a multi-page PDF to split"
        hint="Up to 80 MB · Processed locally in your browser"
        validateFile={(file) =>
          file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
            ? null
            : `"${file.name}" is not a PDF file.`
        }
        onFilesSelected={handleFile}
      />

      {sourceFile && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {sourceFile.file.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {sourceFile.pageCount} pages · {formatBytes(sourceFile.file.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSourceFile(null);
                setOutputs([]);
              }}
              className="text-xs text-slate-500 hover:text-red-600 dark:hover:text-red-400"
            >
              Choose another file
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode('all')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                mode === 'all'
                  ? 'bg-blue-600 text-white dark:bg-blue-600'
                  : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              Every Page as Separate PDF
            </button>
            <button
              type="button"
              onClick={() => setMode('ranges')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                mode === 'ranges'
                  ? 'bg-blue-600 text-white dark:bg-blue-600'
                  : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              Custom Page Groups
            </button>
          </div>

          {mode === 'ranges' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Separate output PDFs with semicolons (e.g. <span className="font-mono">1-3; 4, 6-8</span>)
              </label>
              <input
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleSplit}
            disabled={processing}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
          >
            {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {processing ? 'Splitting PDF...' : 'Split PDF'}
          </button>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {outputs.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                Generated {outputs.length} PDF files
              </span>
            </div>
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200"
            >
              <Archive className="h-4 w-4" aria-hidden="true" />
              Download All (.zip)
            </button>
          </div>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 max-h-80 overflow-y-auto">
            {outputs.map((part) => (
              <li key={part.name} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{part.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {part.pages} page{part.pages === 1 ? '' : 's'} · {formatBytes(part.blob.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadBlob(part.blob, part.name)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

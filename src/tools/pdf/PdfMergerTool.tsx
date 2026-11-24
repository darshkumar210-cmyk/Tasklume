import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, CheckCircle2, Download, FileText, Loader2, Trash2 } from 'lucide-react';
import { FileDropzone } from '../../components/FileDropzone';
import { downloadBlob, formatBytes, reportToolEvent } from '../../utils/format';

interface QueuedPdf {
  id: string;
  file: File;
  pageCount: number;
}

export default function PdfMergerTool() {
  const [items, setItems] = useState<QueuedPdf[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mergedBlob, setMergedBlob] = useState<{ blob: Blob; pages: number } | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setMergedBlob(null);
    const additions: QueuedPdf[] = [];

    for (const file of files) {
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        additions.push({
          id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
          file,
          pageCount: doc.getPageCount(),
        });
      } catch {
        setError(`Could not read "${file.name}". Ensure it is a valid, unencrypted PDF document.`);
        return;
      }
    }

    setItems((prev) => [...prev, ...additions]);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    setMergedBlob(null);
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const removeItem = (id: string) => {
    setMergedBlob(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError('Add at least two PDF files to merge.');
      return;
    }

    setProcessing(true);
    setError(null);
    setMergedBlob(null);

    try {
      const mergedPdf = await PDFDocument.create();
      let totalPages = 0;

      for (const item of items) {
        const bytes = await item.file.arrayBuffer();
        const srcDoc = await PDFDocument.load(bytes);
        const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
        for (const page of copiedPages) {
          mergedPdf.addPage(page);
          totalPages += 1;
        }
      }

      const outputBytes = await mergedPdf.save();
      const blob = new Blob([new Uint8Array(outputBytes)], { type: 'application/pdf' });
      setMergedBlob({ blob, pages: totalPages });
      reportToolEvent('pdf-merger', 'complete', 'local');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDF files.');
    } finally {
      setProcessing(false);
    }
  };

  const totalPages = items.reduce((sum, item) => sum + item.pageCount, 0);

  return (
    <div className="space-y-6">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        maxFileSizeBytes={80 * 1024 * 1024}
        label="Drop PDF files here or click to browse"
        hint="Supports multiple PDF files up to 80 MB each · Processed locally"
        validateFile={(file) =>
          file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
            ? null
            : `"${file.name}" is not a PDF file.`
        }
        onFilesSelected={handleFilesSelected}
      />

      {items.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="tabular-nums font-medium">
              {items.length} file{items.length === 1 ? '' : 's'} · {totalPages} total pages
            </span>
            <button
              type="button"
              onClick={() => {
                setItems([]);
                setMergedBlob(null);
                setError(null);
              }}
              className="text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              Clear all
            </button>
          </div>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {items.map((item, idx) => (
              <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="tabular-nums text-xs font-semibold text-slate-400 w-5">{idx + 1}.</span>
                  <FileText className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.file.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.pageCount} page{item.pageCount === 1 ? '' : 's'} · {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move ${item.file.name} up`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    aria-label={`Move ${item.file.name} down`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleMerge}
              disabled={processing || items.length < 2}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
            >
              {processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {processing ? 'Merging PDFs...' : 'Merge PDFs'}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {mergedBlob && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-700 dark:text-blue-400" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Merged PDF ready
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                {mergedBlob.pages} pages · {formatBytes(mergedBlob.blob.size)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => downloadBlob(mergedBlob.blob, 'tasklume-merged.pdf')}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white px-4 py-2 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Merged PDF
          </button>
        </div>
      )}
    </div>
  );
}

import React, { useRef, useState } from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { formatBytes } from '../utils/format';

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  maxFileSizeBytes?: number;
  label: string;
  hint: string;
  onFilesSelected: (files: File[]) => void;
  validateFile?: (file: File) => string | null;
}

export function FileDropzone({
  accept,
  multiple = false,
  maxFileSizeBytes = 50 * 1024 * 1024,
  label,
  hint,
  onFilesSelected,
  validateFile,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleIncomingFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);

    const incoming = multiple ? Array.from(fileList) : [fileList[0]];
    const accepted: File[] = [];

    for (const file of incoming) {
      if (file.size === 0) {
        setError(`"${file.name}" is empty (0 bytes). Please choose a valid file.`);
        return;
      }
      if (file.size > maxFileSizeBytes) {
        setError(`"${file.name}" exceeds the ${formatBytes(maxFileSizeBytes)} limit.`);
        return;
      }
      if (validateFile) {
        const customErr = validateFile(file);
        if (customErr) {
          setError(customErr);
          return;
        }
      }
      accepted.push(file);
    }

    onFilesSelected(accepted);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleIncomingFiles(e.dataTransfer.files);
        }}
        className={`group cursor-pointer rounded-xl border border-dashed p-6 sm:p-8 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
          isDragging
            ? 'border-blue-600 bg-blue-50/75 dark:border-blue-400 dark:bg-blue-950/35'
            : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50/30 dark:hover:bg-slate-900/70'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => handleIncomingFiles(e.target.files)}
          className="sr-only"
        />
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/80 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 transition-transform group-hover:-translate-y-0.5">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{label}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Check, Copy, Eraser, FileText } from 'lucide-react';
import { copyToClipboard } from '../../utils/format';

const MINOR_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'so', 'the', 'to', 'up', 'yet',
]);

function toTitleCase(input: string): string {
  return input
    .toLowerCase()
    .split(/(\s+)/)
    .map((part, idx, arr) => {
      if (/^\s+$/.test(part)) return part;
      const isFirst = idx === 0;
      const isLast = idx === arr.length - 1;
      if (!isFirst && !isLast && MINOR_WORDS.has(part)) return part;
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join('');
}

function toSentenceCase(input: string): string {
  return input
    .toLowerCase()
    .replace(/(^\s*[a-z])|([.!?]\s+[a-z])|(\n\s*[a-z])/g, (match) => match.toUpperCase());
}

function tokenizeLine(line: string): string[] {
  return line
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

function toCamelCase(input: string): string {
  return input
    .split('\n')
    .map((line) => {
      const words = tokenizeLine(line);
      return words.map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1))).join('');
    })
    .join('\n');
}

function toPascalCase(input: string): string {
  return input
    .split('\n')
    .map((line) =>
      tokenizeLine(line)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(''),
    )
    .join('\n');
}

function toSnakeCase(input: string): string {
  return input
    .split('\n')
    .map((line) => tokenizeLine(line).join('_'))
    .join('\n');
}

function toKebabCase(input: string): string {
  return input
    .split('\n')
    .map((line) => tokenizeLine(line).join('-'))
    .join('\n');
}

function toAlternatingCase(input: string): string {
  let upper = true;
  return input
    .split('')
    .map((ch) => {
      if (/[a-zA-Z]/.test(ch)) {
        const res = upper ? ch.toUpperCase() : ch.toLowerCase();
        upper = !upper;
        return res;
      }
      return ch;
    })
    .join('');
}

export default function CaseConverterTool() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const transformations = [
    { label: 'Sentence case', fn: toSentenceCase },
    { label: 'Title Case', fn: toTitleCase },
    { label: 'UPPERCASE', fn: (s: string) => s.toUpperCase() },
    { label: 'lowercase', fn: (s: string) => s.toLowerCase() },
    { label: 'camelCase', fn: toCamelCase },
    { label: 'PascalCase', fn: toPascalCase },
    { label: 'snake_case', fn: toSnakeCase },
    { label: 'kebab-case', fn: toKebabCase },
    { label: 'aLtErNaTiNg', fn: toAlternatingCase },
  ];

  const handleCopy = async () => {
    if (!text) return;
    if (await copyToClipboard(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setText('every task. one simple solution.\nuser profile settings page')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Sample Text
          </button>
          <button
            type="button"
            onClick={() => setText('')}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!text}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors disabled:opacity-40"
        >
          {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy Result'}
        </button>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        placeholder="Paste or type text, then click any case transformation below..."
        aria-label="Text input for case conversion"
        className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      />

      <div className="flex flex-wrap gap-2">
        {transformations.map((item) => (
          <button
            key={item.label}
            type="button"
            disabled={!text}
            onClick={() => setText(item.fn(text))}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-blue-600 hover:bg-blue-50/70 dark:hover:border-blue-400 dark:hover:bg-blue-950/30 transition-colors disabled:opacity-40"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

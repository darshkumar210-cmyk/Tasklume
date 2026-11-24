import { useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import { copyToClipboard, downloadText } from '../../utils/format';

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip',
  'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat',
  'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id', 'est',
  'laborum', 'integer', 'feugiat', 'scelerisque', 'varius', 'morbi', 'nunc', 'faucibus', 'vitae',
  'pulvinar', 'elementum', 'facilisis', 'volutpat', 'maecenas', 'accumsan', 'lacus', 'vel',
];

const CLASSIC_OPENING = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

function generateSentence(wordCount: number, seedOffset: number): string {
  const words: string[] = [];
  for (let i = 0; i < wordCount; i += 1) {
    words.push(LOREM_WORDS[(seedOffset + i * 7) % LOREM_WORDS.length]);
  }
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
  return `${words.join(' ')}.`;
}

export default function LoremIpsumGeneratorTool() {
  const [unit, setUnit] = useState<'paragraphs' | 'sentences' | 'words'>('paragraphs');
  const [count, setCount] = useState(3);
  const [startClassic, setStartClassic] = useState(true);
  const [seed, setSeed] = useState(1);
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    const safeCount = Math.max(1, Math.min(unit === 'words' ? 1500 : 30, count));

    if (unit === 'words') {
      const words: string[] = [];
      const baseWords = CLASSIC_OPENING.replace(/[.,]/g, '').toLowerCase().split(' ');
      for (let i = 0; i < safeCount; i += 1) {
        if (startClassic && i < baseWords.length) {
          words.push(i === 0 ? 'Lorem' : baseWords[i]);
        } else {
          words.push(LOREM_WORDS[(seed * 13 + i * 5) % LOREM_WORDS.length]);
        }
      }
      return words.join(' ');
    }

    if (unit === 'sentences') {
      const sentences: string[] = [];
      for (let i = 0; i < safeCount; i += 1) {
        if (startClassic && i === 0) {
          sentences.push(CLASSIC_OPENING);
        } else {
          sentences.push(generateSentence(10 + ((i + seed) % 8), seed * 11 + i * 17));
        }
      }
      return sentences.join(' ');
    }

    const paragraphs: string[] = [];
    for (let p = 0; p < safeCount; p += 1) {
      const sentenceCount = 4 + ((p + seed) % 3);
      const sentences: string[] = [];
      for (let s = 0; s < sentenceCount; s += 1) {
        if (startClassic && p === 0 && s === 0) {
          sentences.push(CLASSIC_OPENING);
        } else {
          sentences.push(generateSentence(10 + ((p + s + seed) % 9), seed * 19 + p * 23 + s * 13));
        }
      }
      paragraphs.push(sentences.join(' '));
    }
    return paragraphs.join('\n\n');
  }, [unit, count, startClassic, seed]);

  const handleCopy = async () => {
    if (await copyToClipboard(output)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
            {(['paragraphs', 'sentences', 'words'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => {
                  setUnit(u);
                  setCount(u === 'words' ? 80 : u === 'sentences' ? 5 : 3);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  unit === u
                    ? 'bg-blue-600 text-white dark:bg-blue-600'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                {u}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            Count:
            <input
              type="number"
              min={1}
              max={unit === 'words' ? 1500 : 30}
              value={count}
              onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={startClassic}
              onChange={(e) => setStartClassic(e.target.checked)}
              className="rounded accent-blue-600"
            />
            Start with "Lorem ipsum..."
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Regenerate
          </button>
          <button
            type="button"
            onClick={() => downloadText(output, 'lorem-ipsum.txt')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            .txt
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      <textarea
        readOnly
        value={output}
        rows={11}
        aria-label="Generated Lorem Ipsum text"
        className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 text-sm leading-relaxed text-slate-800 dark:text-slate-200 focus:outline-none"
      />
    </div>
  );
}

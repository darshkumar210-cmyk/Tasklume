import type { CategoryDefinition } from '../types/tasklume.ts';

export const CATEGORIES: CategoryDefinition[] = [
  {
    slug: 'pdf',
    name: 'PDF Tools',
    shortName: 'PDF',
    description: 'Merge, split, extract, reorder, convert, and optimize PDF documents directly inside your browser.',
    processingNote: 'Processed 100% locally in your browser using WebAssembly and PDF.js. Files never leave your device.',
  },
  {
    slug: 'image',
    name: 'Image Tools',
    shortName: 'Images',
    description: 'Compress, resize, crop, convert formats, sample pixel colors, and encode images to Base64.',
    processingNote: 'Processed 100% locally via the HTML5 Canvas API and browser image compression.',
  },
  {
    slug: 'text',
    name: 'Text Tools',
    shortName: 'Text',
    description: 'Count words and characters, convert text casing, deduplicate lines, clean formatting, and generate Lorem Ipsum.',
    processingNote: 'Processed instantaneously in browser memory with zero network calls.',
  },
  {
    slug: 'calculators',
    name: 'Calculators',
    shortName: 'Calculators',
    description: 'Calculate percentages, exact date differences, ages, time durations, statistical averages, and unit conversions.',
    processingNote: 'Deterministic mathematical and calendar calculations executed locally.',
  },
  {
    slug: 'developer',
    name: 'Developer Tools',
    shortName: 'Developer',
    description: 'Format and validate JSON, convert JSON to CSV, and encode or decode Base64, URLs, and HTML entities.',
    processingNote: 'Executed locally in the browser with syntax validation and zero payload logging.',
  },
  {
    slug: 'ai',
    name: 'AI Tools',
    shortName: 'AI Tools',
    description: 'Optional server-assisted writing helpers for summarization, clarity, email rewrites, simplification, and task routing.',
    processingNote: 'Optional server-side processing when an AI provider key is configured. All 30 core tools work without AI.',
  },
];

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((cat) => cat.slug === slug);
}

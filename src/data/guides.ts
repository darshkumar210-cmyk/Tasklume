import type { GuideArticle } from '../types/tasklume.ts';

export const GUIDES: GuideArticle[] = [
  {
    slug: 'compress-and-merge-pdfs-safely-in-browser',
    title: 'How to Merge, Split, and Optimize PDFs Without Uploading Files',
    summary: 'Learn how browser-based PDF libraries handle page streams locally, when compression helps, and how to organize multi-page scans.',
    category: 'pdf',
    readMinutes: 4,
    publishedAt: 'November 2026',
    relatedToolSlugs: ['pdf-merger', 'pdf-splitter', 'pdf-compressor', 'pdf-page-organizer'],
    sections: [
      {
        heading: 'Why local PDF processing protects sensitive documents',
        paragraphs: [
          'Tax returns, signed leases, medical records, and internal contracts should not sit on third-party servers just to combine two pages or rotate an upside-down scan. Modern browsers can parse and assemble PDF binary structures directly in client memory using WebAssembly and pure JavaScript.',
          'When you drop a file into any Tasklume PDF tool, the file bytes are read via the browser FileReader API and never transmitted over the network.',
        ],
      },
      {
        heading: 'Understanding lossless vs. rasterized PDF optimization',
        paragraphs: [
          'Not every PDF shrinks equally. Text-heavy PDFs exported from modern word processors already store text streams using Flate/Deflate compression. Running structural re-serialization strips unused cross-reference metadata, which helps on bloated exports—but if a file is already compact, size may stay nearly identical.',
          'Image-heavy scans, by contrast, frequently embed uncompressed or oversized 300-DPI bitmap images. Re-rendering those pages at balanced web resolution and JPEG quality can reduce file size by 50–80%.',
        ],
        bullets: [
          'Use PDF Merger to combine receipts and statements into one clean packet.',
          'Use PDF Page Organizer to rotate sideways scans before sharing.',
          'Check exact byte deltas before downloading an optimized PDF.',
        ],
      },

      {
        heading: 'A practical workflow before sharing a PDF',
        paragraphs: [
          'Start with a copy of the original document and decide what the recipient actually needs. Remove blank pages, rotate scans, and put pages in reading order before you compress. If the PDF contains selectable text, preserve that text layer instead of converting every page into an image.',
          'After processing, open the downloaded file and review the first page, last page, and any pages that contained tables or signatures. Compare the page count and file size with the original. A smaller file is useful only when the document remains readable and complete.',
        ],
        bullets: [
          'Keep an untouched original until the exported file has been checked.',
          'Use page extraction when you only need to share a small section.',
          'Avoid uploading confidential files to tools whose processing method you do not understand.',
        ],
      },
    ],
  },
  {
    slug: 'image-formats-jpg-png-webp-guide',
    title: 'JPG vs. PNG vs. WebP: Choosing the Right Image Format and Dimensions',
    summary: 'A practical reference on image compression, pixel dimensions, alpha transparency, and format conversion for faster websites.',
    category: 'image',
    readMinutes: 5,
    publishedAt: 'November 2026',
    relatedToolSlugs: ['image-compressor', 'image-format-converter', 'image-resizer', 'image-cropper'],
    sections: [
      {
        heading: 'Match the format to the image content',
        paragraphs: [
          'Using the wrong image format is the fastest way to create bloated pages. Photographs contain millions of smooth color gradients that compress efficiently with lossy algorithms (JPG or WebP), whereas UI screenshots, logos, and diagrams rely on sharp edges and flat colors.',
        ],
        bullets: [
          'WebP: Best all-around choice for modern websites—supports both lossy/lossless compression and transparency at 25–35% smaller sizes.',
          'JPG: Ideal for universal compatibility on photographs without transparency.',
          'PNG: Essential when you need pixel-exact lossless screenshots or crisp alpha transparency for legacy tools.',
        ],
      },
      {
        heading: 'Resize dimensions before compressing quality',
        paragraphs: [
          'A 4000×3000 smartphone photo displayed in an 800px article column contains 25 times more pixels than necessary. Downscaling dimensions first with Image Resizer and then applying 80% compression yields dramatically smaller files with sharper visual results.',
        ],
      },

      {
        heading: 'Check the result at its real display size',
        paragraphs: [
          'Do not judge compression only from the percentage saved. Open the converted image at the size where it will actually appear and look for blurred text, blocky edges, or banding in gradients. For a logo, keep transparency if the design needs to sit on different backgrounds.',
          'A good workflow is to resize to the required pixel dimensions first, convert to a format supported by the destination, and then compare the output visually. Keep a copy of the source image so you can return to it if the export settings were too aggressive.',
        ],
        bullets: [
          'Use JPG for photographs when broad compatibility matters.',
          'Use PNG when crisp edges or transparency are important.',
          'Use WebP when the target platform supports it and smaller delivery size is useful.',
        ],
      },
    ],
  },
  {
    slug: 'clean-text-and-remove-duplicates-fast',
    title: 'Cleaning Messy Lists, PDF Copy-Pastes, and Duplicate Rows in Seconds',
    summary: 'Step-by-step workflows for fixing broken line wraps, normalizing casing, and deduplicating email or keyword lists.',
    category: 'text',
    readMinutes: 3,
    publishedAt: 'November 2026',
    relatedToolSlugs: ['text-cleaner', 'duplicate-line-remover', 'case-converter', 'word-counter'],
    sections: [
      {
        heading: 'Unwrapping ragged text copied from PDFs',
        paragraphs: [
          'PDF viewers store text by visual coordinates rather than flowing paragraphs. Copying a paragraph out of a PDF frequently leaves hard line breaks every 60 characters and inconsistent spacing.',
          'Using Text Cleaner with "Unwrap hard line breaks" and "Collapse extra spaces" reconstructs smooth paragraphs while keeping true blank-line breaks intact.',
        ],
      },
      {
        heading: 'Deduplicating and sorting lists reliably',
        paragraphs: [
          'Before importing tags, customer emails, or URL lists into a database or CMS, run them through Duplicate Line Remover with whitespace trimming enabled. Removing trailing spaces prevents near-identical entries from slipping past exact matching.',
        ],
      },

      {
        heading: 'Preserve meaning while cleaning text',
        paragraphs: [
          'Before changing a large list, test the cleanup settings on a short sample. Some line breaks separate real records, while others are only visual wraps copied from a PDF. Removing every line break can accidentally join separate names, addresses, or instructions into one entry.',
          'For reliable deduplication, decide whether matching should ignore letter case and surrounding spaces. Keep the original list until you have checked the number of rows before and after cleaning, especially when the text will be imported into another system.',
        ],
        bullets: [
          'Use a small sample to confirm the cleanup rules.',
          'Check a few records near the beginning, middle, and end.',
          'Review the final row count before replacing the source list.',
        ],
      },
    ],
  },
  {
    slug: 'json-to-csv-for-spreadsheets',
    title: 'Converting Nested JSON Payloads into Clean Spreadsheet CSVs',
    summary: 'How to validate API JSON exports, flatten nested properties into dot-notated columns, and export RFC-compliant CSV files.',
    category: 'developer',
    readMinutes: 4,
    publishedAt: 'November 2026',
    relatedToolSlugs: ['json-to-csv', 'json-validator', 'json-formatter', 'base64-encoder-decoder'],
    sections: [
      {
        heading: 'Validate syntax before converting',
        paragraphs: [
          'Log exports and hand-edited JSON snippets frequently contain trailing commas or missing brackets. Running raw payloads through JSON Validator pinpoints the exact line and column of syntax errors before conversion.',
        ],
      },
      {
        heading: 'Handling nested objects and inconsistent keys',
        paragraphs: [
          'Real-world API responses rarely share identical flat schemas across every record. Tasklume’s JSON to CSV Converter scans all array elements to build a unified column header list and flattens nested keys (such as customer.address.city) automatically.',
        ],
      },

      {
        heading: 'Make CSV output easier to use in spreadsheets',
        paragraphs: [
          'CSV is a plain-text format, so values containing commas, quotation marks, or line breaks must be escaped correctly. A reliable converter encloses affected values in quotes and doubles quotation marks inside a quoted field. This prevents one long address or note from shifting the remaining columns.',
          'Check how the spreadsheet application interprets the file before editing the original export. Date-like strings, long identifiers, and values with leading zeroes can be automatically reformatted. If those values are identifiers rather than numbers, import them as text.',
        ],
        bullets: [
          'Validate the JSON before converting it.',
          'Check the header row and a few nested fields after export.',
          'Preserve leading zeroes and long IDs by importing those columns as text.',
        ],
      },
    ],
  },
  {
    slug: 'local-vs-server-processing-privacy',
    title: 'Local Browser Processing vs. Server AI: How Tasklume Handles Your Data',
    summary: 'A transparent breakdown of which Tasklume tools never leave your device and how optional AI requests are isolated.',
    category: 'ai',
    readMinutes: 3,
    publishedAt: 'November 2026',
    relatedToolSlugs: ['ai-summarizer', 'ai-task-discoverer', 'pdf-merger', 'json-formatter'],
    sections: [
      {
        heading: '30 core tools with zero network transmission',
        paragraphs: [
          'All 30 tools across PDF Tools, Image Tools, Text Tools, Calculators, and Developer Tools execute strictly inside your browser tab. No uploaded files, JSON payloads, or calculation inputs are sent to Tasklume servers.',
        ],
      },
      {
        heading: 'How optional AI tools stay isolated',
        paragraphs: [
          'The 5 optional writing and discovery helpers inside AI Tools send your submitted text over HTTPS to a server-side proxy so provider API keys stay hidden. Requests are rate-limited, time-bounded, and never logged with file contents.',
        ],
      },

      {
        heading: 'Choose a tool based on the sensitivity of the input',
        paragraphs: [
          'Local browser processing and server-based AI are different privacy models. A local tool can process a file inside the current browser session, while an AI feature needs to send the text it analyses to a server and an AI provider. Read the explanation shown by the specific tool before entering personal or confidential information.',
          'Use only the minimum information needed to complete a task. Remove account numbers, private addresses, and other identifying details from examples whenever possible. On a shared or public computer, close the tab after use and avoid saving sensitive output to a shared downloads folder.',
        ],
        bullets: [
          'Prefer local processing for documents that do not need AI assistance.',
          'Do not submit confidential information unless you are comfortable with the stated processing.',
          'Check the privacy policy for retention and provider details before using optional AI features.',
        ],
      },
    ],
  },
  {
    slug: 'everyday-date-time-percentage-calculations',
    title: 'Avoiding Common Pitfalls in Date, Time, and Percentage Calculations',
    summary: 'Why daylight saving time breaks manual day math, how decimal timesheet hours work, and the three core percentage formulas.',
    category: 'calculators',
    readMinutes: 4,
    publishedAt: 'November 2026',
    relatedToolSlugs: ['date-difference-calculator', 'time-duration-calculator', 'percentage-calculator', 'unit-converter'],
    sections: [
      {
        heading: 'Inclusive vs. exclusive date ranges',
        paragraphs: [
          'When counting contract days or vacation PTO, clarify whether both the start and end dates are included. From Monday to Friday is a 4-day difference, yet spans 5 inclusive workdays. Date Difference Calculator supports toggling inclusive counting with one click.',
        ],
      },
      {
        heading: 'Converting HH:MM shifts into decimal billing hours',
        paragraphs: [
          'A 7 hour 45 minute shift is 7.75 decimal hours—not 7.45. Always divide minutes by 60 before multiplying by hourly rates, or use Time Duration Calculator to view both formats simultaneously.',
        ],
      },

      {
        heading: 'Write down the formula before entering values',
        paragraphs: [
          'For a percentage of a number, multiply the number by the percentage and divide by 100. For percentage change, subtract the old value from the new value, divide by the old value, and multiply by 100. These are different questions, so label the result clearly before using it in a report or estimate.',
          'For time calculations, distinguish clock time from decimal hours. Forty-five minutes is 0.75 hours, not 0.45 hours. For date ranges, check whether the task counts both endpoints and whether the dates use the same time zone. Daylight-saving changes can make elapsed hours differ from a simple count of calendar days.',
        ],
        bullets: [
          'Write units beside every input and output.',
          'Check whether a date range is inclusive or exclusive.',
          'Verify one result with a simple hand calculation before relying on a long batch.',
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

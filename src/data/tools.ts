import { ToolDefinition } from '../types/tasklume';

export const TOOLS: ToolDefinition[] = [
  // ================= PDF TOOLS (1-6) =================
  {
    slug: 'pdf-merger',
    name: 'PDF Merger',
    shortDescription: 'Combine multiple PDF documents into one ordered file directly in your browser.',
    category: 'pdf',
    processingMode: 'local',
    popular: true,
    keywords: ['merge pdf', 'combine pdf', 'join pdf', 'concatenate pdf'],
    synonyms: ['combine', 'join', 'append', 'bind', 'stitch', 'unify'],
    instructions: [
      'Drop two or more PDF files into the upload zone or click to browse.',
      'Drag or use the arrow buttons to arrange your PDFs in the exact order you want.',
      'Click "Merge PDFs" to assemble the combined document locally.',
      'Download the merged PDF file immediately.',
    ],
    exampleUsage: {
      inputLabel: 'invoice-jan.pdf (2 pages) + receipt-jan.pdf (1 page)',
      outputLabel: 'merged-document.pdf (3 pages)',
      summary: 'Combines separate monthly receipts and invoices into a single clean 3-page PDF for expense submission.',
    },
    faqs: [
      {
        question: 'Are my PDF files uploaded to a server?',
        answer: 'No. PDF Merger runs entirely in your browser using pdf-lib. Your documents stay on your device.',
      },
      {
        question: 'Is there a limit on how many PDFs I can merge?',
        answer: 'You can merge multiple files up to a combined size of 100 MB, depending on your device memory.',
      },
    ],
    explanatoryContent: {
      heading: 'How browser-based PDF merging preserves quality',
      paragraphs: [
        'Traditional PDF tools often upload documents to remote servers, wait in a queue, and re-render pages. Tasklume reads each PDF binary stream directly in browser memory and copies the original page dictionaries, fonts, and vector graphics into a fresh PDF container.',
        'Because pages are copied structurally rather than rasterized into images, selectable text, vector charts, and clickable links remain crisp and intact in the final document.',
      ],
    },
    relatedSlugs: ['pdf-splitter', 'pdf-page-organizer', 'pdf-page-extractor', 'pdf-compressor'],
  },
  {
    slug: 'pdf-splitter',
    name: 'PDF Splitter',
    shortDescription: 'Split a PDF into individual pages or custom page-range files.',
    category: 'pdf',
    processingMode: 'local',
    keywords: ['split pdf', 'separate pdf', 'burst pdf', 'divide pdf'],
    synonyms: ['separate', 'cut', 'divide', 'break apart', 'explode'],
    instructions: [
      'Upload a multi-page PDF document.',
      'Choose either "Every page as a separate PDF" or enter custom page ranges (e.g. 1-3, 4-6).',
      'Click "Split PDF" to generate the output files locally.',
      'Download individual PDFs or grab all results in one ZIP archive.',
    ],
    exampleUsage: {
      inputLabel: 'handbook.pdf (10 pages), ranges: 1-4, 5-10',
      outputLabel: 'handbook-part-1.pdf (4 pages) & handbook-part-2.pdf (6 pages)',
      summary: 'Splits a single 10-page handbook into two independent PDF files based on section ranges.',
    },
    faqs: [
      {
        question: 'Can I download all split pages at once?',
        answer: 'Yes. When multiple files are produced, you can download each file individually or export a single ZIP bundle.',
      },
      {
        question: 'What range syntax is supported?',
        answer: 'Use commas to separate ranges and hyphens for spans, such as "1-3, 4, 5-8".',
      },
    ],
    explanatoryContent: {
      heading: 'Splitting large PDFs cleanly without losing formatting',
      paragraphs: [
        'When sharing contracts, chapters, or scanned packets, sending an entire 50-page file is rarely ideal. Splitting lets you break a master document into clean standalone PDFs for each recipient.',
        'Each output file retains the exact page dimensions, embedded fonts, and original vector sharpness of the source PDF.',
      ],
    },
    relatedSlugs: ['pdf-page-extractor', 'pdf-merger', 'pdf-page-organizer', 'pdf-to-images'],
  },
  {
    slug: 'pdf-compressor',
    name: 'PDF Compressor',
    shortDescription: 'Optimize PDF structure locally and verify actual byte savings transparently.',
    category: 'pdf',
    processingMode: 'local',
    popular: true,
    recent: true,
    keywords: ['compress pdf', 'reduce pdf size', 'shrink pdf', 'optimize pdf'],
    synonyms: ['shrink', 'smaller pdf', 'reduce size', 'minify', 'optimize'],
    instructions: [
      'Select or drop a PDF file up to 50 MB.',
      'Choose optimization mode: Structural Re-serialization (lossless) or Rasterized Page Optimization (for image-heavy scans).',
      'Click "Optimize PDF" and inspect the exact byte comparison.',
      'Download the result only if the file size actually decreased.',
    ],
    exampleUsage: {
      inputLabel: 'scanned-report.pdf (4.8 MB)',
      outputLabel: 'scanned-report-optimized.pdf (1.9 MB — 60.4% smaller)',
      summary: 'Rebuilds object streams or downsamples oversized embedded scan canvases and reports exact real savings.',
    },
    faqs: [
      {
        question: 'Why does structural compression sometimes not shrink a PDF?',
        answer: 'Many modern PDFs already use compressed object streams. Tasklume compares the exact input and output byte sizes and honestly tells you if no reduction occurred rather than claiming fake savings.',
      },
      {
        question: 'When should I use Rasterized Page Optimization?',
        answer: 'Use it for image-heavy scans or exported slide decks where reducing image resolution noticeably shrinks file size. Note that rasterizing converts selectable text into page images.',
      },
    ],
    explanatoryContent: {
      heading: 'Honest PDF size reduction in the browser',
      paragraphs: [
        'PDF files grow large for two distinct reasons: unoptimized internal object streams and metadata, or high-DPI embedded photographs and scans.',
        'Tasklume gives you full transparency by measuring input and output byte counts directly. Lossless structural mode strips redundant cross-reference tables using object streams, while scan-compression mode re-renders oversized pages at your chosen JPEG quality.',
      ],
    },
    relatedSlugs: ['pdf-merger', 'image-compressor', 'pdf-page-extractor', 'pdf-to-images'],
  },
  {
    slug: 'pdf-page-extractor',
    name: 'PDF Page Extractor',
    shortDescription: 'Pull specific pages or ranges out of a PDF into a clean new document.',
    category: 'pdf',
    processingMode: 'local',
    keywords: ['extract pdf pages', 'keep pdf pages', 'select pdf pages'],
    synonyms: ['pull pages', 'pick pages', 'subset', 'filter pages'],
    instructions: [
      'Upload your PDF document.',
      'Preview the page thumbnails or enter page numbers and ranges (e.g., 1, 3-5, 9).',
      'Click "Extract Pages" to build a new PDF containing only your selection.',
      'Download your extracted PDF.',
    ],
    exampleUsage: {
      inputLabel: 'annual-filing.pdf (24 pages), pages selected: 2, 14-16',
      outputLabel: 'extracted-pages.pdf (4 pages)',
      summary: 'Creates a focused 4-page summary PDF containing only the selected pages in order.',
    },
    faqs: [
      {
        question: 'Does extracting modify my original file?',
        answer: 'No. Your source file remains untouched on disk while a brand-new PDF is generated in memory.',
      },
      {
        question: 'Can I click visual thumbnails instead of typing numbers?',
        answer: 'Yes. Visual page thumbnails load automatically so you can click pages to include or exclude them.',
      },
    ],
    explanatoryContent: {
      heading: 'Extracting exact pages without altering the rest of the file',
      paragraphs: [
        'Instead of printing to PDF and losing quality, page extraction copies only the selected page indices into a new valid PDF structure.',
        'Combined with visual thumbnails powered by PDF.js, you can confirm every page visually before downloading.',
      ],
    },
    relatedSlugs: ['pdf-splitter', 'pdf-page-organizer', 'pdf-merger', 'pdf-to-images'],
  },
  {
    slug: 'pdf-page-organizer',
    name: 'PDF Page Organizer',
    shortDescription: 'Visually reorder, rotate, and delete PDF pages before exporting.',
    category: 'pdf',
    processingMode: 'local',
    recent: true,
    keywords: ['reorder pdf', 'rotate pdf', 'delete pdf pages', 'organize pdf'],
    synonyms: ['rearrange', 'sort pages', 'turn', 'flip', 'remove page'],
    instructions: [
      'Drop a PDF file to render live page thumbnails.',
      'Move pages left or right, rotate individual pages 90°, or remove unwanted pages.',
      'Click "Export Organized PDF" to save the updated layout.',
    ],
    exampleUsage: {
      inputLabel: 'contract-scan.pdf (upside-down page 2, blank page 4)',
      outputLabel: 'contract-organized.pdf (page 2 rotated 180°, blank page removed)',
      summary: 'Fixes scanned page orientation and removes blank pages in one visual pass.',
    },
    faqs: [
      {
        question: 'Does rotating pages reduce image sharpness?',
        answer: 'No. Rotation updates the PDF page /Rotate flag losslessly without re-encoding page contents.',
      },
      {
        question: 'Can I undo a page deletion before exporting?',
        answer: 'Yes. Click "Reset Order" at any time to restore the original page sequence and rotations.',
      },
    ],
    explanatoryContent: {
      heading: 'Visual page management without desktop software',
      paragraphs: [
        'Scanned documents frequently arrive out of order, upside down, or padded with blank separator sheets. Tasklume renders lightweight page thumbnails locally so you can inspect and fix the entire packet in seconds.',
        'Every change happens in browser memory, making it safe for sensitive contracts, medical forms, and financial statements.',
      ],
    },
    relatedSlugs: ['pdf-merger', 'pdf-page-extractor', 'pdf-splitter', 'pdf-to-images'],
  },
  {
    slug: 'pdf-to-images',
    name: 'PDF to Images',
    shortDescription: 'Render every PDF page as crisp PNG or JPG images with selectable resolution.',
    category: 'pdf',
    processingMode: 'local',
    keywords: ['pdf to png', 'pdf to jpg', 'convert pdf to image', 'render pdf'],
    synonyms: ['pdf to picture', 'export slides', 'rasterize', 'snapshot'],
    instructions: [
      'Upload a PDF file to inspect page count.',
      'Select output format (PNG or JPG) and render scale (1x, 1.5x, or 2x).',
      'Click "Convert Pages" to render previews locally.',
      'Download individual page images or export all images as a ZIP file.',
    ],
    exampleUsage: {
      inputLabel: 'presentation.pdf (5 pages) at 2x PNG',
      outputLabel: '5 crisp PNG files (or presentation-images.zip)',
      summary: 'Exports crisp high-resolution slides ready for presentations, web embeds, or social posts.',
    },
    faqs: [
      {
        question: 'Which format should I pick: PNG or JPG?',
        answer: 'Choose PNG for sharp text, diagrams, and charts. Choose JPG when smaller file size is preferred for photo-heavy pages.',
      },
      {
        question: 'How high is 2x scale?',
        answer: '2x renders at 144+ DPI equivalent, which produces crisp retina-ready images for most letter/A4 documents.',
      },
    ],
    explanatoryContent: {
      heading: 'Converting PDF pages into web-ready raster images',
      paragraphs: [
        'PDFs cannot always be embedded directly into slide decks, messaging apps, or CMS galleries. Rendering pages via PDF.js onto an HTML5 Canvas converts vector typography and graphics into clean PNG or JPG files.',
        'Adjusting the render scale lets you balance sharpness and memory usage on mobile or low-power devices.',
      ],
    },
    relatedSlugs: ['image-compressor', 'image-format-converter', 'pdf-splitter', 'pdf-page-extractor'],
  },

  // ================= IMAGE TOOLS (7-12) =================
  {
    slug: 'image-compressor',
    name: 'Image Compressor',
    shortDescription: 'Shrink JPG, PNG, and WebP file sizes while preserving visual clarity.',
    category: 'image',
    processingMode: 'local',
    popular: true,
    keywords: ['compress image', 'reduce jpg size', 'compress png', 'webp compressor'],
    synonyms: ['shrink photo', 'optimize image', 'reduce file size', 'smaller jpg'],
    instructions: [
      'Drop one or more JPG, PNG, or WebP images.',
      'Set your target quality and optional maximum width/height.',
      'Review the exact before-and-after byte comparison and visual preview.',
      'Download the compressed image.',
    ],
    exampleUsage: {
      inputLabel: 'product-hero.jpg (2.4 MB, 3000×2000)',
      outputLabel: 'product-hero-compressed.jpg (380 KB — 84.2% smaller)',
      summary: 'Compresses high-resolution photography for fast web loading without visible artifacts.',
    },
    faqs: [
      {
        question: 'Does compression happen on my device?',
        answer: 'Yes. Compression runs locally via browser-image-compression and Web Workers.',
      },
      {
        question: 'What if the compressed output is larger than my already-optimized file?',
        answer: 'Tasklume checks the resulting byte count and alerts you if your original image is already smaller.',
      },
    ],
    explanatoryContent: {
      heading: 'Why image compression improves web performance',
      paragraphs: [
        'Uncompressed camera photos and design exports are often the single largest contributor to slow page loads. Reducing quality slightly (for example from 100% to 80%) typically cuts file size by 60–85% with virtually imperceptible visual change.',
        'Because processing runs locally in your browser, even large product catalogs or private photos are compressed rapidly without uploading anything.',
      ],
    },
    relatedSlugs: ['image-resizer', 'image-format-converter', 'image-cropper', 'pdf-compressor'],
  },
  {
    slug: 'image-resizer',
    name: 'Image Resizer',
    shortDescription: 'Resize images to exact pixel dimensions or social presets with aspect lock.',
    category: 'image',
    processingMode: 'local',
    keywords: ['resize image', 'change image dimensions', 'scale photo', 'pixel resize'],
    synonyms: ['scale', 'dimensions', 'width height', 'thumbnail'],
    instructions: [
      'Upload a JPG, PNG, or WebP image.',
      'Enter target width or height (toggle aspect lock to avoid stretching) or pick a quick preset.',
      'Choose output format and quality, then click "Resize Image".',
      'Preview and download the resized file.',
    ],
    exampleUsage: {
      inputLabel: 'banner-raw.png (2560×1440)',
      outputLabel: 'banner-resized.png (1280×720)',
      summary: 'Downscales a 2K banner cleanly to exact 1280×720 dimensions.',
    },
    faqs: [
      {
        question: 'Will locking the aspect ratio prevent distortion?',
        answer: 'Yes. With aspect lock enabled, changing either width or height automatically calculates the matching dimension.',
      },
      {
        question: 'Does it support transparent PNGs?',
        answer: 'Yes. Exporting as PNG or WebP preserves alpha transparency.',
      },
    ],
    explanatoryContent: {
      heading: 'Resizing images cleanly with high-quality canvas smoothing',
      paragraphs: [
        'Serving a 4000-pixel photo inside a 600-pixel container wastes bandwidth and slows down rendering. Resizing to the exact target pixel width before publishing keeps pages crisp and fast.',
        'Tasklume uses high-quality HTML5 Canvas resampling (`imageSmoothingQuality = "high"`) to keep edges smooth during downscaling.',
      ],
    },
    relatedSlugs: ['image-cropper', 'image-compressor', 'image-format-converter', 'image-to-base64'],
  },
  {
    slug: 'image-format-converter',
    name: 'Image Format Converter',
    shortDescription: 'Convert images seamlessly between PNG, JPG, and WebP formats.',
    category: 'image',
    processingMode: 'local',
    popular: true,
    keywords: ['convert image', 'png to jpg', 'jpg to webp', 'webp to png'],
    synonyms: ['change format', 'turn into jpg', 'export webp', 'transcode'],
    instructions: [
      'Drop your source image (JPG, PNG, WebP, GIF, or SVG).',
      'Select the target format (WebP, PNG, or JPG) and quality level.',
      'If converting a transparent PNG to JPG, choose a solid background fill color.',
      'Click "Convert Image" and download the result.',
    ],
    exampleUsage: {
      inputLabel: 'screenshot.png (1.2 MB)',
      outputLabel: 'screenshot.webp (210 KB)',
      summary: 'Converts a bulky PNG screenshot into modern WebP format for an 82% smaller footprint.',
    },
    faqs: [
      {
        question: 'Why does converting PNG to JPG add a background color?',
        answer: 'The JPEG format does not support transparency. Choosing white (or a custom color) prevents transparent pixels from turning black.',
      },
      {
        question: 'Is WebP supported by modern browsers?',
        answer: 'Yes. All modern desktop and mobile browsers support WebP with significantly smaller file sizes than PNG or JPG.',
      },
    ],
    explanatoryContent: {
      heading: 'Choosing between JPG, PNG, and WebP',
      paragraphs: [
        'Each image format excels in a specific scenario: JPG is ideal for photographs, PNG shines for crisp UI screenshots and alpha transparency, and WebP delivers both transparency and compact compression for the modern web.',
        'Converting directly in your browser gives you instant format control without uploading proprietary assets.',
      ],
    },
    relatedSlugs: ['image-compressor', 'image-resizer', 'image-to-base64', 'pdf-to-images'],
  },
  {
    slug: 'image-cropper',
    name: 'Image Cropper',
    shortDescription: 'Crop images interactively with custom drag handles and aspect ratio presets.',
    category: 'image',
    processingMode: 'local',
    recent: true,
    keywords: ['crop image', 'trim photo', 'cut image', 'aspect ratio crop'],
    synonyms: ['trim', 'cut photo', 'square crop', 'frame'],
    instructions: [
      'Upload an image file.',
      'Select an aspect ratio preset (Free, 1:1, 16:9, 4:3, 3:2) or adjust the crop rectangle directly.',
      'Drag the crop box or fine-tune coordinates and dimensions.',
      'Click "Crop & Preview" and download the cropped image.',
    ],
    exampleUsage: {
      inputLabel: 'team-photo.jpg (1920×1080), preset: 1:1 Square',
      outputLabel: 'team-avatar.jpg (900×900)',
      summary: 'Extracts a centered square avatar cleanly from a wide landscape photo.',
    },
    faqs: [
      {
        question: 'Can I crop to an exact pixel dimension?',
        answer: 'Yes. You can drag visually on the canvas or type exact X, Y, width, and height values.',
      },
      {
        question: 'Are transparency and original resolution preserved?',
        answer: 'Yes. Cropping extracts directly from the full-resolution source image pixels.',
      },
    ],
    explanatoryContent: {
      heading: 'Precision cropping at native pixel resolution',
      paragraphs: [
        'Even when a large photograph fits inside a smaller screen preview, Tasklume maps your crop selection back to the full-resolution source dimensions so you never lose sharpness.',
        'Aspect ratio presets make preparing thumbnails, square profile icons, and 16:9 presentation headers fast and consistent.',
      ],
    },
    relatedSlugs: ['image-resizer', 'image-compressor', 'image-format-converter', 'image-color-picker'],
  },
  {
    slug: 'image-color-picker',
    name: 'Image Color Picker',
    shortDescription: 'Inspect pixel colors with an interactive eyedropper and extract dominant palettes.',
    category: 'image',
    processingMode: 'local',
    keywords: ['color picker from image', 'eyedropper', 'extract palette', 'hex from image'],
    synonyms: ['eyedropper', 'sample color', 'hex code', 'palette generator'],
    instructions: [
      'Upload any image (PNG, JPG, WebP, or SVG).',
      'Move your cursor over the image to inspect live pixel colors and click to pin a color.',
      'Explore the automatically extracted dominant color palette below.',
      'Click any HEX, RGB, or HSL swatch to copy it to your clipboard.',
    ],
    exampleUsage: {
      inputLabel: 'brand-moodboard.png',
      outputLabel: 'HEX #0D9488 · RGB(13, 148, 136) · HSL(175, 84%, 32%)',
      summary: 'Samples exact brand colors from mockups or screenshots in one click.',
    },
    faqs: [
      {
        question: 'How accurate is the eyedropper?',
        answer: 'Clicking maps straight to the underlying HTML5 Canvas pixel coordinates, giving you exact 8-bit RGB and HEX values.',
      },
      {
        question: 'How are the dominant palette colors chosen?',
        answer: 'Tasklume samples pixels across the image, groups similar colors by perceptual distance, and surfaces the most representative tones.',
      },
    ],
    explanatoryContent: {
      heading: 'Sampling exact design tokens from any image',
      paragraphs: [
        'Designers and front-end engineers frequently need to match a color from a logo, UI screenshot, or photograph. Having an in-browser pixel sampler plus instant HEX, RGB, and HSL conversion removes guesswork.',
        'All pixel inspection runs locally on an in-memory canvas with zero uploads.',
      ],
    },
    relatedSlugs: ['image-to-base64', 'image-cropper', 'image-format-converter', 'url-encoder-decoder'],
  },
  {
    slug: 'image-to-base64',
    name: 'Image to Base64',
    shortDescription: 'Encode images into Base64 Data URIs, CSS background rules, and HTML tags.',
    category: 'image',
    processingMode: 'local',
    keywords: ['image to base64', 'data uri', 'encode image', 'css base64'],
    synonyms: ['data url', 'inline image', 'base64 img', 'embed svg'],
    instructions: [
      'Drop a small icon, logo, or image file (PNG, JPG, WebP, SVG, or GIF).',
      'Copy the generated Data URI, raw Base64 string, HTML <img> snippet, or CSS url() snippet.',
      'Check the encoded character length to ensure inline embedding fits your bundle budget.',
    ],
    exampleUsage: {
      inputLabel: 'icon.svg (1.4 KB)',
      outputLabel: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0i...',
      summary: 'Generates a ready-to-paste Data URI for inline emails, CSS icons, or single-file HTML templates.',
    },
    faqs: [
      {
        question: 'When should I inline an image as Base64?',
        answer: 'Base64 Data URIs are best for tiny icons, favicons, or email templates under 10 KB where saving an HTTP request outweighs the ~33% Base64 size overhead.',
      },
      {
        question: 'Can I copy just the raw Base64 payload without the data: prefix?',
        answer: 'Yes. Switch between Data URI, Raw Base64, HTML Tag, and CSS Background tabs.',
      },
    ],
    explanatoryContent: {
      heading: 'Understanding Base64 image encoding overhead',
      paragraphs: [
        'Base64 represents binary image bytes using 64 printable ASCII characters. This makes images safe to embed inside JSON payloads, CSS stylesheets, or self-contained HTML emails.',
        'Because Base64 expands binary size by roughly 33%, Tasklume displays both the original file size and encoded output size so you can make informed performance trade-offs.',
      ],
    },
    relatedSlugs: ['base64-encoder-decoder', 'image-compressor', 'image-format-converter', 'json-formatter'],
  },

  // ================= TEXT TOOLS (13-18) =================
  {
    slug: 'word-counter',
    name: 'Word Counter',
    shortDescription: 'Count words, sentences, paragraphs, reading time, and top keywords instantaneously.',
    category: 'text',
    processingMode: 'local',
    popular: true,
    keywords: ['word count', 'word counter', 'reading time', 'essay length'],
    synonyms: ['count words', 'essay counter', 'article length', 'speaking time'],
    instructions: [
      'Paste or type your text into the editor.',
      'View live word, character, sentence, and paragraph counts above the editor.',
      'Check estimated reading time (225 WPM) and speaking time (130 WPM).',
      'Use Sample Text or Clear at any time.',
    ],
    exampleUsage: {
      inputLabel: '450-word blog draft',
      outputLabel: '450 words · 2,840 chars · 2 min read · 3 min speaking',
      summary: 'Provides immediate editorial metrics as you edit essays, posts, or scripts.',
    },
    faqs: [
      {
        question: 'How are words counted?',
        answer: 'Words are tokenized across whitespace boundaries with punctuation trimmed cleanly so hyphenated words and extra spaces are handled accurately.',
      },
      {
        question: 'Is my text saved anywhere?',
        answer: 'No. Everything runs live in browser memory and clears immediately when you click Clear or close the tab.',
      },
    ],
    explanatoryContent: {
      heading: 'Accurate word and reading-time analytics',
      paragraphs: [
        'Whether you are meeting a strict grant word limit, pacing a keynote script, or checking meta description bounds, live metrics eliminate manual copy-pasting into heavy word processors.',
        'Tasklume also surfaces your top recurring terms so you can spot accidental word repetition while editing.',
      ],
    },
    relatedSlugs: ['character-counter', 'case-converter', 'text-cleaner', 'ai-summarizer'],
  },
  {
    slug: 'character-counter',
    name: 'Character Counter',
    shortDescription: 'Measure exact characters with and without spaces, UTF-8 bytes, and platform limits.',
    category: 'text',
    processingMode: 'local',
    keywords: ['character count', 'letter counter', 'utf8 bytes', 'meta length'],
    synonyms: ['char count', 'string length', 'sms length', 'title length'],
    instructions: [
      'Type or paste text into the input box.',
      'Inspect characters (with spaces), characters (without spaces), lines, and UTF-8 byte size.',
      'Check live progress bars against common SEO, SMS, and social character limits.',
    ],
    exampleUsage: {
      inputLabel: 'Free browser-based tools to simplify your digital life.',
      outputLabel: '57 characters · 49 without spaces · 57 bytes',
      summary: 'Confirms headlines and SEO meta tags fit cleanly within search snippet bounds.',
    },
    faqs: [
      {
        question: 'Why does UTF-8 byte count sometimes differ from character count?',
        answer: 'Accented characters and emoji occupy 2 to 4 bytes in UTF-8 encoding, while standard ASCII letters occupy 1 byte.',
      },
      {
        question: 'Does it count line breaks?',
        answer: 'Line count is displayed separately, and character-with-spaces includes newline characters just like standard form validators.',
      },
    ],
    explanatoryContent: {
      heading: 'Tracking character limits across platforms and databases',
      paragraphs: [
        'SEO title tags, meta descriptions, SMS gateways, and database VARCHAR columns enforce strict character or byte limits. Knowing both character count and UTF-8 byte length prevents unexpected truncation.',
        'All counts update synchronously with zero input lag.',
      ],
    },
    relatedSlugs: ['word-counter', 'case-converter', 'text-cleaner', 'url-encoder-decoder'],
  },
  {
    slug: 'case-converter',
    name: 'Case Converter',
    shortDescription: 'Transform text between Title Case, Sentence case, camelCase, snake_case, and more.',
    category: 'text',
    processingMode: 'local',
    keywords: ['case converter', 'uppercase', 'lowercase', 'title case', 'camelCase', 'snake_case'],
    synonyms: ['capitalize', 'fix caps', 'change case', 'kebab case'],
    instructions: [
      'Paste or type your text into the editor.',
      'Click any target casing button (Sentence case, Title Case, UPPERCASE, lowercase, camelCase, PascalCase, snake_case, kebab-case).',
      'Copy the converted text or download it as a .txt file.',
    ],
    exampleUsage: {
      inputLabel: 'USER PROFILE SETTINGS PAGE',
      outputLabel: 'Title Case: User Profile Settings Page · snake_case: user_profile_settings_page',
      summary: 'Fixes accidental Caps Lock text or converts labels directly into code identifiers.',
    },
    faqs: [
      {
        question: 'Does Title Case handle small words like "and" or "of"?',
        answer: 'Yes. Title Case keeps minor articles, conjunctions, and short prepositions lowercase unless they are the first or last word.',
      },
      {
        question: 'Can it convert multi-line lists to snake_case?',
        answer: 'Yes. Each line is transformed independently so multi-line identifier lists stay cleanly separated.',
      },
    ],
    explanatoryContent: {
      heading: 'Consistent capitalization for writers and developers',
      paragraphs: [
        'Re-typing headings stuck in ALL CAPS or manually renaming database keys into camelCase wastes time. One-click transformations ensure consistent editorial styling and clean code naming conventions.',
      ],
    },
    relatedSlugs: ['text-cleaner', 'duplicate-line-remover', 'word-counter', 'json-formatter'],
  },
  {
    slug: 'duplicate-line-remover',
    name: 'Duplicate Line Remover',
    shortDescription: 'Deduplicate lists, emails, or logs with optional sorting and whitespace trimming.',
    category: 'text',
    processingMode: 'local',
    popular: true,
    keywords: ['remove duplicate lines', 'deduplicate list', 'unique lines', 'sort lines'],
    synonyms: ['dedupe', 'unique', 'remove repeats', 'clean list'],
    instructions: [
      'Paste your multi-line list into the input box.',
      'Toggle options for Case-Sensitive matching, Trim Whitespace, Remove Empty Lines, and Sort Output.',
      'Inspect the cleaned list and exact count of duplicates removed.',
      'Copy or download the deduplicated list.',
    ],
    exampleUsage: {
      inputLabel: 'apple\\nbanana\\nApple\\norange\\nbanana (5 lines)',
      outputLabel: 'apple\\nbanana\\norange (3 unique lines · 2 duplicates removed)',
      summary: 'Deduplicates mailing lists, keyword exports, or server logs in milliseconds.',
    },
    faqs: [
      {
        question: 'Does it preserve the original order of first appearances?',
        answer: 'Yes, when Sort Output is set to "Keep Original Order", only subsequent duplicates are stripped.',
      },
      {
        question: 'How does Case-Sensitive toggle work?',
        answer: 'When turned off (default), "Apple" and "apple" are treated as duplicates and the first occurrence is kept.',
      },
    ],
    explanatoryContent: {
      heading: 'Fast list deduplication without spreadsheet formulas',
      paragraphs: [
        'Cleaning CSV columns, tag lists, or exported log lines should not require opening a spreadsheet. Using an O(n) Set lookup in browser memory, Tasklume deduplicates thousands of lines instantaneously.',
      ],
    },
    relatedSlugs: ['text-cleaner', 'case-converter', 'json-to-csv', 'word-counter'],
  },
  {
    slug: 'text-cleaner',
    name: 'Text Cleaner',
    shortDescription: 'Strip extra spaces, blank lines, HTML tags, URLs, or messy line breaks in one click.',
    category: 'text',
    processingMode: 'local',
    keywords: ['clean text', 'remove extra spaces', 'strip html', 'normalize line breaks'],
    synonyms: ['sanitize', 'tidy text', 'fix spacing', 'unwrap lines'],
    instructions: [
      'Paste messy text copied from PDFs, emails, or web pages.',
      'Enable the cleanup rules you need (collapse extra spaces, trim lines, remove blank lines, strip HTML tags, unwrap hard line breaks).',
      'Copy or download the clean result.',
    ],
    exampleUsage: {
      inputLabel: 'Text   with   irregular\\n\\n\\nspaces  and <b>tags</b>.',
      outputLabel: 'Text with irregular spaces and tags.',
      summary: 'Turns ragged PDF copy-pastes into clean, ready-to-publish paragraphs.',
    },
    faqs: [
      {
        question: 'What does "Unwrap hard line breaks" do?',
        answer: 'PDFs often insert a line break at the end of every visual line. Unwrapping joins single line breaks into smooth paragraphs while keeping double-newline paragraph breaks.',
      },
      {
        question: 'Is HTML stripping safe?',
        answer: 'Yes. HTML tags are stripped using pure regex/text parsing without executing scripts or injecting untrusted markup into the DOM.',
      },
    ],
    explanatoryContent: {
      heading: 'Fixing broken formatting from PDFs and web copy-pastes',
      paragraphs: [
        'Copying text from PDF documents, chat threads, or web tables often introduces hidden non-breaking spaces, ragged line wraps, and stray markup tags. Applying composable cleanup rules restores clean plain text immediately.',
      ],
    },
    relatedSlugs: ['duplicate-line-remover', 'case-converter', 'word-counter', 'html-entity-encoder-decoder'],
  },
  {
    slug: 'lorem-ipsum-generator',
    name: 'Lorem Ipsum Generator',
    shortDescription: 'Generate clean placeholder paragraphs, sentences, or word blocks for UI layouts.',
    category: 'text',
    processingMode: 'local',
    keywords: ['lorem ipsum', 'placeholder text', 'dummy text', 'mockup text'],
    synonyms: ['filler text', 'sample copy', 'lipsum', 'design text'],
    instructions: [
      'Select generation unit: Paragraphs, Sentences, or Words.',
      'Set the desired quantity using the slider or numeric input.',
      'Choose whether to start with the classic "Lorem ipsum dolor sit amet..." opening.',
      'Copy or download the generated text.',
    ],
    exampleUsage: {
      inputLabel: '3 Paragraphs · Classic opening enabled',
      outputLabel: '3 balanced paragraphs (~180 words) ready for layout testing',
      summary: 'Produces balanced Latin filler copy for wireframes, typography tests, and print proofs.',
    },
    faqs: [
      {
        question: 'Can I generate an exact number of words?',
        answer: 'Yes. Switch the unit selector to Words and enter any count between 5 and 2,000.',
      },
      {
        question: 'Why use Lorem Ipsum during layout design?',
        answer: 'Neutral placeholder text lets reviewers evaluate hierarchy, line length, and spacing without getting distracted by unfinished draft copy.',
      },
    ],
    explanatoryContent: {
      heading: 'Testing typography and line measure with realistic copy',
      paragraphs: [
        'Balanced placeholder text helps designers verify column widths (65–75 characters), paragraph spacing, and responsive wrapping across desktop and mobile viewports before final editorial copy arrives.',
      ],
    },
    relatedSlugs: ['word-counter', 'character-counter', 'case-converter', 'text-cleaner'],
  },

  // ================= CALCULATORS (19-24) =================
  {
    slug: 'percentage-calculator',
    name: 'Percentage Calculator',
    shortDescription: 'Solve percentage of a number, percentage share, and percent change with formulas.',
    category: 'calculators',
    processingMode: 'local',
    popular: true,
    keywords: ['percentage calculator', 'percent change', 'discount calculator', 'percent of'],
    synonyms: ['percent', 'markup', 'growth rate', 'tax calc'],
    instructions: [
      'Use any of the three calculator cards: "What is X% of Y?", "X is what % of Y?", or "Percentage Increase/Decrease".',
      'Enter your numbers to view instant results and the step-by-step formula.',
      'Click Copy or Reset whenever needed.',
    ],
    exampleUsage: {
      inputLabel: 'From 120 to 150',
      outputLabel: '+25% increase (difference: +30)',
      summary: 'Computes exact margins, growth rates, discounts, and test scores with transparent math.',
    },
    faqs: [
      {
        question: 'What happens if the starting value in Percentage Change is 0?',
        answer: 'Percentage change from 0 is mathematically undefined (division by zero), so the calculator displays a clear validation note instead of NaN.',
      },
      {
        question: 'How many decimal places are shown?',
        answer: 'Results display clean rounded values up to 4 significant decimals without trailing zero clutter.',
      },
    ],
    explanatoryContent: {
      heading: 'Three everyday percentage formulas made clear',
      paragraphs: [
        'Percentage questions usually fall into three patterns: finding a portion of a total (like tax or tips), finding what share one value represents of another, and measuring relative growth or discount between two numbers.',
        'Seeing the exact arithmetic alongside the answer helps double-check financial and analytical work.',
      ],
    },
    relatedSlugs: ['average-calculator', 'unit-converter', 'date-difference-calculator', 'time-duration-calculator'],
  },
  {
    slug: 'date-difference-calculator',
    name: 'Date Difference Calculator',
    shortDescription: 'Calculate exact days, weeks, business days, and calendar breakdown between two dates.',
    category: 'calculators',
    processingMode: 'local',
    keywords: ['date difference', 'days between dates', 'duration between dates', 'working days'],
    synonyms: ['days until', 'day counter', 'date span', 'calendar diff'],
    instructions: [
      'Pick a Start Date and an End Date.',
      'Optionally include the end date (+1 day) for inclusive contract or hotel-night counting.',
      'Inspect total days, weeks, months/years breakdown, and weekday (Mon–Fri) count.',
    ],
    exampleUsage: {
      inputLabel: '2026-01-15 to 2026-04-01',
      outputLabel: '2 months, 17 days · 76 total days · 54 weekdays',
      summary: 'Calculates project timelines, notice periods, and billing cycles accurately across leap years.',
    },
    faqs: [
      {
        question: 'Does it account for leap years and varying month lengths?',
        answer: 'Yes. Calculations use date-fns calendar arithmetic, handling 28, 29, 30, and 31-day months automatically.',
      },
      {
        question: 'What does "Include end date" mean?',
        answer: 'Enabling inclusive mode adds 1 day so that counting from Monday to Wednesday equals 3 inclusive days instead of a 2-day difference.',
      },
    ],
    explanatoryContent: {
      heading: 'Calendar-accurate date intervals without timezone drift',
      paragraphs: [
        'Computing date differences manually with 86,400-second division often breaks during Daylight Saving Time transitions. Parsing dates into local calendar midnights with date-fns guarantees accurate day counts every time.',
      ],
    },
    relatedSlugs: ['age-calculator', 'time-duration-calculator', 'percentage-calculator', 'unit-converter'],
  },
  {
    slug: 'age-calculator',
    name: 'Age Calculator',
    shortDescription: 'Compute exact chronological age in years, months, days, and next birthday countdown.',
    category: 'calculators',
    processingMode: 'local',
    keywords: ['age calculator', 'how old am i', 'birthday countdown', 'exact age'],
    synonyms: ['birth date', 'chronological age', 'days lived', 'next birthday'],
    instructions: [
      'Select a Date of Birth.',
      'Optionally adjust the "Calculate Age As Of" target date (defaults to today).',
      'View exact years, months, days, total weeks/days lived, and days until the next birthday.',
    ],
    exampleUsage: {
      inputLabel: 'Birthdate: 1995-07-14 · As of: 2026-11-23',
      outputLabel: '31 years, 4 months, 9 days · 233 days until next birthday',
      summary: 'Calculates exact chronological age for forms, milestones, or future target dates.',
    },
    faqs: [
      {
        question: 'Can I calculate how old someone will be on a future date?',
        answer: 'Yes. Change the "Calculate Age As Of" field to any past or future date after the birthdate.',
      },
      {
        question: 'How are leap-day birthdays (Feb 29) handled?',
        answer: 'Calendar intervals step cleanly through leap years using date-fns interval logic.',
      },
    ],
    explanatoryContent: {
      heading: 'Exact calendar age breakdowns',
      paragraphs: [
        'Official paperwork, school enrollment cutoffs, and milestone planning often require exact years, months, and remaining days rather than a rough year subtraction. Tasklume breaks down both the calendar interval and total elapsed days.',
      ],
    },
    relatedSlugs: ['date-difference-calculator', 'time-duration-calculator', 'percentage-calculator', 'unit-converter'],
  },
  {
    slug: 'time-duration-calculator',
    name: 'Time Duration Calculator',
    shortDescription: 'Calculate elapsed hours/minutes/seconds between times or add/subtract durations.',
    category: 'calculators',
    processingMode: 'local',
    keywords: ['time duration', 'hours calculator', 'time difference', 'add time'],
    synonyms: ['timesheet', 'elapsed time', 'shift hours', 'stopwatch math'],
    instructions: [
      'Choose "Time Between" (start/end time with optional overnight toggle) or "Add / Subtract Time".',
      'Enter hours, minutes, and seconds.',
      'View total hours:minutes:seconds, decimal hours (for timesheets), and total minutes.',
    ],
    exampleUsage: {
      inputLabel: '08:45:00 to 17:15:00',
      outputLabel: '8h 30m 00s · 8.50 decimal hours · 510 minutes',
      summary: 'Converts shift logs or video durations into exact HH:MM:SS and decimal billing hours.',
    },
    faqs: [
      {
        question: 'How do overnight shifts work?',
        answer: 'When the end time is earlier than the start time (e.g. 22:00 to 06:30), toggle "Crosses midnight" or it auto-detects the next-day span.',
      },
      {
        question: 'Why show decimal hours?',
        answer: 'Payroll and invoicing systems typically require decimal hours (e.g. 8.50 instead of 8:30).',
      },
    ],
    explanatoryContent: {
      heading: 'Seamless sexagesimal and decimal time math',
      paragraphs: [
        'Base-60 time arithmetic makes adding shift logs, podcast timestamps, or editing timelines error-prone when done mentally. Converting cleanly between HH:MM:SS, total minutes, and decimal hours eliminates timesheet rounding mistakes.',
      ],
    },
    relatedSlugs: ['date-difference-calculator', 'age-calculator', 'average-calculator', 'unit-converter'],
  },
  {
    slug: 'average-calculator',
    name: 'Average Calculator',
    shortDescription: 'Compute mean, median, mode, range, sum, and standard deviation from any list of numbers.',
    category: 'calculators',
    processingMode: 'local',
    keywords: ['average calculator', 'mean median mode', 'standard deviation', 'statistics'],
    synonyms: ['mean', 'median', 'stats', 'grade average'],
    instructions: [
      'Enter numbers separated by commas, spaces, or new lines.',
      'Inspect Mean, Median, Mode, Sum, Count, Min, Max, Range, and Sample/Population Standard Deviation.',
      'Click Sample Data to test or Clear to start over.',
    ],
    exampleUsage: {
      inputLabel: '12, 18, 20, 20, 25, 31',
      outputLabel: 'Mean: 21 · Median: 20 · Mode: 20 · Sum: 126 · Count: 6',
      summary: 'Summarizes numeric datasets quickly without opening a spreadsheet.',
    },
    faqs: [
      {
        question: 'What happens if there is invalid text mixed in?',
        answer: 'Tasklume validates numeric tokens cleanly and highlights any non-numeric entries so silent miscalculations never occur.',
      },
      {
        question: 'What is the difference between Mean and Median?',
        answer: 'Mean is the arithmetic average (sum divided by count), while Median is the middle sorted value—helpful when outliers skew the mean.',
      },
    ],
    explanatoryContent: {
      heading: 'Beyond simple averages: mean, median, and spread',
      paragraphs: [
        'A single mean can hide skewed distributions or extreme outliers. Viewing median, mode, min/max range, and standard deviation side by side gives you an accurate picture of your numbers in seconds.',
      ],
    },
    relatedSlugs: ['percentage-calculator', 'unit-converter', 'json-to-csv', 'time-duration-calculator'],
  },
  {
    slug: 'unit-converter',
    name: 'Unit Converter',
    shortDescription: 'Convert length, weight, temperature, area, volume, speed, and digital storage units.',
    category: 'calculators',
    processingMode: 'local',
    popular: true,
    keywords: ['unit converter', 'metric to imperial', 'kg to lbs', 'celsius to fahrenheit', 'mb to gb'],
    synonyms: ['convert units', 'measurements', 'km to miles', 'cm to inches'],
    instructions: [
      'Select a measurement category (Length, Weight, Temperature, Area, Volume, Speed, Digital Storage, Time).',
      'Type a value and select From and To units.',
      'Click Swap to reverse units or inspect all equivalent units in the reference table below.',
    ],
    exampleUsage: {
      inputLabel: '100 Kilometers (km) → Miles (mi)',
      outputLabel: '62.137119 Miles',
      summary: 'Converts metric, imperial, and digital storage units instantly with full precision.',
    },
    faqs: [
      {
        question: 'Does Digital Storage use binary (1024) or decimal (1000) units?',
        answer: 'Both standard SI units (KB/MB/GB = 1000) and IEC binary units (KiB/MiB/GiB = 1024) are labeled explicitly so there is no ambiguity.',
      },
      {
        question: 'Can I convert negative temperatures?',
        answer: 'Yes. Celsius, Fahrenheit, and Kelvin conversions handle negative values accurately down to absolute zero.',
      },
    ],
    explanatoryContent: {
      heading: 'Exact multi-unit conversions across 8 measurement systems',
      paragraphs: [
        'Instead of hunting through separate web pages for kilometers to miles, Celsius to Fahrenheit, or megabytes to gibibytes, a unified converter keeps all everyday physical and digital units one click apart.',
      ],
    },
    relatedSlugs: ['percentage-calculator', 'average-calculator', 'time-duration-calculator', 'date-difference-calculator'],
  },

  // ================= DEVELOPER TOOLS (25-30) =================
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    shortDescription: 'Pretty-print, minify, sort keys, and inspect JSON syntax errors with line numbers.',
    category: 'developer',
    processingMode: 'local',
    popular: true,
    keywords: ['json formatter', 'pretty print json', 'minify json', 'beautify json'],
    synonyms: ['beautify json', 'indent json', 'format json', 'json lint'],
    instructions: [
      'Paste raw or minified JSON into the code editor.',
      'Choose indentation (2 spaces, 4 spaces, or tabs) and optional alphabetical key sorting.',
      'Click "Format" or "Minify", then copy or download the clean .json file.',
    ],
    exampleUsage: {
      inputLabel: '{"user":{"id":42,"role":"editor"},"active":true}',
      outputLabel: 'Formatted 2-space indented JSON object with validated syntax',
      summary: 'Turns dense single-line API payloads into readable, properly indented JSON.',
    },
    faqs: [
      {
        question: 'Does Format modify values or number precision?',
        answer: 'Standard JSON.parse/JSON.stringify preserves strings, booleans, arrays, and standard IEEE-754 numbers cleanly while stripping redundant whitespace.',
      },
      {
        question: 'What if my JSON has a trailing comma?',
        answer: 'Strict JSON forbids trailing commas. The formatter pinpoints the exact syntax error location so you can fix it quickly.',
      },
    ],
    explanatoryContent: {
      heading: 'Readable JSON formatting without sending payloads online',
      paragraphs: [
        'API responses and configuration files frequently contain tokens, user identifiers, or internal payloads. Formatting JSON locally in your browser ensures sensitive payloads never cross a third-party network.',
      ],
    },
    relatedSlugs: ['json-validator', 'json-to-csv', 'base64-encoder-decoder', 'url-encoder-decoder'],
  },
  {
    slug: 'json-validator',
    name: 'JSON Validator',
    shortDescription: 'Validate JSON syntax strictly with exact line/column diagnostics and structure metrics.',
    category: 'developer',
    processingMode: 'local',
    keywords: ['json validator', 'validate json', 'check json syntax', 'json lint'],
    synonyms: ['lint json', 'verify json', 'debug json', 'syntax check'],
    instructions: [
      'Paste your JSON string or upload a .json file.',
      'Click "Validate JSON" (or enable live validation).',
      'Review pass/fail status, exact line and column error pointer, nesting depth, and node counts.',
    ],
    exampleUsage: {
      inputLabel: '{"items": [1, 2, ]}',
      outputLabel: 'Invalid JSON near line 1, column 18 — trailing comma inside array',
      summary: 'Pinpoints malformed brackets, unescaped quotes, and trailing commas before deployment.',
    },
    faqs: [
      {
        question: 'How does it find the line and column of an error?',
        answer: 'Tasklume parses error position offsets reported by the V8/JavaScript JSON engine and maps them back to exact 1-based line and column coordinates.',
      },
      {
        question: 'Does it inspect nested structure depth?',
        answer: 'Yes. Valid JSON payloads display root type, key count, array count, max nesting depth, and byte size.',
      },
    ],
    explanatoryContent: {
      heading: 'Catching subtle JSON syntax bugs before production',
      paragraphs: [
        'A single unquoted key, smart quote from a rich-text editor, or trailing comma can break configuration files and API integrations. Clear line-and-column diagnostics save minutes of manual bracket counting.',
      ],
    },
    relatedSlugs: ['json-formatter', 'json-to-csv', 'html-entity-encoder-decoder', 'base64-encoder-decoder'],
  },
  {
    slug: 'json-to-csv',
    name: 'JSON to CSV Converter',
    shortDescription: 'Flatten JSON arrays of objects into spreadsheet-ready CSV files with live table preview.',
    category: 'developer',
    processingMode: 'local',
    popular: true,
    keywords: ['json to csv', 'convert json to csv', 'export json excel', 'flatten json'],
    synonyms: ['json csv', 'spreadsheet export', 'api to excel', 'papaparse'],
    instructions: [
      'Paste a JSON array of objects (or an object wrapping an array).',
      'Select delimiter (Comma, Semicolon, or Tab) and whether to flatten nested objects.',
      'Inspect the live preview table, then copy CSV or download the .csv file.',
    ],
    exampleUsage: {
      inputLabel: '[{"name":"Ada","meta":{"plan":"Pro"}},{"name":"Linus","meta":{"plan":"Free"}}]',
      outputLabel: 'name,meta.plan\\nAda,Pro\\nLinus,Free',
      summary: 'Flattens nested API records into clean columns compatible with Excel and Google Sheets.',
    },
    faqs: [
      {
        question: 'How are nested objects handled?',
        answer: 'When flattening is enabled, nested properties like user.address.city become dot-notated column headers automatically.',
      },
      {
        question: 'Are commas and quotes inside values escaped properly?',
        answer: 'Yes. Output is serialized using Papa Parse following RFC 4180 CSV quoting rules.',
      },
    ],
    explanatoryContent: {
      heading: 'Turning nested API JSON into clean tabular spreadsheets',
      paragraphs: [
        'Modern REST APIs return nested JSON arrays, whereas analysts and stakeholders often need flat rows for Excel or data imports. Automatic key discovery across heterogeneous objects ensures no fields are dropped.',
      ],
    },
    relatedSlugs: ['json-formatter', 'json-validator', 'duplicate-line-remover', 'average-calculator'],
  },
  {
    slug: 'base64-encoder-decoder',
    name: 'Base64 Encoder/Decoder',
    shortDescription: 'Encode UTF-8 text to Base64 or decode Base64 strings safely in standard or URL-safe mode.',
    category: 'developer',
    processingMode: 'local',
    keywords: ['base64 encode', 'base64 decode', 'utf8 base64', 'url safe base64'],
    synonyms: ['b64', 'atob', 'btoa', 'decode token'],
    instructions: [
      'Select Encode or Decode mode.',
      'Paste your plain text or Base64 string into the editor.',
      'Toggle URL-safe mode (- and _ instead of + and /) if working with JWTs or query params.',
      'Copy or swap input/output with one click.',
    ],
    exampleUsage: {
      inputLabel: 'Tasklume ✓',
      outputLabel: 'VGFza2x1bWUg4pyT',
      summary: 'Safely encodes Unicode and emoji characters using TextEncoder UTF-8 byte streams.',
    },
    faqs: [
      {
        question: 'Why does native browser btoa() fail on Unicode characters?',
        answer: 'Native btoa() only accepts Latin-1 characters. Tasklume converts strings to UTF-8 bytes via TextEncoder first so all international scripts and emoji encode cleanly.',
      },
      {
        question: 'What is URL-safe Base64?',
        answer: 'URL-safe Base64 replaces + with -, / with _, and optionally strips = padding so tokens can sit inside URLs without percent-encoding.',
      },
    ],
    explanatoryContent: {
      heading: 'UTF-8 safe Base64 encoding for modern web development',
      paragraphs: [
        'Inspecting webhook payloads, basic auth headers, or encoded configuration snippets requires reliable UTF-8 support. Tasklume handles multi-byte characters cleanly and flags malformed padding or non-Base64 input immediately.',
      ],
    },
    relatedSlugs: ['url-encoder-decoder', 'image-to-base64', 'json-formatter', 'html-entity-encoder-decoder'],
  },
  {
    slug: 'url-encoder-decoder',
    name: 'URL Encoder/Decoder',
    shortDescription: 'Percent-encode URLs or components and inspect parsed query string parameters.',
    category: 'developer',
    processingMode: 'local',
    keywords: ['url encode', 'url decode', 'percent encoding', 'query string parser'],
    synonyms: ['encodeURIComponent', 'decodeURI', 'parse url', 'unescape url'],
    instructions: [
      'Choose Encode or Decode mode and select Component (encodeURIComponent) or Full URL (encodeURI).',
      'Paste a URL, query string, or parameter value.',
      'Copy the transformed output and inspect the automatically parsed query parameter table below.',
    ],
    exampleUsage: {
      inputLabel: 'https://example.com/search?q=pdf merge & compress&lang=en',
      outputLabel: 'Encoded component + parsed table: q → "pdf merge & compress", lang → "en"',
      summary: 'Safely escapes reserved URL characters and breaks down complex tracking links.',
    },
    faqs: [
      {
        question: 'When should I use Component vs Full URL mode?',
        answer: 'Use Component mode when encoding a single query parameter value (it encodes &, =, /, and ?). Use Full URL mode when preserving URL structure while encoding spaces or Unicode paths.',
      },
      {
        question: 'Does it decode + signs as spaces in query parameters?',
        answer: 'Yes. The query parser handles standard application/x-www-form-urlencoded + spaces cleanly.',
      },
    ],
    explanatoryContent: {
      heading: 'Debugging query strings and percent-encoded URLs',
      paragraphs: [
        'Long OAuth callbacks, redirect URLs, and analytics parameters are notoriously hard to read once percent-encoded. Seeing the decoded output alongside a structured key/value parameter table makes debugging effortless.',
      ],
    },
    relatedSlugs: ['base64-encoder-decoder', 'html-entity-encoder-decoder', 'json-formatter', 'json-validator'],
  },
  {
    slug: 'html-entity-encoder-decoder',
    name: 'HTML Entity Encoder/Decoder',
    shortDescription: 'Convert reserved HTML characters into safe entities or decode entities back to plain text.',
    category: 'developer',
    processingMode: 'local',
    keywords: ['html entities', 'escape html', 'unescape html', 'html encode decode'],
    synonyms: ['xss escape', 'ampersand', 'lt gt', 'special characters'],
    instructions: [
      'Choose Encode (escape characters to entities) or Decode (convert entities back to readable text).',
      'Optionally encode all non-ASCII characters as numeric entities (&#...;).',
      'Copy the safe text result directly from the output editor.',
    ],
    exampleUsage: {
      inputLabel: '<button data-label="Save & Exit">',
      outputLabel: '&lt;button data-label=&quot;Save &amp; Exit&quot;&gt;',
      summary: 'Escapes markup tags safely for documentation snippets, emails, or XML templates.',
    },
    faqs: [
      {
        question: 'Does decoding execute any HTML or scripts?',
        answer: 'No. Tasklume decodes named and numeric entities using a strict lookup map without ever inserting strings into innerHTML.',
      },
      {
        question: 'Which characters are always escaped in Encode mode?',
        answer: 'Ampersand (&), less-than (<), greater-than (>), double quote ("), and single quote (\') are escaped by default.',
      },
    ],
    explanatoryContent: {
      heading: 'Safe HTML escaping without DOM injection',
      paragraphs: [
        'Displaying code examples inside documentation or escaping user-provided strings in XML/HTML templates requires exact entity conversion. Pure map-based encoding and decoding guarantees predictable, safe output.',
      ],
    },
    relatedSlugs: ['url-encoder-decoder', 'base64-encoder-decoder', 'text-cleaner', 'json-formatter'],
  },

  // ================= OPTIONAL AI TOOLS (31-35) =================
  {
    slug: 'ai-summarizer',
    name: 'AI Text Summarizer',
    shortDescription: 'Condense long articles, notes, or meeting transcripts into clear bullet points or briefs.',
    category: 'ai',
    processingMode: 'server-ai',
    recent: true,
    keywords: ['ai summarize', 'tldr generator', 'condense text', 'summary'],
    synonyms: ['tldr', 'executive summary', 'key takeaways', 'shorten article'],
    instructions: [
      'Paste the article, report, or notes you want summarized (up to 25,000 characters).',
      'Choose your preferred summary format (Bullet Points, Executive Brief, or One-Paragraph TL;DR).',
      'Click "Summarize Text" to process via the configured server AI provider.',
    ],
    exampleUsage: {
      inputLabel: '1,200-word project retrospective notes',
      outputLabel: '5 concise action-oriented bullet takeaways',
      summary: 'Distills dense meeting notes into scannable points for stakeholders.',
    },
    faqs: [
      {
        question: 'What happens if no AI API key is configured?',
        answer: 'The tool displays a clear availability notice. All 30 core PDF, image, text, calculator, and developer tools remain 100% functional.',
      },
      {
        question: 'Are my inputs sent to the server for AI tools?',
        answer: 'Yes. Unlike local browser tools, AI tools send your submitted text over HTTPS to the server-side AI endpoint and do not store your text afterwards.',
      },
    ],
    explanatoryContent: {
      heading: 'Optional AI summarization with server-side key safety',
      paragraphs: [
        'When an AI provider (Groq Cloud or Google Gemini) is configured on the server, Tasklume routes requests securely without exposing keys to the browser and enforces timeouts and payload limits.',
      ],
    },
    relatedSlugs: ['ai-paragraph-simplifier', 'ai-writing-improver', 'word-counter', 'text-cleaner'],
  },
  {
    slug: 'ai-writing-improver',
    name: 'AI Writing Improver',
    shortDescription: 'Polish grammar, clarity, and sentence flow while preserving your intended meaning.',
    category: 'ai',
    processingMode: 'server-ai',
    keywords: ['improve writing', 'grammar polish', 'proofread', 'clarity'],
    synonyms: ['proofread', 'edit draft', 'fix grammar', 'polish prose'],
    instructions: [
      'Paste your rough draft.',
      'Select a target tone (Clear & Natural, Concise, Formal, or Warm).',
      'Click "Improve Writing" and compare or copy the polished revision.',
    ],
    exampleUsage: {
      inputLabel: 'Rough draft with run-on sentences and passive phrasing',
      outputLabel: 'Clean, active-voice prose ready to publish',
      summary: 'Refines clarity and flow without rewriting your core voice.',
    },
    faqs: [
      {
        question: 'Will it invent new facts?',
        answer: 'System instructions constrain edits strictly to grammar, clarity, and phrasing of your original draft.',
      },
      {
        question: 'Can I still check word counts locally without AI?',
        answer: 'Yes. Word Counter, Character Counter, and Text Cleaner run 100% locally with zero API dependency.',
      },
    ],
    explanatoryContent: {
      heading: 'Polishing rough drafts with tone control',
      paragraphs: [
        'Good editing trims filler words, fixes punctuation, and clarifies ambiguous pronouns. Choosing a tone preset helps match your draft to documentation, reports, or everyday messages.',
      ],
    },
    relatedSlugs: ['ai-email-rewriter', 'ai-paragraph-simplifier', 'word-counter', 'case-converter'],
  },
  {
    slug: 'ai-email-rewriter',
    name: 'AI Email Rewriter',
    shortDescription: 'Turn quick bullet points or rough email drafts into clear, well-structured messages.',
    category: 'ai',
    processingMode: 'server-ai',
    keywords: ['email rewriter', 'rewrite email', 'professional email', 'draft email'],
    synonyms: ['polish email', 'reply helper', 'polite email', 'follow up'],
    instructions: [
      'Enter your rough email draft or key points.',
      'Choose a tone (Professional, Friendly, Direct, or Diplomatic).',
      'Click "Rewrite Email" and copy the structured subject line and body.',
    ],
    exampleUsage: {
      inputLabel: 'hey need the Q3 numbers by thursday morning thanks',
      outputLabel: 'Subject: Request for Q3 Figures by Thursday Morning + polite body',
      summary: 'Turns quick notes into courteous, ready-to-send correspondence.',
    },
    faqs: [
      {
        question: 'Does it include a subject line suggestion?',
        answer: 'Yes. Every rewritten email starts with a concise subject line tailored to the message.',
      },
      {
        question: 'Is my email stored?',
        answer: 'No. Tasklume does not persist AI prompt inputs or outputs in any database.',
      },
    ],
    explanatoryContent: {
      heading: 'Clear email communication across tones',
      paragraphs: [
        'Adjusting tone between a quick internal check-in and a formal client follow-up takes effort. Automated rewriting suggests clean structure while keeping your facts and deadlines intact.',
      ],
    },
    relatedSlugs: ['ai-writing-improver', 'ai-paragraph-simplifier', 'character-counter', 'text-cleaner'],
  },
  {
    slug: 'ai-paragraph-simplifier',
    name: 'AI Paragraph Simplifier',
    shortDescription: 'Translate dense, jargon-heavy paragraphs into plain, accessible everyday language.',
    category: 'ai',
    processingMode: 'server-ai',
    keywords: ['simplify text', 'plain language', 'explain simply', 'readability'],
    synonyms: ['plain english', 'jargon remover', 'easy to read', 'simplify'],
    instructions: [
      'Paste a complex legal, technical, or academic paragraph.',
      'Select reading level (Plain Everyday English, Concise Summary, or Beginner-Friendly).',
      'Click "Simplify Paragraph" and copy the accessible version.',
    ],
    exampleUsage: {
      inputLabel: 'Dense policy clause with nested sub-clauses',
      outputLabel: 'Short, direct sentences anyone can understand on first read',
      summary: 'Makes policy notices, technical updates, and documentation accessible to wider audiences.',
    },
    faqs: [
      {
        question: 'Does simplification omit important conditions?',
        answer: 'The prompt preserves essential conditions while breaking long nested clauses into shorter sentences.',
      },
      {
        question: 'Can I measure reading time locally afterwards?',
        answer: 'Yes. Copy the simplified text into Word Counter to check exact length and reading speed.',
      },
    ],
    explanatoryContent: {
      heading: 'Writing for clarity and accessibility',
      paragraphs: [
        'Plain language saves readers time and reduces misunderstandings in customer support, onboarding docs, and public notices.',
      ],
    },
    relatedSlugs: ['ai-summarizer', 'ai-writing-improver', 'word-counter', 'character-counter'],
  },
  {
    slug: 'ai-task-discoverer',
    name: 'AI Task Discovery',
    shortDescription: 'Describe your digital goal in plain language to get matched with the right Tasklume tools.',
    category: 'ai',
    processingMode: 'server-ai',
    recent: true,
    keywords: ['find tool', 'task discovery', 'recommend tool', 'workflow finder'],
    synonyms: ['what tool', 'help me choose', 'smart router', 'suggest tool'],
    instructions: [
      'Describe what you need to do (e.g. "I have a 10MB scan and only need pages 2 to 5 as PNGs").',
      'Click "Find Best Tools" to query AI routing with automatic local search fallback.',
      'Open any recommended tool directly from the results.',
    ],
    exampleUsage: {
      inputLabel: 'I need to turn an API response into an Excel sheet without duplicates',
      outputLabel: 'Recommends: JSON to CSV Converter → Duplicate Line Remover',
      summary: 'Maps multi-step digital goals to exact tools inside Tasklume.',
    },
    faqs: [
      {
        question: 'What if AI providers are offline?',
        answer: 'AI Task Discovery automatically falls back to Tasklume’s local synonym search engine so you always receive relevant tool matches.',
      },
      {
        question: 'Can I also search quickly from anywhere on the site?',
        answer: 'Yes. Press Command/Ctrl + K or use the homepage search bar for instant zero-latency local search.',
      },
    ],
    explanatoryContent: {
      heading: 'Intent-based tool discovery',
      paragraphs: [
        'Users often know their outcome ("shrink a photo for my resume") rather than a tool’s technical name. Task Discovery bridges natural intent to the exact utility you need.',
      ],
    },
    relatedSlugs: ['pdf-page-extractor', 'json-to-csv', 'image-compressor', 'ai-summarizer'],
  },
];

export const CORE_TOOL_COUNT = TOOLS.filter((t) => t.processingMode === 'local').length;

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(categorySlug: string): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.category === categorySlug);
}

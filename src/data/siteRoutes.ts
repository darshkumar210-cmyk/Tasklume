export const ALL_TOOL_SLUGS = [
  'pdf-merger',
  'pdf-splitter',
  'pdf-compressor',
  'pdf-page-extractor',
  'pdf-page-organizer',
  'pdf-to-images',
  'image-compressor',
  'image-resizer',
  'image-format-converter',
  'image-cropper',
  'image-color-picker',
  'image-to-base64',
  'word-counter',
  'character-counter',
  'case-converter',
  'duplicate-line-remover',
  'text-cleaner',
  'lorem-ipsum-generator',
  'percentage-calculator',
  'date-difference-calculator',
  'age-calculator',
  'time-duration-calculator',
  'average-calculator',
  'unit-converter',
  'json-formatter',
  'json-validator',
  'json-to-csv',
  'base64-encoder-decoder',
  'url-encoder-decoder',
  'html-entity-encoder-decoder',
  'ai-summarizer',
  'ai-writing-improver',
  'ai-email-rewriter',
  'ai-paragraph-simplifier',
  'ai-task-discoverer',
] as const;

export const ALL_CATEGORY_SLUGS = [
  'pdf',
  'image',
  'text',
  'calculators',
  'developer',
  'ai',
] as const;

export const ALL_GUIDE_SLUGS = [
  'compress-and-merge-pdfs-safely-in-browser',
  'image-formats-jpg-png-webp-guide',
  'clean-text-and-remove-duplicates-fast',
  'json-to-csv-for-spreadsheets',
  'local-vs-server-processing-privacy',
  'everyday-date-time-percentage-calculations',
] as const;

export const PUBLIC_STATIC_ROUTES: ReadonlyArray<{
  route: string;
  changefreq: 'weekly' | 'monthly' | 'yearly';
  priority: string;
}> = [
  { route: '/', changefreq: 'weekly', priority: '1.0' },
  { route: '/tools', changefreq: 'weekly', priority: '0.9' },
  { route: '/guide', changefreq: 'weekly', priority: '0.8' },
  { route: '/about', changefreq: 'monthly', priority: '0.6' },
  { route: '/contact', changefreq: 'monthly', priority: '0.5' },
  { route: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
  { route: '/terms', changefreq: 'yearly', priority: '0.3' },
  { route: '/disclaimer', changefreq: 'yearly', priority: '0.3' },
  { route: '/cookies', changefreq: 'yearly', priority: '0.3' },
];

export const DEFAULT_SITE_URL = 'https://tasklume.pages.dev';

export function resolveSiteBaseUrl(configuredUrl?: string, fallbackOrigin?: string): string {
  const candidates = [DEFAULT_SITE_URL, configuredUrl, fallbackOrigin];
  for (const candidate of candidates) {
    const raw = candidate?.trim();
    if (!raw || raw === 'MY_APP_URL') continue;
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') continue;
      if (
        parsed.hostname.endsWith('.run.app') &&
        (parsed.hostname.startsWith('ais-dev-') || parsed.hostname.startsWith('ais-pre-'))
      ) {
        continue;
      }
      return parsed.origin;
    } catch {
      // Ignore invalid URL candidates
    }
  }
  return DEFAULT_SITE_URL;
}

export function buildRobotsTxt(baseUrl: string): string {
  const cleanBase = (baseUrl || DEFAULT_SITE_URL).replace(/\/$/, '');
  const lines = [
    '# Robots.txt for Tasklume',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin',
    '',
    `Sitemap: ${cleanBase}/sitemap.xml`,
  ];

  return `${lines.join('\n')}\n`;
}

export function buildSitemapXml(baseUrl: string, lastmod = new Date().toISOString().slice(0, 10)): string {
  const cleanBase = (baseUrl || DEFAULT_SITE_URL).replace(/\/$/, '');
  const entries = [
    ...PUBLIC_STATIC_ROUTES,
    ...ALL_CATEGORY_SLUGS.map((slug) => ({
      route: `/tools/${slug}`,
      changefreq: 'weekly' as const,
      priority: '0.85',
    })),
    ...ALL_TOOL_SLUGS.map((slug) => ({
      route: `/tool/${slug}`,
      changefreq: 'monthly' as const,
      priority: slug.startsWith('ai-') ? '0.75' : '0.8',
    })),
    ...ALL_GUIDE_SLUGS.map((slug) => ({
      route: `/guide/${slug}`,
      changefreq: 'monthly' as const,
      priority: '0.75',
    })),
  ];

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(
      (entry) =>
        `  <url>\n    <loc>${cleanBase}${entry.route === '/' ? '/' : entry.route.replace(/\/+$/, '') + '/'}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`,
    ),
    '</urlset>',
  ].join('\n');
}

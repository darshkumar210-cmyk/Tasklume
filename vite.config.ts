import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { type Plugin, defineConfig, loadEnv } from 'vite';
import { DEFAULT_SITE_URL, resolveSiteBaseUrl } from './src/data/siteRoutes.ts';
import { TOOLS } from './src/data/tools.ts';
import { CATEGORIES } from './src/data/categories.ts';
import { GUIDES } from './src/data/guides.ts';
import { type WorkerEnv, handleWorkerApiOrSeo } from './src/workerCore.ts';

function nodeRequestToWebRequest(req: IncomingMessage): Promise<Request> {
  const host = req.headers.host || 'localhost:3000';
  const proto =
    typeof req.headers['x-forwarded-proto'] === 'string'
      ? req.headers['x-forwarded-proto'].split(',')[0].trim()
      : 'http';
  const url = `${proto}://${host}${req.url || '/'}`;

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) {
      for (const v of value) headers.append(key, v);
    } else if (typeof value === 'string') {
      headers.set(key, value);
    }
  }

  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD') {
    return Promise.resolve(new Request(url, { method, headers }));
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > 262_144) {
        req.destroy();
        reject(new Error('Payload too large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const body = Buffer.concat(chunks);
      resolve(new Request(url, { method, headers, body }));
    });
    req.on('error', reject);
  });
}

async function pipeWebResponseToNode(res: ServerResponse, webResponse: Response): Promise<void> {
  res.statusCode = webResponse.status;
  webResponse.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });
  if (!webResponse.body) {
    res.end();
    return;
  }
  const arrayBuffer = await webResponse.arrayBuffer();
  res.end(Buffer.from(arrayBuffer));
}

function createWorkerBridgeMiddleware(envMap: Record<string, string>) {
  const workerEnv: WorkerEnv = {
    APP_URL: envMap.APP_URL || process.env.APP_URL,
    GROQ_API_KEY: envMap.GROQ_API_KEY || process.env.GROQ_API_KEY,
    GROQ_MODEL: envMap.GROQ_MODEL || process.env.GROQ_MODEL,
    GEMINI_API_KEY: envMap.GEMINI_API_KEY || process.env.GEMINI_API_KEY,
    GEMINI_MODEL: envMap.GEMINI_MODEL || process.env.GEMINI_MODEL,
    CONTACT_RECIPIENT_EMAIL: envMap.CONTACT_RECIPIENT_EMAIL || process.env.CONTACT_RECIPIENT_EMAIL,
    RESEND_API_KEY: envMap.RESEND_API_KEY || process.env.RESEND_API_KEY,
    RESEND_FROM_EMAIL: envMap.RESEND_FROM_EMAIL || process.env.RESEND_FROM_EMAIL,
    TASKLUME_ADMIN_TOKEN: envMap.TASKLUME_ADMIN_TOKEN || process.env.TASKLUME_ADMIN_TOKEN,
    GOOGLE_SITE_VERIFICATION: envMap.GOOGLE_SITE_VERIFICATION || process.env.GOOGLE_SITE_VERIFICATION,
    ALLOWED_ORIGINS: envMap.ALLOWED_ORIGINS || process.env.ALLOWED_ORIGINS,
  };

  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const pathname = (req.url || '/').split('?')[0];
    if (
      !pathname.startsWith('/api/') &&
      pathname !== '/robots.txt' &&
      pathname !== '/sitemap.xml'
    ) {
      next();
      return;
    }

    try {
      const webReq = await nodeRequestToWebRequest(req);
      const webRes = await handleWorkerApiOrSeo(webReq, workerEnv);
      if (!webRes) {
        next();
        return;
      }
      await pipeWebResponseToNode(res, webRes);
    } catch (err) {
      res.statusCode = 413;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'Invalid request payload.',
        }),
      );
    }
  };
}

function tasklumeWorkerDevPlugin(envMap: Record<string, string>): Plugin {
  const middleware = createWorkerBridgeMiddleware(envMap);
  return {
    name: 'tasklume-worker-dev-bridge',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

function tasklumeHtmlSeoPlugin(envMap: Record<string, string>): Plugin {
  const configuredSiteUrl = resolveSiteBaseUrl(
    envMap.VITE_SITE_URL || process.env.VITE_SITE_URL || envMap.APP_URL || process.env.APP_URL,
  );
  const verificationToken = (
    envMap.VITE_GOOGLE_SITE_VERIFICATION ||
    process.env.VITE_GOOGLE_SITE_VERIFICATION ||
    envMap.GOOGLE_SITE_VERIFICATION ||
    process.env.GOOGLE_SITE_VERIFICATION ||
    ''
  ).trim();

  return {
    name: 'tasklume-html-seo',
    transformIndexHtml(html) {
      let result = html.replace(/__TASKLUME_SITE_URL__/g, configuredSiteUrl || DEFAULT_SITE_URL);
      if (configuredSiteUrl && configuredSiteUrl !== DEFAULT_SITE_URL) {
        result = result.split(DEFAULT_SITE_URL).join(configuredSiteUrl);
      }

      if (verificationToken) {
        const safeToken = verificationToken.replace(/"/g, '');
        result = result.replace(
          '</head>',
          `    <meta name="google-site-verification" content="${safeToken}" />\n  </head>`,
        );
      }

      return result;
    },
  };
}


function htmlEscape(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] || ch);
}

function routePrerender(siteUrl: string): Plugin {
  return {
    name: 'tasklume-route-prerender',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(import.meta.dirname, 'dist');
      const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
      const origin = siteUrl.replace(/\/$/, '');
      const routes: { path: string; title: string; description: string; heading: string; body: string }[] = [];
      const add = (path: string, title: string, description: string, heading: string, body: string) =>
        routes.push({ path, title, description, heading, body });
      add('/', 'Tasklume – Free Online Productivity Tools', 'Free browser-based PDF, image, text, calculator and developer tools. No installation or account required.', 'Free Online Tools for Everyday Tasks', 'Merge and split PDFs, compress images, clean text, calculate dates and format developer data. Core tools run locally in your browser without an account.');
      add('/tools', 'All Free Online Tools – Tasklume', 'Browse free PDF, image, text, calculator, developer and optional AI tools.', 'All Free Online Tools', 'Explore the complete directory of browser-based file, text, calculation and developer utilities.');
      add('/guide', 'Productivity & File Guides – Tasklume', 'Practical guides for PDF workflows, image optimization, text cleanup, JSON conversion, privacy and calculations.', 'Tasklume Guides', 'Read practical guides covering browser-based file workflows, image optimization, text cleanup, data conversion and everyday calculations.');
      const statics = [
        ['/about','About Tasklume – Free Browser-Based Utilities','Learn about Tasklume’s free utility tools, local processing approach, optional AI helpers and practical design principles.','About Tasklume','Tasklume provides browser-based utilities for everyday file, text, calculation and developer tasks. Its core tools are designed to work directly in a modern browser, so common tasks do not require software installation or account creation. PDF utilities help organize documents, image tools handle everyday picture adjustments, text tools clean and count content, calculators solve routine problems, and developer utilities support common data formats. Optional AI features are separate from the core tools. The goal is to keep the experience straightforward, useful and privacy-conscious.'],
        ['/contact','Contact Tasklume – Support & Feedback','Contact Tasklume with bug reports, tool suggestions, accessibility feedback or privacy questions. Include the page URL and steps to reproduce the issue.','Contact Tasklume','Send feedback, report a problem or suggest a new utility through the Tasklume contact page. Include the tool name, the type of device and browser, and a short description of what happened. Do not send private documents or sensitive information in a support message. Suggestions about usability, missing features and confusing instructions are welcome.'],
        ['/privacy-policy','Privacy Policy – Tasklume Online Tools','Read how Tasklume handles browser-local files, optional AI requests, contact submissions, preferences and privacy-conscious site operation.','Privacy Policy','Review how Tasklume processes files locally and handles optional AI requests. Core PDF, image, text, calculator and developer tools run in the browser. Optional AI helpers send submitted text to the configured provider to produce the requested result. Avoid submitting confidential information to AI tools. Contact-form messages are used to respond to the request. Browser preferences may be stored locally on the device.'],
        ['/terms','Terms of Use for Tasklume – Free Online Tools','Review the terms, acceptable use rules, limitations and responsibilities that apply when using Tasklume free online tools.','Terms of Use','These terms explain acceptable use and important limitations when using Tasklume tools. Use the utilities only with files and information you are allowed to process. You are responsible for checking the output before sharing or relying on it. Browser and device capabilities can affect processing speed and file-size limits. Tasklume tools are provided as a convenience and may change as the service is improved. Do not misuse the service, attempt to disrupt it or rely on an output without checking it when accuracy matters.'],
        ['/disclaimer','Tasklume Disclaimer – Tool Accuracy & Use','Important information about the accuracy, availability, privacy and appropriate use of Tasklume browser-based tools.','Disclaimer','Tasklume tools are provided for convenience. Check important outputs independently before relying on them. Results can vary with file structure, browser support, device memory and the data supplied. Some PDF operations preserve original page content while other optimization options may change image quality or text selection. Calculators and data converters should be checked before using results for important decisions. Optional AI output can be incomplete or inaccurate and should be reviewed by the user.'],
        ['/cookies','Cookie Policy – Tasklume Website','Learn how Tasklume uses browser storage, local preferences and related technologies to support a consistent website experience.','Cookie Policy','This page explains browser storage used to remember preferences and improve the experience. Tasklume may store a theme preference or saved-tool choices in local browser storage so they remain available on the same device. These settings are not required to process files with the core utilities. Clearing browser data can reset saved preferences. Your browser provides controls for reviewing and clearing locally stored site data.']
      ] as const;
      for (const item of statics) add(...item);
      for (const cat of CATEGORIES) add('/tools/' + cat.slug, cat.name + ' – Free Online Tools – Tasklume', cat.description, cat.name, cat.description + ' Choose a tool below. Core utilities process data locally in your browser.');
      for (const tool of TOOLS) {
        const desc = tool.shortDescription + (tool.processingMode === 'local' ? ' Runs locally in your browser with no signup.' : ' Optional AI helper; core utilities work without AI.');
        add('/tool/' + tool.slug, tool.name + ' – Free Online Tool – Tasklume', desc.slice(0, 157), tool.name, [tool.shortDescription, ...(tool.explanatoryContent?.paragraphs || [])].join(' '));
      }
      for (const guide of GUIDES) {
        const titleBase = guide.title.length > 52
          ? guide.title.slice(0, 52).replace(/\s+\S*$/, '').trimEnd()
          : guide.title;
        add('/guide/' + guide.slug, titleBase + ' – Tasklume', guide.summary.slice(0, 157), guide.title, guide.summary + ' ' + guide.sections.flatMap(s => s.paragraphs).join(' '));
      }
      for (const route of routes) {
        const canonical = origin + (route.path === '/' ? '/' : route.path.replace(/\/+$/, '') + '/');
        const title = htmlEscape(route.title), description = htmlEscape(route.description);
        let html = template;
        html = html.replace(/<title>[\s\S]*?<\/title>/i, '<title>' + title + '</title>');
        html = html.replace(/<meta\s+name="description"[^>]*>/i, '<meta name="description" content="' + description + '" />');
        html = html.replace(/<link\s+rel="canonical"[^>]*>/i, '<link rel="canonical" href="' + canonical + '" />');
        html = html.replace(/<meta\s+property="og:url"[^>]*>/i, '<meta property="og:url" content="' + canonical + '" />');
        html = html.replace(/<meta\s+property="og:title"[^>]*>/i, '<meta property="og:title" content="' + title + '" />');
        html = html.replace(/<meta\s+property="og:description"[^>]*>/i, '<meta property="og:description" content="' + description + '" />');
        html = html.replace(/<meta\s+name="twitter:url"[^>]*>/i, '<meta name="twitter:url" content="' + canonical + '" />');
        html = html.replace(/<meta\s+name="twitter:title"[^>]*>/i, '<meta name="twitter:title" content="' + title + '" />');
        html = html.replace(/<meta\s+name="twitter:description"[^>]*>/i, '<meta name="twitter:description" content="' + description + '" />');
        let extraHtml = '';
        if (route.path === '/') {
          extraHtml = '<section><h2>Browse tools by category</h2><ul>' + CATEGORIES.map(cat => '<li><a href="/tools/' + cat.slug + '">' + htmlEscape(cat.name) + '</a> — ' + htmlEscape(cat.description) + '</li>').join('') + '</ul><h2>Popular free tools</h2><ul>' + TOOLS.filter(tool => tool.popular).map(tool => '<li><a href="/tool/' + tool.slug + '">' + htmlEscape(tool.name) + '</a> — ' + htmlEscape(tool.shortDescription) + '</li>').join('') + '</ul></section>';
        } else if (route.path === '/tools') {
          extraHtml = '<section><h2>Explore the tool directory</h2><ul>' + TOOLS.map(tool => '<li><a href="/tool/' + tool.slug + '">' + htmlEscape(tool.name) + '</a> — ' + htmlEscape(tool.shortDescription) + '</li>').join('') + '</ul></section>';
        } else if (route.path.startsWith('/tools/')) {
          const category = CATEGORIES.find(cat => route.path === '/tools/' + cat.slug);
          const items = TOOLS.filter(tool => tool.category === route.path.slice('/tools/'.length));
          extraHtml = '<section><h2>' + htmlEscape(category?.name || 'Tools') + ' available</h2><p>' + htmlEscape(category?.processingNote || '') + '</p><ul>' + items.map(tool => '<li><a href="/tool/' + tool.slug + '">' + htmlEscape(tool.name) + '</a> — ' + htmlEscape(tool.shortDescription) + ' ' + htmlEscape(tool.exampleUsage.summary) + '</li>').join('') + '</ul><h2>Choosing the right utility</h2><p>Compare each tool’s purpose and supported workflow before selecting it. Open a tool page for usage steps, examples, answers to common questions and related utilities. Tasklume core tools are designed to run in a modern browser without an account. Processing speed and supported file sizes can depend on your device and browser.</p></section>';
        } else if (route.path.startsWith('/tool/')) {
          const tool = TOOLS.find(item => route.path === '/tool/' + item.slug);
          if (tool) {
            extraHtml = '<section><h2>How to use ' + htmlEscape(tool.name) + '</h2><ol>' + tool.instructions.map(step => '<li>' + htmlEscape(step) + '</li>').join('') + '</ol><h2>Example workflow</h2><p>' + htmlEscape(tool.exampleUsage.summary) + '</p><p>Example input: ' + htmlEscape(tool.exampleUsage.inputLabel) + '. Example output: ' + htmlEscape(tool.exampleUsage.outputLabel) + '.</p><h2>How this tool works</h2><p>' + htmlEscape(tool.explanatoryContent?.heading || tool.shortDescription) + '. ' + htmlEscape((tool.explanatoryContent?.paragraphs || []).join(' ')) + '</p><h2>Frequently asked questions</h2>' + tool.faqs.map(faq => '<h3>' + htmlEscape(faq.question) + '</h3><p>' + htmlEscape(faq.answer) + '</p>').join('') + '<h2>Search terms and related tasks</h2><p>' + htmlEscape([...tool.keywords, ...tool.synonyms].join(', ')) + '</p><h2>Related tools</h2><ul>' + tool.relatedSlugs.map(slug => { const related = TOOLS.find(item => item.slug === slug); return related ? '<li><a href="/tool/' + slug + '">' + htmlEscape(related.name) + '</a> — ' + htmlEscape(related.shortDescription) + '</li>' : ''; }).join('') + '</ul></section>';
          }
        } else if (route.path === '/guide') {
          extraHtml = '<section><h2>Step-by-step guides</h2><ul>' + GUIDES.map(guide => '<li><a href="/guide/' + guide.slug + '">' + htmlEscape(guide.title) + '</a> — ' + htmlEscape(guide.summary) + '</li>').join('') + '</ul></section>';
        } else if (route.path.startsWith('/guide/')) {
          const guide = GUIDES.find(item => route.path === '/guide/' + item.slug);
          if (guide) extraHtml = '<section>' + guide.sections.map(section => '<h2>' + htmlEscape(section.heading) + '</h2>' + section.paragraphs.map(paragraph => '<p>' + htmlEscape(paragraph) + '</p>').join('') + (section.bullets?.length ? '<ul>' + section.bullets.map(bullet => '<li>' + htmlEscape(bullet) + '</li>').join('') + '</ul>' : '')).join('') + '</section>';
        } else {
          extraHtml = '<section><h2>Explore Tasklume utilities</h2><p>Tasklume includes practical PDF, image, text, calculator and developer utilities. PDF tools help combine, split, optimize and organize documents. Image tools help resize, compress, crop and convert pictures. Text tools clean lists and count words. Calculators handle common date, time, percentage and unit tasks. Developer tools format and validate data. Most utilities process your input directly in the browser.</p><p><a href="/tools">Browse all tools</a> or read our <a href="/guide">helpful guides</a>.</p></section>';
        }
        const snapshot = '<main><h1>' + htmlEscape(route.heading) + '</h1><p>' + htmlEscape(route.body) + '</p>' + extraHtml + '<p><a href="/tools">Browse all free tools</a></p></main>';
        html = html.replace('<div id="root"></div>', '<div id="root">' + snapshot + '</div>');
        const dir = route.path === '/' ? dist : path.join(dist, route.path.slice(1));
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), html);
      }
    }
  };
}

export default defineConfig(({ mode }) => {
  const envMap = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      tasklumeWorkerDevPlugin(envMap),
      tasklumeHtmlSeoPlugin(envMap),
      routePrerender(resolveSiteBaseUrl(envMap.VITE_SITE_URL || process.env.VITE_SITE_URL || envMap.APP_URL || process.env.APP_URL)),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." still resolve in production builds.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/pdfjs-dist')) {
              return 'pdfjs-engine';
            }
            if (id.includes('node_modules/pdf-lib')) {
              return 'pdf-lib-engine';
            }
            if (id.includes('node_modules/jszip')) {
              return 'zip-engine';
            }
            if (id.includes('node_modules/browser-image-compression')) {
              return 'image-tools';
            }
            if (id.includes('node_modules/papaparse') || id.includes('node_modules/date-fns')) {
              return 'data-tools';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'icons';
            }
            return undefined;
          },
        },
      },
    },
    preview: {
      host: '0.0.0.0',
      port: 3000,
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

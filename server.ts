import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_CATEGORY_SLUGS,
  ALL_GUIDE_SLUGS,
  ALL_TOOL_SLUGS,
  getAiStatusPayload,
  getHealthPayload,
  handleAiChat,
  handleAiDiscover,
  handleAiProcess,
  handleFeedbackSubmission,
  handleUsageEvent,
  memoryFeedback,
  memoryUsageCounts,
} from './lib/serverCore.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '128kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json(getHealthPayload());
  });

  app.get('/api/ai/status', (_req, res) => {
    res.json(getAiStatusPayload());
  });

  app.post('/api/ai/process', async (req, res) => {
    const result = await handleAiProcess(req.body, getClientIp(req));
    res.status(result.status).json(result.body);
  });

  app.post('/api/ai/discover', async (req, res) => {
    const result = await handleAiDiscover(req.body, getClientIp(req));
    res.status(result.status).json(result.body);
  });

  app.post('/api/ai/chat', async (req, res) => {
    const result = await handleAiChat(req.body, getClientIp(req));
    res.status(result.status).json(result.body);
  });

  app.post('/api/feedback', async (req, res) => {
    const result = await handleFeedbackSubmission(req.body, getClientIp(req));
    res.status(result.status).json(result.body);
  });

  app.post('/api/events', (req, res) => {
    const result = handleUsageEvent(req.body, getClientIp(req));
    res.status(result.status).json(result.body);
  });

  app.get('/api/admin/stats', (req, res) => {
    const expectedToken = process.env.TASKLUME_ADMIN_TOKEN?.trim();
    if (!expectedToken) {
      res
        .status(503)
        .json({ error: 'Admin stats endpoint is disabled until TASKLUME_ADMIN_TOKEN is configured.' });
      return;
    }
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const a = Buffer.from(token);
    const b = Buffer.from(expectedToken);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    res.json({
      feedbackCount: memoryFeedback.length,
      recentFeedback: memoryFeedback.slice(0, 20),
      toolUsage: Object.fromEntries(memoryUsageCounts),
    });
  });

  const getSiteBaseUrl = () => {
    const raw = process.env.APP_URL?.trim();
    if (raw && raw !== 'MY_APP_URL') {
      return raw.replace(/\/$/, '');
    }
    return 'https://tasklume.vercel.app';
  };

  app.get('/robots.txt', (_req, res) => {
    const baseUrl = getSiteBaseUrl();
    res
      .type('text/plain')
      .send(
        `# Robots.txt for Tasklume (${baseUrl})\n\nUser-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`,
      );
  });

  app.get('/sitemap.xml', (_req, res) => {
    const baseUrl = getSiteBaseUrl();
    const entries: Array<{ route: string; changefreq: string; priority: string }> = [
      { route: '/', changefreq: 'weekly', priority: '1.0' },
      { route: '/tools', changefreq: 'weekly', priority: '0.9' },
      { route: '/guide', changefreq: 'weekly', priority: '0.8' },
      { route: '/about', changefreq: 'monthly', priority: '0.6' },
      { route: '/contact', changefreq: 'monthly', priority: '0.5' },
      { route: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
      { route: '/terms', changefreq: 'yearly', priority: '0.3' },
      { route: '/disclaimer', changefreq: 'yearly', priority: '0.3' },
      { route: '/cookies', changefreq: 'yearly', priority: '0.3' },
      ...ALL_CATEGORY_SLUGS.map((slug) => ({
        route: `/tools/${slug}`,
        changefreq: 'weekly',
        priority: '0.85',
      })),
      ...ALL_TOOL_SLUGS.map((slug) => ({
        route: `/tool/${slug}`,
        changefreq: 'monthly',
        priority: slug.startsWith('ai-') ? '0.75' : '0.8',
      })),
      ...ALL_GUIDE_SLUGS.map((slug) => ({
        route: `/guide/${slug}`,
        changefreq: 'monthly',
        priority: '0.75',
      })),
    ];

    const today = new Date().toISOString().split('T')[0];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...entries.map(
        (entry) =>
          `  <url>\n    <loc>${baseUrl}${entry.route}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`,
      ),
      '</urlset>',
    ].join('\n');

    res.type('application/xml').send(xml);
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (req.path.startsWith('/api/')) {
        const status =
          typeof err === 'object' &&
          err !== null &&
          'status' in err &&
          typeof (err as { status?: unknown }).status === 'number'
            ? (err as { status: number }).status
            : 500;
        const message =
          err instanceof Error ? err.message : 'Unexpected server error.';
        res.status(status).json({ error: message });
        return;
      }
      next(err);
    },
  );

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tasklume server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Tasklume server:', err);
  process.exit(1);
});

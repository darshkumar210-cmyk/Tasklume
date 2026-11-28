import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { type Plugin, defineConfig, loadEnv } from 'vite';
import { resolveSiteBaseUrl } from './src/data/siteRoutes.ts';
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
      let result = html;
      if (configuredSiteUrl) {
        result = result
          .replace(/__TASKLUME_SITE_URL__/g, configuredSiteUrl)
          .replace('href="/"', `href="${configuredSiteUrl}/"`);
      } else {
        result = result.replace(/__TASKLUME_SITE_URL__/g, '');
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

export default defineConfig(({ mode }) => {
  const envMap = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      tasklumeWorkerDevPlugin(envMap),
      tasklumeHtmlSeoPlugin(envMap),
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
            if (
              id.includes('node_modules/pdf-lib') ||
              id.includes('node_modules/pdfjs-dist') ||
              id.includes('node_modules/jszip')
            ) {
              return 'pdf-tools';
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

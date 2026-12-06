import type { IncomingMessage, ServerResponse } from 'node:http';
import { DEFAULT_SITE_URL } from '../src/data/siteRoutes.ts';
import { type WorkerEnv, handleWorkerApiOrSeo } from '../src/workerCore.ts';

type NodeRequestWithBody = IncomingMessage & { body?: unknown };

async function readNodeBody(req: NodeRequestWithBody): Promise<BodyInit | undefined> {
  const parsedBody = req.body;
  if (parsedBody !== undefined && parsedBody !== null) {
    if (typeof parsedBody === 'string') {
      return parsedBody;
    }
    if (parsedBody instanceof Uint8Array) {
      return new TextDecoder().decode(parsedBody);
    }
    return JSON.stringify(parsedBody);
  }

  if (req.readableEnded) {
    return undefined;
  }

  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    req.on('data', (chunk: Uint8Array) => {
      totalBytes += chunk.byteLength;
      if (totalBytes > 262_144) {
        req.destroy();
        reject(new Error('Request payload exceeds limit.'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve(undefined);
        return;
      }
      resolve(Buffer.concat(chunks).toString('utf8'));
    });
    req.on('error', reject);
  });
}

async function toWebRequest(req: NodeRequestWithBody): Promise<Request> {
  const host =
    (typeof req.headers['x-forwarded-host'] === 'string' && req.headers['x-forwarded-host'].split(',')[0].trim()) ||
    req.headers.host ||
    'tasklume-ashen.vercel.app';
  const proto =
    (typeof req.headers['x-forwarded-proto'] === 'string' && req.headers['x-forwarded-proto'].split(',')[0].trim()) ||
    'https';

  const parsedUrl = new URL(req.url || '/api/health', `${proto}://${host}`);

  if (parsedUrl.pathname === '/api/[...path]') {
    const dynamicPath = parsedUrl.searchParams.get('path') || '';
    parsedUrl.searchParams.delete('path');
    parsedUrl.pathname = `/api/${dynamicPath.replace(/^\/+/, '')}`;
  }

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) {
      for (const item of value) headers.append(key, item);
    } else if (typeof value === 'string') {
      headers.set(key, value);
    }
  }

  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return new Request(parsedUrl.toString(), { method, headers });
  }

  const body = await readNodeBody(req);
  return new Request(parsedUrl.toString(), {
    method,
    headers,
    ...(body !== undefined ? { body } : {}),
  });
}

function getProcessEnv(): WorkerEnv {
  return {
    APP_URL: process.env.APP_URL || DEFAULT_SITE_URL,
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    GROQ_MODEL: process.env.GROQ_MODEL,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_MODEL: process.env.GEMINI_MODEL,
    CONTACT_RECIPIENT_EMAIL: process.env.CONTACT_RECIPIENT_EMAIL,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
    TASKLUME_ADMIN_TOKEN: process.env.TASKLUME_ADMIN_TOKEN,
    GOOGLE_SITE_VERIFICATION: process.env.GOOGLE_SITE_VERIFICATION,
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
  };
}

export default async function handler(req: NodeRequestWithBody, res: ServerResponse): Promise<void> {
  try {
    const webRequest = await toWebRequest(req);
    const webResponse = await handleWorkerApiOrSeo(webRequest, getProcessEnv());

    if (!webResponse) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'API route not found.' }));
      return;
    }

    res.statusCode = webResponse.status;
    webResponse.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });

    if (!webResponse.body || (req.method || 'GET').toUpperCase() === 'HEAD') {
      res.end();
      return;
    }

    const buffer = Buffer.from(await webResponse.arrayBuffer());
    res.end(buffer);
  } catch (err) {
    res.statusCode = 413;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Unable to process API request.',
      }),
    );
  }
}

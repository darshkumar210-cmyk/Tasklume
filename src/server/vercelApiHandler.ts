import type { IncomingMessage, ServerResponse } from 'node:http';
import { DEFAULT_SITE_URL } from '../data/siteRoutes.ts';
import { type WorkerEnv, handleWorkerApiOrSeo } from '../workerCore.ts';

type RequestWithBody = IncomingMessage & { body?: unknown };

async function readBody(req: RequestWithBody): Promise<BodyInit | undefined> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') return req.body;
    if (req.body instanceof Uint8Array) return new TextDecoder().decode(req.body);
    return JSON.stringify(req.body);
  }
  if (req.readableEnded) return undefined;
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    let size = 0;
    req.on('data', (chunk: Uint8Array) => {
      size += chunk.byteLength;
      if (size > 262144) {
        req.destroy();
        reject(new Error('Request payload exceeds limit.'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(chunks.length ? Buffer.concat(chunks).toString('utf8') : undefined));
    req.on('error', reject);
  });
}

function envFromProcess(): WorkerEnv {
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

export default async function vercelApiHandler(req: RequestWithBody, res: ServerResponse): Promise<void> {
  try {
    const host = (typeof req.headers['x-forwarded-host'] === 'string'
      ? req.headers['x-forwarded-host'].split(',')[0].trim()
      : req.headers.host) || 'tasklume-ashen.vercel.app';
    const proto = (typeof req.headers['x-forwarded-proto'] === 'string'
      ? req.headers['x-forwarded-proto'].split(',')[0].trim()
      : 'https');
    const url = new URL(req.url || '/', proto + '://' + host);
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (Array.isArray(value)) value.forEach((item) => headers.append(key, item));
      else if (typeof value === 'string') headers.set(key, value);
    }
    const method = (req.method || 'GET').toUpperCase();
    const body = ['GET', 'HEAD', 'OPTIONS'].includes(method) ? undefined : await readBody(req);
    const request = new Request(url.toString(), {
      method,
      headers,
      ...(body !== undefined ? { body } : {}),
    });
    const response = await handleWorkerApiOrSeo(request, envFromProcess());
    if (!response) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'API route not found.' }));
      return;
    }
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    if (!response.body || method === 'HEAD') {
      res.end();
      return;
    }
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    res.statusCode = error instanceof Error && error.message.includes('exceeds limit') ? 413 : 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Unexpected API error.' }));
  }
}

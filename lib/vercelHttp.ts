import type { IncomingMessage, ServerResponse } from 'node:http';

export interface NodeApiRequest extends IncomingMessage {
  body?: unknown;
}

export function getIpFromNodeRequest(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export class HttpRequestError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function readJsonBody(req: NodeApiRequest): Promise<unknown> {
  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  if (
    contentType &&
    !contentType.includes('application/json') &&
    !contentType.includes('+json') &&
    !contentType.includes('text/plain')
  ) {
    throw new HttpRequestError(
      415,
      'Unsupported Content-Type. Expected application/json.',
    );
  }

  if (req.body !== undefined && req.body !== null) {
    if (Buffer.isBuffer(req.body)) {
      const raw = req.body.toString('utf8').trim();
      if (!raw) return {};
      try {
        return JSON.parse(raw);
      } catch {
        throw new HttpRequestError(400, 'Invalid JSON payload.');
      }
    }
    if (typeof req.body === 'string') {
      const trimmed = req.body.trim();
      if (!trimmed) return {};
      try {
        return JSON.parse(trimmed);
      } catch {
        throw new HttpRequestError(400, 'Invalid JSON payload.');
      }
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > 131_072) {
      throw new HttpRequestError(413, 'Request payload exceeds 128 KB limit.');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpRequestError(400, 'Invalid JSON payload.');
  }
}

export function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.end(JSON.stringify(payload));
}

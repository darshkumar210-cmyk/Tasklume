import type { ServerResponse } from 'node:http';
import { handleAiChat } from '../../lib/serverCore.js';
import {
  HttpRequestError,
  type NodeApiRequest,
  getIpFromNodeRequest,
  readJsonBody,
  sendJson,
} from '../../lib/vercelHttp.js';

export default async function handler(req: NodeApiRequest, res: ServerResponse) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
      return;
    }

    const body = await readJsonBody(req);
    const result = await handleAiChat(body, getIpFromNodeRequest(req));
    sendJson(res, result.status, result.body);
  } catch (err) {
    if (err instanceof HttpRequestError) {
      sendJson(res, err.statusCode, { error: err.message });
      return;
    }
    if (err instanceof SyntaxError) {
      sendJson(res, 400, { error: 'Invalid JSON payload.' });
      return;
    }
    sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Unable to process chat request.',
    });
  }
}

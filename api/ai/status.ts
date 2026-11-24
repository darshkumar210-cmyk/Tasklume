import type { ServerResponse } from 'node:http';
import { getAiStatusPayload } from '../../lib/serverCore.js';
import { type NodeApiRequest, sendJson } from '../../lib/vercelHttp.js';

export default async function handler(req: NodeApiRequest, res: ServerResponse) {
  try {
    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }
    sendJson(res, 200, getAiStatusPayload());
  } catch (err) {
    sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Internal server error',
    });
  }
}

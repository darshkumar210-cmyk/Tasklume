import type { ServerResponse } from 'node:http';
import { handleFeedbackSubmission } from '../lib/serverCore.js';
import {
  type NodeApiRequest,
  getIpFromNodeRequest,
  readJsonBody,
  sendJson,
} from '../lib/vercelHttp.js';

export default async function handler(req: NodeApiRequest, res: ServerResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  try {
    const body = await readJsonBody(req);
    const result = await handleFeedbackSubmission(body, getIpFromNodeRequest(req));
    sendJson(res, result.status, result.body);
  } catch (err) {
    sendJson(res, 400, {
      error: err instanceof Error ? err.message : 'Invalid JSON payload.',
    });
  }
}

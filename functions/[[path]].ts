import { handleWorkerApiOrSeo, type WorkerEnv } from '../src/workerCore.ts';

/**
 * Cloudflare Pages Functions adapter.
 *
 * Pages serves files from the configured build output (dist). This function
 * handles Tasklume's API and dynamic SEO endpoints, then lets Pages serve
 * normal static assets and SPA routes.
 */
export const onRequest = async (context: {
  request: Request;
  env: WorkerEnv;
  next: () => Promise<Response>;
}): Promise<Response> => {
  const response = await handleWorkerApiOrSeo(context.request, context.env);
  return response ?? context.next();
};

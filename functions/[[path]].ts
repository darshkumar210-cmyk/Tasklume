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
  if (!response) return context.next();

  // Pages Functions responses do not inherit static-file _headers.
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
  );

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};

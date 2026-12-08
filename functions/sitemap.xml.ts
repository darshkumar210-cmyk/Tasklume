import { buildSitemapXml } from '../src/data/siteRoutes.ts';

interface SitemapEnv {
  APP_URL?: string;
}

export const onRequest = async (context: {
  request: Request;
  env: SitemapEnv;
}): Promise<Response> => {
  const { request, env } = context;
  const method = request.method.toUpperCase();

  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: {
        Allow: 'GET, HEAD',
        'Cache-Control': 'no-store',
      },
    });
  }

  // Serve the sitemap directly from a dedicated Pages Function so the
  // endpoint always returns XML, independent of static-asset routing.
  const configuredBaseUrl = env.APP_URL?.trim();
  const baseUrl = configuredBaseUrl || new URL(request.url).origin;
  const xml = buildSitemapXml(baseUrl);

  return new Response(method === 'HEAD' ? null : xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};

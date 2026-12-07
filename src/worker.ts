import { resolveSiteBaseUrl } from './data/siteRoutes.ts';
import { type WorkerEnv, handleWorkerApiOrSeo } from './workerCore.ts';

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join('; ');

function applySecurityAndCacheHeaders(
  response: Response,
  pathname: string,
  isHtml: boolean,
): Response {
  const headers = new Headers(response.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  if (isHtml) {
    headers.set('Content-Security-Policy', CONTENT_SECURITY_POLICY);
    headers.set('X-Frame-Options', 'SAMEORIGIN');
    headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  } else if (pathname.startsWith('/assets/')) {
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (
    pathname === '/site.webmanifest' ||
    pathname === '/favicon.svg' ||
    pathname === '/og-image.jpg' ||
    pathname === '/apple-touch-icon.png' ||
    pathname.startsWith('/icon-')
  ) {
    headers.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function rewriteHtmlMetadata(
  response: Response,
  baseUrl: string,
  pathname: string,
  googleVerification?: string,
): Response {
  if (!baseUrl && !googleVerification) {
    return response;
  }

  const cleanPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname || '/';
  const canonicalPath = cleanPath === '/' ? '/' : `${cleanPath.replace(/\/+$/, '')}/`;
  const canonicalUrl = baseUrl ? `${baseUrl}${canonicalPath}` : '';
  const ogImageUrl = baseUrl ? `${baseUrl}/og-image.jpg` : '/og-image.jpg';

  const rewriter = new HTMLRewriter();

  if (baseUrl) {
    rewriter
      .on('link[rel="canonical"]', {
        element(el) {
          el.setAttribute('href', canonicalUrl);
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          el.setAttribute('content', canonicalUrl);
        },
      })
      .on('meta[property="og:image"]', {
        element(el) {
          el.setAttribute('content', ogImageUrl);
        },
      })
      .on('meta[name="twitter:image"]', {
        element(el) {
          el.setAttribute('content', ogImageUrl);
        },
      })
      .on('script#tasklume-dynamic-jsonld', {
        element(el) {
          const baseJsonLd = [
            {
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'Tasklume',
              alternateName: ['Tasklume Tools'],
              url: `${baseUrl}/`,
              potentialAction: {
                '@type': 'SearchAction',
                target: `${baseUrl}/tools?q={search_term_string}`,
                'query-input': 'required name=search_term_string',
              },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'Tasklume',
              url: `${baseUrl}/`,
              logo: `${baseUrl}/icon-512.png`,
            },
            {
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              name: 'Tasklume',
              url: `${baseUrl}/`,
              applicationCategory: 'UtilitiesApplication',
              operatingSystem: 'All',
              description:
                'Every task. One simple solution. Free browser-based PDF, image, text, calculator, and developer tools.',
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD',
              },
            },
          ];
          el.setInnerContent(JSON.stringify(baseJsonLd), { html: false });
        },
      });
  }

  if (googleVerification) {
    rewriter.on('head', {
      element(el) {
        el.append(`<meta name="google-site-verification" content="${googleVerification.replace(/"/g, '')}" />`, {
          html: true,
        });
      },
    });
  }

  return rewriter.transform(response);
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const apiOrSeoResponse = await handleWorkerApiOrSeo(request, env);
    if (apiOrSeoResponse) {
      return apiOrSeoResponse;
    }

    if (!env.ASSETS) {
      return new Response('Static assets binding (ASSETS) is not configured.', { status: 500 });
    }

    const url = new URL(request.url);
    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = (assetResponse.headers.get('content-type') || '').toLowerCase();
    const isHtml = contentType.includes('text/html');

    let finalResponse = applySecurityAndCacheHeaders(assetResponse, url.pathname, isHtml);

    if (isHtml && request.method.toUpperCase() === 'GET') {
      const baseUrl = resolveSiteBaseUrl(env.APP_URL);
      const verification = env.GOOGLE_SITE_VERIFICATION?.trim();
      finalResponse = rewriteHtmlMetadata(finalResponse, baseUrl, url.pathname, verification);
    }

    return finalResponse;
  },
} satisfies ExportedHandler<WorkerEnv>;

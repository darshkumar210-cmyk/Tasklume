import { useEffect } from 'react';
import { getSiteOrigin } from '../utils/siteOrigin';

interface SeoHeadProps {
  title: string;
  description: string;
  path: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
  noIndex?: boolean;
}

export function SeoHead({ title, description, path, jsonLd, noIndex = false }: SeoHeadProps) {
  useEffect(() => {
    const fullTitle = title.includes('Tasklume') ? title : `${title} – Tasklume`;
    document.title = fullTitle;

    const origin = getSiteOrigin();
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const normalizedPath = cleanPath.length > 1 && cleanPath.endsWith('/') ? cleanPath.slice(0, -1) : cleanPath;
    const canonicalUrl = origin ? `${origin}${normalizedPath}` : normalizedPath;
    const ogImageUrl = origin ? `${origin}/og-image.jpg` : '/og-image.jpg';

    const setMeta = (selector: string, attrName: 'name' | 'property', attrVal: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    );
    setMeta('meta[name="application-name"]', 'name', 'application-name', 'Tasklume');
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'Tasklume');
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;

    const existingDynamic = document.getElementById('tasklume-dynamic-jsonld');
    if (existingDynamic) {
      existingDynamic.remove();
    }

    if (noIndex) {
      return;
    }

    const siteRoot = origin ? `${origin}/` : '/';
    const webSiteLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Tasklume',
      alternateName: ['Tasklume Tools'],
      url: siteRoot,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/tools?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    };

    const orgLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Tasklume',
      url: siteRoot,
      logo: origin ? `${origin}/icon-512.png` : '/icon-512.png',
    };

    const extraLd = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
    const script = document.createElement('script');
    script.id = 'tasklume-dynamic-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify([webSiteLd, orgLd, ...extraLd]);
    document.head.appendChild(script);
  }, [title, description, path, jsonLd, noIndex]);

  return null;
}

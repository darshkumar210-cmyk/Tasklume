import { DEFAULT_SITE_URL } from '../data/siteRoutes';

export function getSiteOrigin(): string {
  const configured = import.meta.env.VITE_SITE_URL?.trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // Fall back to default canonical site URL
    }
  }

  return DEFAULT_SITE_URL;
}

export function getContactEmail(): string {
  return import.meta.env.VITE_CONTACT_EMAIL?.trim() || 'darshkumar210@gmail.com';
}

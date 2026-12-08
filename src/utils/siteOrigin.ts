import { DEFAULT_SITE_URL } from '../data/siteRoutes';

// Keep one canonical origin across Cloudflare and Vercel preview deployments.
// Update DEFAULT_SITE_URL only when Tasklume intentionally moves to a custom domain.
export function getSiteOrigin(): string {
  return DEFAULT_SITE_URL;
}

export function getContactEmail(): string {
  return import.meta.env.VITE_CONTACT_EMAIL?.trim() || 'darshkumar210@gmail.com';
}

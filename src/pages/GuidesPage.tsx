import { BookOpen, ChevronRight } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { GUIDES, getGuideBySlug } from '../data/guides';
import { getToolBySlug } from '../data/tools';
import { AdPlacement } from '../components/AdPlacement';
import { SeoHead, formatSeoDescription } from '../components/SeoHead';
import { ToolCard } from '../components/ToolCard';
import { getSiteOrigin } from '../utils/siteOrigin';

interface GuidesPageProps {
  slug?: string;
  onNavigate: (path: string) => void;
}

export function GuidesPage({ slug, onNavigate }: GuidesPageProps) {
  const { t } = useI18n();
  if (!slug) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
        <SeoHead
          title="Helpful Productivity & File Guides – Tasklume"
          description={formatSeoDescription(
            'Practical guides on PDF privacy, image optimization, text cleanup, JSON-to-CSV conversions, and everyday calculations.',
            'Step-by-step browser tips on Tasklume.',
          )}
          path="/guide"
        />

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="hover:text-blue-600 dark:hover:text-blue-400"
          >
            {t('nav.home')}
          </a>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-semibold text-slate-900 dark:text-slate-100">{t('nav.guides')}</span>
        </nav>

        <header className="max-w-2xl space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {t('guides.title')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {t('guides.subtitle')}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {GUIDES.map((guide) => {
            const href = `/guide/${guide.slug}`;
            return (
              <a
                key={guide.slug}
                href={href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(href);
                }}
                className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-[0_16px_42px_-34px_rgba(15,23,42,0.4)] hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-[0_25px_48px_-30px_rgba(79,70,229,0.36)] hover:-translate-y-1 transition-all duration-300"
              >
                <div>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-cyan-50 text-indigo-600 dark:from-indigo-950/60 dark:to-cyan-950/40 dark:text-cyan-300"><BookOpen className="h-5 w-5" aria-hidden="true" /></div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="capitalize">{guide.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t('home.minRead', { minutes: guide.readMinutes })}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.publishedAt}</span>
                  </div>
                  <h2 className="mt-2.5 text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {guide.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {guide.summary}
                  </p>
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {t('home.readGuide')} <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </div>
    );
  }

  const guide = getGuideBySlug(slug);
  if (!guide) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-20 text-center space-y-4">
        <SeoHead
          title="Guide Not Found – Tasklume"
          description="The requested Tasklume productivity guide could not be found."
          path={`/guide/${slug}`}
          noIndex
        />
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Guide not found</h1>
        <button
          type="button"
          onClick={() => onNavigate('/guide')}
          className="rounded-lg bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          View All Guides
        </button>
      </div>
    );
  }

  const relatedTools = guide.relatedToolSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const origin = getSiteOrigin();
  const titleBase = guide.title.length > 52
    ? guide.title.slice(0, 52).replace(/\s+\S*$/, '').trimEnd()
    : guide.title;
  const seoTitle = `${titleBase} – Tasklume`;
  const seoDescription = formatSeoDescription(guide.summary, 'Practical step-by-step browser workflow guide on Tasklume.');

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-10">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        path={`/guide/${guide.slug}`}
        ogType="article"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: guide.title,
            description: seoDescription,
            image: `${origin}/og-image.jpg`,
            datePublished: '2026-11-01',
            dateModified: '2026-12-06',
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': `${origin}/guide/${guide.slug}/`,
            },
            author: { '@type': 'Organization', name: 'Tasklume' },
            publisher: {
              '@type': 'Organization',
              name: 'Tasklume',
              logo: {
                '@type': 'ImageObject',
                url: `${origin}/icon-512.png`,
              },
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Guides', item: `${origin}/guide/` },
              { '@type': 'ListItem', position: 3, name: guide.title, item: `${origin}/guide/${guide.slug}` },
            ],
          },
        ]}
      />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="hover:text-blue-600 dark:hover:text-blue-400"
        >
          {t('nav.home')}
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <a
          href="/guide"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/guide');
          }}
          className="hover:text-blue-600 dark:hover:text-blue-400"
        >
          {t('nav.guides')}
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-xs">{guide.title}</span>
      </nav>

      <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="capitalize">{guide.category}</span>
          <span aria-hidden="true">·</span>
          <span>{t('home.minRead', { minutes: guide.readMinutes })}</span>
          <span aria-hidden="true">·</span>
          <span>{guide.publishedAt}</span>
        </div>
        <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
          {guide.title}
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">{guide.summary}</p>
      </header>

      <div className="space-y-8">
        {guide.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{section.heading}</h2>
            {section.paragraphs.map((p) => (
              <p key={p} className="text-base leading-relaxed text-slate-700 dark:text-slate-300 max-w-3xl">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="space-y-2 pl-5 list-disc text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {section.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <AdPlacement slotId={`guide-article-${guide.slug}`} format="in-article" enabled={false} />

      {relatedTools.length > 0 && (
        <section className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-8">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{t('guides.toolsMentioned')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedTools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

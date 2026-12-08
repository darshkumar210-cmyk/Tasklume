import React, { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { useSavedTools } from '../context/SavedToolsContext';
import { CATEGORIES } from '../data/categories';
import { GUIDES } from '../data/guides';
import { TOOLS, getToolBySlug } from '../data/tools';
import { CategoryIcon } from '../components/CategoryIcon';
import { SeoHead } from '../components/SeoHead';
import { SmartSearchBar } from '../components/SmartSearchBar';
import { ToolCard } from '../components/ToolCard';
import { getSiteOrigin } from '../utils/siteOrigin';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { t } = useI18n();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const { favorites } = useSavedTools();
  const popularTools = TOOLS.filter((t) => t.popular);
  const savedToolItems = favorites
    .map((slug) => getToolBySlug(slug))
    .filter((toolItem): toolItem is NonNullable<typeof toolItem> => Boolean(toolItem))
    .slice(0, 4);
  const localCount = TOOLS.filter((toolItem) => toolItem.processingMode === 'local').length;
  const aiCount = TOOLS.filter((toolItem) => toolItem.processingMode === 'server-ai').length;
  const origin = getSiteOrigin();

  const homeFaqs = [
    { question: t('home.faq1Q'), answer: t('home.faq1A') },
    { question: t('home.faq2Q'), answer: t('home.faq2A') },
    { question: t('home.faq3Q'), answer: t('home.faq3A') },
    { question: t('home.faq4Q'), answer: t('home.faq4A') },
  ];

  const navClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div>
      <SeoHead
        title="Tasklume – Every task. One simple solution."
        description="Free browser-based tools to merge PDFs, compress images, format JSON, count words, and calculate dates without installing software or creating an account."
        path="/"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: 'Tasklume',
            url: origin ? `${origin}/` : '/',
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
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: homeFaqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
        ]}
      />

      {/* Hero Section */}
      <section className="relative isolate overflow-hidden border-b border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-white to-blue-50/80 dark:from-slate-950 dark:via-slate-950 dark:to-blue-950/30">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.1),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.16),transparent_65%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(37,99,235,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(37,99,235,0.035)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(96,165,250,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(96,165,250,0.045)_1px,transparent_1px)] bg-[size:36px_36px]"
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-14 pb-14 sm:pt-24 sm:pb-20 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-bold tracking-wide text-blue-700 shadow-sm backdrop-blur dark:border-blue-800/70 dark:bg-slate-900/80 dark:text-blue-300"><Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> SIMPLE TOOLS. MORE DONE.</div>\n          <h1 className="mx-auto max-w-4xl font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.02] tracking-tight text-slate-950 dark:text-white text-balance">
            {t('hero.titlePart1')}{' '}
            <span className="text-blue-600 dark:text-blue-400">{t('hero.titlePart2')}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-xl leading-relaxed text-slate-600 dark:text-slate-300">
            {t('hero.subtitle')}
          </p>

          <div className="mx-auto mt-8 sm:mt-10 max-w-3xl rounded-2xl border border-slate-200/80 bg-white/90 p-2 shadow-[0_20px_70px_-30px_rgba(37,99,235,0.35)] ring-1 ring-white/70 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90 dark:ring-slate-800">
            <SmartSearchBar onNavigate={onNavigate} />
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="/tools"
              onClick={(e) => navClick(e, '/tools')}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 whitespace-nowrap"
            >
              {t('hero.browseAll', { count: TOOLS.length })}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="/tool/ai-task-discoverer"
              onClick={(e) => navClick(e, '/tool/ai-task-discoverer')}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900 px-5 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 hover:border-blue-500/70 hover:text-blue-600 dark:hover:text-blue-400 hover:-translate-y-0.5 transition-all whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              {t('hero.aiDiscover')}
            </a>
          </div>

          {/* Quick-jump category shortcuts */}
          <div className="mt-7 grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <a
                key={cat.slug}
                href={`/tools/${cat.slug}`}
                onClick={(e) => navClick(e, `/tools/${cat.slug}`)}
                className="inline-flex min-h-11 items-center justify-center sm:justify-start gap-2 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm hover:border-blue-500/70 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 dark:hover:text-blue-400 hover:-translate-y-0.5 transition-all whitespace-nowrap"
              >
                <CategoryIcon category={cat.slug} className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                <span className="truncate">{t(`cat.${cat.slug}` as const)}</span>
              </a>
            ))}
          </div>

          {/* Clean unboxed workspace summary bar */}
          <div className="mx-auto mt-9 grid max-w-3xl grid-cols-2 gap-2 sm:grid-cols-4">
            <span>{t('hero.localCount', { count: localCount })}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span>{t('hero.aiCount', { count: aiCount })}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span>{t('hero.workspacesCount', { count: CATEGORIES.length })}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span>{t('hero.noAccount')}</span>
          </div>
        </div>
      </section>

      {/* Saved Tools Quick Shelf (shown only when user has bookmarked tools locally) */}
      {savedToolItems.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-2">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {t('home.savedTools')}
              </h2>
            </div>
            <a
              href="/tools"
              onClick={(e) => navClick(e, '/tools')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              {t('home.manageDirectory')}
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {savedToolItems.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}

      {/* Popular Tools */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('home.popularTools')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t('home.popularSubtitle')}
            </p>
          </div>
          <a
            href="/tools"
            onClick={(e) => navClick(e, '/tools')}
            className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            {t('home.viewAllTools')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} onNavigate={onNavigate} />
          ))}
        </div>
      </section>

      {/* Browse Categories */}
      <section id="categories" className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
          <div className="mb-8">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('home.browseCategories')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t('home.categoriesSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((category) => {
              const count = TOOLS.filter((item) => item.category === category.slug).length;
              const href = `/tools/${category.slug}`;
              const localizedCatName = t(`cat.${category.slug}` as const);
              const localizedShortName = t(`catShort.${category.slug}` as const);
              return (
                <a
                  key={category.slug}
                  href={href}
                  onClick={(e) => navClick(e, href)}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-6 transition-all duration-150 hover:border-blue-500/70 dark:hover:border-blue-500/70 hover:bg-white dark:hover:bg-slate-900 hover:shadow-[0_12px_28px_-12px_rgba(37,99,235,0.22)] hover:-translate-y-0.5"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 via-blue-600 to-sky-500 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                  />
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/90 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 transition-colors group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600">
                        <CategoryIcon category={category.slug} className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                        {t('home.toolsCount', { count })}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {localizedCatName}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {category.description}
                    </p>
                  </div>

                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {t('home.openCategory', { name: localizedShortName })}
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Tasklume? (Asymmetric 2+3 capability bento) */}
      <section className="bg-slate-50/30 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
          <div className="mb-8 max-w-2xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('home.whyTitle')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t('home.whySubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="md:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/80 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                <Zap className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                {t('home.why1Title')}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t('home.why1Desc')}
              </p>
            </div>

            <div className="md:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/80 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                {t('home.why2Title')}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t('home.why2Desc')}
              </p>
            </div>

            {[
              { icon: Sparkles, title: t('home.why3Title'), desc: t('home.why3Desc') },
              { icon: ShieldCheck, title: t('home.why4Title'), desc: t('home.why4Desc') },
              { icon: Smartphone, title: t('home.why5Title'), desc: t('home.why5Desc') },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900 p-5"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/80 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3.5 text-sm font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Helpful Guides */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('home.guidesTitle')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {t('home.guidesSubtitle')}
            </p>
          </div>
          <a
            href="/guide"
            onClick={(e) => navClick(e, '/guide')}
            className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            {t('home.allGuides')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {GUIDES.slice(0, 3).map((guide) => {
            const href = `/guide/${guide.slug}`;
            return (
              <a
                key={guide.slug}
                href={href}
                onClick={(e) => navClick(e, href)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-blue-500/70 hover:shadow-[0_10px_24px_-10px_rgba(37,99,235,0.2)] hover:-translate-y-0.5 transition-all duration-150"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="capitalize">{guide.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t('home.minRead', { minutes: guide.readMinutes })}</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {guide.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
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
      </section>

      {/* Interactive Accordion FAQs */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 pb-8 pt-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          {t('home.faqTitle')}
        </h2>
        <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {homeFaqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            const panelId = `home-faq-panel-${idx}`;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    className="px-5 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400"
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

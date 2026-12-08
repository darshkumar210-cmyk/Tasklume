import React, { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Lock,
  LayoutGrid,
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
        title="Tasklume | Online Tools for PDFs, Images, Text & More"
        description="Tasklume brings together practical online tools for PDFs, images, text, calculations, and developer workflows."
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
              'Tasklume brings together practical online tools for PDFs, images, text, calculations, and developer workflows.',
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

      {/* Signature workspace hero */}
      <section className="relative isolate overflow-hidden bg-[#0b1020] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_10%,rgba(99,102,241,0.34),transparent_38%),radial-gradient(ellipse_at_90%_80%,rgba(6,182,212,0.22),transparent_34%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.13] [background-image:linear-gradient(rgba(255,255,255,.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.16)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:linear-gradient(to_bottom,black,transparent_92%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.08fr_.92fr] lg:gap-14 lg:py-24">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-300/25 bg-white/[0.07] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-100 shadow-lg shadow-indigo-950/20 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              Tasklume workspace
            </div>
            <h1 className="font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t('hero.titlePart1')}{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-300 bg-clip-text text-transparent">{t('hero.titlePart2')}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">{t('hero.subtitle')}</p>
            <div className="mt-8 max-w-2xl rounded-2xl border border-white/15 bg-white/[0.08] p-2 shadow-2xl shadow-black/25 ring-1 ring-white/5 backdrop-blur-xl">
              <SmartSearchBar onNavigate={onNavigate} />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="/tools" onClick={(e) => navClick(e, '/tools')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-cyan-50">
                {t('hero.browseAll', { count: TOOLS.length })}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a href="/tool/ai-task-discoverer" onClick={(e) => navClick(e, '/tool/ai-task-discoverer')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-cyan-300/60 hover:bg-white/[0.12]">
                <Sparkles className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                {t('hero.aiDiscover')}
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-slate-300">
              <span className="inline-flex items-center gap-2"><Zap className="h-4 w-4 text-cyan-300" aria-hidden="true" />{t('hero.localCount', { count: localCount })}</span>
              <span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-violet-300" aria-hidden="true" />{t('hero.aiCount', { count: aiCount })}</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" />{t('hero.workspacesCount', { count: CATEGORIES.length })}</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div aria-hidden="true" className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-indigo-500/20 via-transparent to-cyan-400/20 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#121a2d]/90 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-5">
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-300">Explore by workspace</p><p className="mt-1 text-sm text-slate-300">Pick a category and get moving.</p></div>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-lg shadow-indigo-950/40"><LayoutGrid className="h-5 w-5 text-white" aria-hidden="true" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {CATEGORIES.slice(0, 4).map((cat) => (
                  <a key={cat.slug} href={'/tools/' + cat.slug} onClick={(e) => navClick(e, '/tools/' + cat.slug)} className="group min-h-[132px] rounded-2xl border border-white/10 bg-white/[0.045] p-4 transition duration-200 hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-white/[0.09]">
                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/20 text-cyan-200 transition group-hover:scale-105 group-hover:bg-cyan-400/20"><CategoryIcon category={cat.slug} className="h-5 w-5" /></div>
                    <p className="text-sm font-bold text-white">{t(('cat.' + cat.slug) as any)}</p>
                    <p className="mt-1 text-xs text-slate-400">{TOOLS.filter((tool) => tool.category === cat.slug).length} tools</p>
                  </a>
                ))}
              </div>
              <a href="/tools" onClick={(e) => navClick(e, '/tools')} className="mt-3 flex items-center justify-between rounded-xl border border-white/10 bg-gradient-to-r from-indigo-500/15 to-cyan-500/10 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-cyan-300/40">
                <span>Browse the complete toolkit</span><ArrowRight className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              </a>
            </div>
            <div className="absolute -right-3 -top-4 hidden rounded-2xl border border-white/15 bg-[#1b2740] px-4 py-3 shadow-xl sm:block">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Built for everyday work</p>
              <p className="mt-1 text-lg font-extrabold text-white">{TOOLS.length}+ <span className="text-xs font-medium text-cyan-300">utilities</span></p>
            </div>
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
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-[0_12px_36px_-28px_rgba(15,23,42,0.32)] transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-[0_28px_55px_-30px_rgba(79,70,229,0.35)]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 via-blue-600 to-sky-500 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                  />
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-cyan-50 text-indigo-600 ring-1 ring-indigo-100 transition duration-300 group-hover:scale-105 group-hover:from-indigo-600 group-hover:to-cyan-500 group-hover:text-white group-hover:ring-indigo-400 dark:from-indigo-950/60 dark:to-cyan-950/40 dark:text-cyan-300 dark:ring-slate-700">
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

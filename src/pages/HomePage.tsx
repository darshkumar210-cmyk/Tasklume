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

const HOME_FAQS = [
  {
    question: 'Do I need to install software or create an account to use Tasklume?',
    answer:
      'No. Every tool runs directly in your browser without downloads, accounts, or paywalls.',
  },
  {
    question: 'Are my PDFs, images, and text payloads uploaded to a server?',
    answer:
      'All 30 core PDF, image, text, calculator, and developer tools run locally inside your browser tab. Only the optional AI tools communicate with a server-side endpoint when you explicitly submit text there.',
  },
  {
    question: 'Will the core tools stop working if AI API keys are unavailable?',
    answer:
      'Never. Every PDF, image, text, calculator, and developer tool operates independently without AI APIs.',
  },
  {
    question: 'Can I use Tasklume on my phone or tablet?',
    answer:
      'Yes. All tool workspaces, file dropzones, and navigation menus are responsive and touch-friendly.',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const { favorites } = useSavedTools();
  const popularTools = TOOLS.filter((t) => t.popular);
  const recentTools = TOOLS.filter((t) => t.recent);
  const savedToolItems = favorites
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .slice(0, 4);
  const localCount = TOOLS.filter((t) => t.processingMode === 'local').length;
  const aiCount = TOOLS.filter((t) => t.processingMode === 'server-ai').length;
  const origin = getSiteOrigin();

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
            mainEntity: HOME_FAQS.map((faq) => ({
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
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.1),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.16),transparent_65%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(37,99,235,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(37,99,235,0.035)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(96,165,250,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(96,165,250,0.045)_1px,transparent_1px)] bg-[size:36px_36px]"
        />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 pt-12 pb-12 sm:pt-20 sm:pb-20 text-center">
          <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold leading-[1.08] tracking-tight text-slate-900 dark:text-white text-balance">
            Every task. <span className="text-blue-600 dark:text-blue-400">One simple solution.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Merge PDFs, compress images, clean text, convert JSON, and run everyday calculations directly in your browser with no accounts or software installs.
          </p>

          <div className="mx-auto mt-7 sm:mt-8 max-w-2xl">
            <SmartSearchBar onNavigate={onNavigate} />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="/tools"
              onClick={(e) => navClick(e, '/tools')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors whitespace-nowrap"
            >
              Browse all {TOOLS.length} tools
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="/tool/ai-task-discoverer"
              onClick={(e) => navClick(e, '/tool/ai-task-discoverer')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500/70 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              AI Task Discovery
            </a>
          </div>

          {/* Quick-jump category shortcuts */}
          <div className="mt-7 grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <a
                key={cat.slug}
                href={`/tools/${cat.slug}`}
                onClick={(e) => navClick(e, `/tools/${cat.slug}`)}
                className="inline-flex min-h-[44px] items-center justify-center sm:justify-start gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-blue-500/70 dark:hover:border-blue-500/70 hover:bg-blue-50/60 dark:hover:bg-blue-950/35 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap"
              >
                <CategoryIcon category={cat.slug} className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                <span className="truncate">{cat.name}</span>
              </a>
            ))}
          </div>

          {/* Clean unboxed workspace summary bar */}
          <div className="mx-auto mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            <span>{localCount} Local Browser Tools</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span>{aiCount} Optional AI Helpers</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span>{CATEGORIES.length} Workspaces</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <span>No Account Required</span>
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
                Your saved tools
              </h2>
            </div>
            <a
              href="/tools"
              onClick={(e) => navClick(e, '/tools')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              Manage in directory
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
              Popular tools
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Everyday utilities ready in one click, processed locally in your browser.
            </p>
          </div>
          <a
            href="/tools"
            onClick={(e) => navClick(e, '/tools')}
            className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            View all tools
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
              Browse categories
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Focused workspaces across PDFs, images, text, calculations, developer utilities, and optional AI helpers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((category) => {
              const count = TOOLS.filter((t) => t.category === category.slug).length;
              const href = `/tools/${category.slug}`;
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
                        {count} tools
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {category.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {category.description}
                    </p>
                  </div>

                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                    Open {category.shortName} tools
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Added Tools */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
        <div className="mb-6">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Recently added tools
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            New utilities built for visual PDF page editing, cropping, and quick task discovery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} onNavigate={onNavigate} />
          ))}
        </div>
      </section>

      {/* Why Tasklume? (Asymmetric 2+3 capability bento) */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
          <div className="mb-8 max-w-2xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Why Tasklume?
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Engineered for speed, clarity, and everyday privacy without bloat or dark patterns.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="md:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/80 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                <Zap className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                01. Local browser execution
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                All 30 core PDF, image, text, calculator, and developer utilities run inside your browser using Canvas APIs, Web Workers, and client-side libraries without upload queues.
              </p>
            </div>

            <div className="md:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/80 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                02. Privacy-conscious architecture
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Documents and sensitive text stay on your device for core tools. Optional AI helpers are clearly separated and never block core functionality when unconfigured.
              </p>
            </div>

            {[
              {
                icon: Sparkles,
                title: '03. Free core suite',
                desc: 'No accounts, watermarks, or usage paywalls across all 30 everyday utilities.',
              },
              {
                icon: ShieldCheck,
                title: '04. Lazy-loaded speed',
                desc: 'Each tool workspace loads on demand so pages open quickly and stay responsive.',
              },
              {
                icon: Smartphone,
                title: '05. Touch-ready UI',
                desc: 'Responsive controls, accessible focus states, and clean dark mode across devices.',
              },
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
              Helpful guides
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Practical workflows for getting cleaner results from everyday files and data.
            </p>
          </div>
          <a
            href="/guide"
            onClick={(e) => navClick(e, '/guide')}
            className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            All guides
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
                    <span>{guide.readMinutes} min read</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {guide.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                    {guide.summary}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  Read guide <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* Interactive Accordion FAQs */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 pb-8 pt-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          Frequently asked questions
        </h2>
        <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {HOME_FAQS.map((faq, idx) => {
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

import { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, Check, ChevronDown, ChevronRight, Lock, Server, Share2 } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { useSavedTools } from '../context/SavedToolsContext';
import { getCategoryBySlug } from '../data/categories';
import { getToolBySlug } from '../data/tools';
import { AdPlacement } from '../components/AdPlacement';
import { CategoryIcon } from '../components/CategoryIcon';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { SeoHead, formatSeoDescription } from '../components/SeoHead';
import { ToolCard } from '../components/ToolCard';
import { ToolRenderer } from '../tools/registry';
import { copyToClipboard, reportToolEvent } from '../utils/format';
import { getSiteOrigin } from '../utils/siteOrigin';

interface ToolDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function ToolDetailPage({ slug, onNavigate }: ToolDetailPageProps) {
  const { t } = useI18n();
  const tool = getToolBySlug(slug);
  const { favorites, toggleFavorite } = useSavedTools();
  const [copiedLink, setCopiedLink] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [workspaceResetKey, setWorkspaceResetKey] = useState(0);

  useEffect(() => {
    setOpenFaq(0);
    setWorkspaceResetKey(0);
    if (tool) {
      reportToolEvent(tool.slug, 'view', tool.processingMode);
    }
  }, [tool]);

  if (!tool) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-20 text-center space-y-4">
        <SeoHead
          title="Tool Not Found – Tasklume"
          description="The requested Tasklume tool could not be found."
          path={`/tool/${slug}`}
          noIndex
        />
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Tool not found</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          We could not find a utility matching "{slug}". Browse our full directory of 35 free tools.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/tools')}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Browse All Tools
        </button>
      </div>
    );
  }

  const category = getCategoryBySlug(tool.category);
  const relatedTools = tool.relatedSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const origin = getSiteOrigin();
  const seoTitle = tool.name.length > 31 ? `${tool.name} – Tasklume` : `${tool.name} – Free Online Tool – Tasklume`;
  const seoDescription = formatSeoDescription(
    tool.shortDescription,
    tool.processingMode === 'local'
      ? 'Runs 100% locally in your browser with no signup on Tasklume.'
      : 'Optional AI writing and discovery helper on Tasklume.',
  );

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.name,
      url: `${origin}/tool/${tool.slug}`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript in a modern web browser.',
      featureList: tool.keywords.slice(0, 4).join(', '),
      description: seoDescription,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: `How to use ${tool.name}`,
      description: seoDescription,
      step: tool.instructions.map((text, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: `Step ${idx + 1}`,
        text,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: tool.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: category?.name || 'All Tools',
          item: `${origin}/tools/${tool.category}`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: tool.name,
          item: `${origin}/tool/${tool.slug}`,
        },
      ],
    },
  ];

  const handleShare = async () => {
    const ok = await copyToClipboard(window.location.href);
    if (ok) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1600);
    }
  };

  const isSaved = favorites.includes(tool.slug);
  const handleToggleSave = () => {
    toggleFavorite(tool.slug);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        path={`/tool/${tool.slug}`}
        jsonLd={jsonLd}
      />

      {/* 1. Breadcrumb */}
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
          href={`/tools/${tool.category}`}
          onClick={(e) => {
            e.preventDefault();
            onNavigate(`/tools/${tool.category}`);
          }}
          className="hover:text-blue-600 dark:hover:text-blue-400"
        >
          {t(`cat.${tool.category}` as const)}
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-slate-900 dark:text-slate-100">{tool.name}</span>
      </nav>

      {/* 2 & 3. Tool Title & Short Description */}
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            {tool.processingMode === 'local' ? (
              <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {t('tool.modeLocal')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                <Server className="h-3.5 w-3.5" aria-hidden="true" />
                {t('tool.modeAi')}
              </span>
            )}
            <span aria-hidden="true">·</span>
            <span>{t('tool.noReg')}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            {tool.name}
          </h1>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">
            {tool.shortDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(`/tools/${tool.category}`)}
            title={t(`cat.${tool.category}` as const)}
            aria-label={t(`cat.${tool.category}` as const)}
            className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400/70 hover:bg-blue-50/40 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t(`catShort.${tool.category}` as const)}
          </button>
          <button
            type="button"
            onClick={handleToggleSave}
            aria-pressed={isSaved}
            aria-label={isSaved ? t('tool.saved') : t('tool.save')}
            className={`inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              isSaved
                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-500/70 dark:bg-blue-950/50 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-400/70 hover:bg-blue-50/40 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
            {isSaved ? t('tool.saved') : t('tool.save')}
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label={t('tool.share')}
            className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400/70 hover:bg-blue-50/40 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" /> : <Share2 className="h-3.5 w-3.5" aria-hidden="true" />}
            {copiedLink ? t('tool.copied') : t('tool.share')}
          </button>
        </div>
      </header>

      {/* 4. Working Tool Interface (Prominent) */}
      <section
        aria-label={t('tool.workspace', { name: tool.name })}
        className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 bg-blue-50/35 dark:bg-slate-950/60 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <CategoryIcon category={tool.category} className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span>{t('tool.workspace', { name: tool.name })}</span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {tool.processingMode === 'local' ? t('tool.memoryOnly') : t('tool.serverProxy')}
          </span>
        </div>

        <div className="p-3.5 sm:p-6">
          <ErrorBoundary
            key={`${tool.slug}-${workspaceResetKey}`}
            inline
            onReset={() => setWorkspaceResetKey((k) => k + 1)}
          >
            <ToolRenderer slug={tool.slug} onNavigate={onNavigate} />
          </ErrorBoundary>
        </div>
      </section>

      <AdPlacement slotId={`tool-below-${tool.slug}`} format="horizontal" enabled={false} />

      {/* 5 & 6. Instructions + Example Usage */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{t('tool.howToUse')}</h2>
          <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-5">
            {tool.instructions.map((step) => (
              <li key={step} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">{t('tool.exampleUsage')}</h2>
          <div className="space-y-2.5 text-sm">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t('tool.input')}</p>
              <p className="mt-1 font-mono text-xs text-slate-800 dark:text-slate-200 break-words">
                {tool.exampleUsage.inputLabel}
              </p>
            </div>
            <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/30 p-3">
              <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">{t('tool.result')}</p>
              <p className="mt-1 font-mono text-xs text-slate-900 dark:text-slate-100 break-words">
                {tool.exampleUsage.outputLabel}
              </p>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {tool.exampleUsage.summary}
            </p>
          </div>
        </div>
      </section>

      {/* 7. Frequently Asked Questions Accordion */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          {t('home.faqTitle')}
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {tool.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            const panelId = `tool-faq-${tool.slug}-${idx}`;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex min-h-[48px] w-full items-center justify-between gap-4 p-4 sm:p-5 text-left hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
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

      {/* 9. Helpful Explanatory Content */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          {tool.explanatoryContent.heading}
        </h2>
        {tool.explanatoryContent.paragraphs.map((p) => (
          <p key={p} className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-3xl">
            {p}
          </p>
        ))}
      </section>

      {/* 8. Related Tools */}
      {relatedTools.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{t('tool.relatedTools')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedTools.map((rel) => (
              <ToolCard key={rel.slug} tool={rel} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Bookmark, ChevronRight, LayoutGrid, Lock, RotateCcw, Search, Server } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { useSavedTools } from '../context/SavedToolsContext';
import { CATEGORIES, getCategoryBySlug } from '../data/categories';
import { TOOLS } from '../data/tools';
import { CategoryIcon } from '../components/CategoryIcon';
import { SeoHead, formatSeoDescription } from '../components/SeoHead';
import { ToolCard } from '../components/ToolCard';
import { searchTools } from '../utils/search';
import { getSiteOrigin } from '../utils/siteOrigin';

interface ToolsDirectoryPageProps {
  categorySlug?: string;
  onNavigate: (path: string) => void;
}

export function ToolsDirectoryPage({ categorySlug, onNavigate }: ToolsDirectoryPageProps) {
  const { t } = useI18n();
  const [filterText, setFilterText] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('q') || '';
  });
  const [modeFilter, setModeFilter] = useState<'all' | 'local' | 'server-ai'>('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const { favorites } = useSavedTools();
  const activeCategory = categorySlug ? getCategoryBySlug(categorySlug) : undefined;

  const displayedTools = useMemo(() => {
    const base = filterText.trim()
      ? searchTools(filterText, TOOLS.length).map((m) => m.tool)
      : TOOLS;
    const categoryFiltered = activeCategory ? base.filter((t) => t.category === activeCategory.slug) : base;
    const modeFiltered =
      modeFilter === 'all' ? categoryFiltered : categoryFiltered.filter((t) => t.processingMode === modeFilter);
    if (savedOnly) {
      return modeFiltered.filter((t) => favorites.includes(t.slug));
    }
    return modeFiltered;
  }, [activeCategory, filterText, modeFilter, savedOnly, favorites]);

  if (categorySlug && !activeCategory) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-20 text-center space-y-4">
        <SeoHead
          title="Category Not Found – Tasklume"
          description="The requested Tasklume tool category could not be found."
          path={`/tools/${categorySlug}`}
          noIndex
        />
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Category not found</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          We could not find a tool category matching "{categorySlug}". Browse all Tasklume tools below.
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

  const pageTitle = activeCategory ? `${activeCategory.name} – Free Online Tools – Tasklume` : 'All 35 Free Online Tools – Tasklume';
  const pageDescription = activeCategory
    ? activeCategory.description
    : 'Browse all 35 free browser-based PDF, image, text, calculator, developer, and optional AI tools on Tasklume.';
  const seoDescription = formatSeoDescription(
    pageDescription,
    'Fast, free browser-based utilities with no registration on Tasklume.',
  );
  const pagePath = activeCategory ? `/tools/${activeCategory.slug}` : '/tools';
  const origin = getSiteOrigin();
  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
    { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${origin}/tools` },
    ...(activeCategory
      ? [{ '@type': 'ListItem', position: 3, name: activeCategory.name, item: `${origin}/tools/${activeCategory.slug}` }]
      : []),
  ];

  const hasActiveFilters = Boolean(filterText.trim() || savedOnly || modeFilter !== 'all');

  const resetFilters = () => {
    setFilterText('');
    setModeFilter('all');
    setSavedOnly(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title={pageTitle}
        description={seoDescription}
        path={pagePath}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: activeCategory ? activeCategory.name : 'All Tools',
            description: seoDescription,
            url: `${origin}${pagePath}`,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ]}
      />

      {/* Breadcrumb */}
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
        <a
          href="/tools"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/tools');
          }}
          className={!activeCategory ? 'font-semibold text-slate-900 dark:text-slate-100' : 'hover:text-blue-600 dark:hover:text-blue-400'}
        >
          {t('nav.allTools')}
        </a>
        {activeCategory && (
          <>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {t(`cat.${activeCategory.slug}` as const)}
            </span>
          </>
        )}
      </nav>

      {/* Header */}
      <div className="page-hero flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2.5">
            {activeCategory && (
              <CategoryIcon category={activeCategory.slug} className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            )}
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {activeCategory ? t(`cat.${activeCategory.slug}` as const) : t('nav.allTools')}
            </h1>
          </div>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">{pageDescription}</p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            {activeCategory?.slug === 'ai' ? (
              <Server className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
            )}
            <span>
              {activeCategory
                ? activeCategory.processingNote
                : t('footer.localNote')}
            </span>
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder={t('dir.filterPlaceholder')}
            aria-label={t('dir.filterPlaceholder')}
            className="w-full min-h-[48px] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-10 pr-3 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>
      </div>

      {/* Interactive Category Tabs & Processing Mode Filter */}
      <div className="page-panel p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:flex-wrap">
          <button
            type="button"
            onClick={() => {
              setSavedOnly(false);
              onNavigate('/tools');
            }}
            className={`min-h-[44px] shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              !activeCategory && !savedOnly
                ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md shadow-indigo-500/20'
                : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400/70'
            }`}
          >
            <LayoutGrid className="mr-1.5 inline-block h-4 w-4" aria-hidden="true" />{t('dir.all')} ({TOOLS.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = TOOLS.filter((item) => item.category === cat.slug).length;
            const active = activeCategory?.slug === cat.slug && !savedOnly;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setSavedOnly(false);
                  onNavigate(`/tools/${cat.slug}`);
                }}
                className={`min-h-[44px] shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md shadow-indigo-500/20'
                    : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400/70'
                }`}
              >
                <CategoryIcon category={cat.slug} className="mr-1.5 inline-block h-4 w-4 -translate-y-px" />{t(`cat.${cat.slug}` as const)} ({count})
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSavedOnly((prev) => !prev)}
            className={`min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              savedOnly
                ? 'bg-blue-600 text-white shadow-xs'
                : 'border border-blue-200 dark:border-blue-800/70 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:border-blue-400'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            {t('dir.saved')} ({favorites.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 p-1">
            {(
              [
                { id: 'all', label: t('dir.modeAll') },
                { id: 'local', label: t('dir.modeLocal') },
                { id: 'server-ai', label: t('dir.modeAi') },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setModeFilter(opt.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  modeFilter === opt.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              {t('dir.showing')}{' '}
              <strong className="text-slate-800 dark:text-slate-200">{displayedTools.length}</strong>{' '}
              {displayedTools.length === 1 ? t('dir.toolSingular') : t('dir.toolPlural')}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                {t('dir.reset')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {displayedTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} onNavigate={onNavigate} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {savedOnly
              ? t('dir.emptySaved')
              : filterText.trim()
                ? t('dir.emptyQuery', { query: filterText })
                : t('dir.emptyDefault')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              {t('dir.resetFilters')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/tool/ai-task-discoverer')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
            >
              {t('hero.aiDiscover')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

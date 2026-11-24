import { useMemo, useState } from 'react';
import { Bookmark, ChevronRight, Lock, Search, Server } from 'lucide-react';
import { useSavedTools } from '../context/SavedToolsContext';
import { CATEGORIES, getCategoryBySlug } from '../data/categories';
import { TOOLS } from '../data/tools';
import { CategoryIcon } from '../components/CategoryIcon';
import { SeoHead } from '../components/SeoHead';
import { ToolCard } from '../components/ToolCard';
import { searchTools } from '../utils/search';

interface ToolsDirectoryPageProps {
  categorySlug?: string;
  onNavigate: (path: string) => void;
}

export function ToolsDirectoryPage({ categorySlug, onNavigate }: ToolsDirectoryPageProps) {
  const [filterText, setFilterText] = useState(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('q') || '';
  });
  const [savedOnly, setSavedOnly] = useState(false);
  const { favorites } = useSavedTools();
  const activeCategory = categorySlug ? getCategoryBySlug(categorySlug) : undefined;

  const displayedTools = useMemo(() => {
    const base = filterText.trim()
      ? searchTools(filterText, TOOLS.length).map((m) => m.tool)
      : TOOLS;
    const categoryFiltered = activeCategory ? base.filter((t) => t.category === activeCategory.slug) : base;
    if (savedOnly) {
      return categoryFiltered.filter((t) => favorites.includes(t.slug));
    }
    return categoryFiltered;
  }, [activeCategory, filterText, savedOnly, favorites]);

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

  const pageTitle = activeCategory ? `${activeCategory.name} – Tasklume` : 'All Free Online Tools – Tasklume';
  const pageDescription = activeCategory
    ? activeCategory.description
    : 'Browse all 30+ free browser-based PDF, image, text, calculator, developer, and optional AI tools on Tasklume.';
  const pagePath = activeCategory ? `/tools/${activeCategory.slug}` : '/tools';
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://tasklume.vercel.app';
  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
    { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${origin}/tools` },
    ...(activeCategory
      ? [{ '@type': 'ListItem', position: 3, name: activeCategory.name, item: `${origin}/tools/${activeCategory.slug}` }]
      : []),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title={pageTitle}
        description={pageDescription}
        path={pagePath}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: activeCategory ? activeCategory.name : 'All Tools',
            description: pageDescription,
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
          Home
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
          All Tools
        </a>
        {activeCategory && (
          <>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-semibold text-slate-900 dark:text-slate-100">{activeCategory.name}</span>
          </>
        )}
      </nav>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2.5">
            {activeCategory && (
              <CategoryIcon category={activeCategory.slug} className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            )}
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {activeCategory ? activeCategory.name : 'All Tools'}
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
                : 'All 30 core tools process data locally inside your browser; 5 optional AI helpers use server routes.'}
            </span>
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter tools..."
            aria-label="Filter tools in directory"
            className="w-full min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      {/* Interactive Category Tabs & Optional Cloud Sync */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:flex-wrap">
          <button
            type="button"
            onClick={() => {
              setSavedOnly(false);
              onNavigate('/tools');
            }}
            className={`min-h-[44px] shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              !activeCategory && !savedOnly
                ? 'bg-blue-600 text-white shadow-xs dark:bg-blue-600'
                : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400/70'
            }`}
          >
            All ({TOOLS.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = TOOLS.filter((t) => t.category === cat.slug).length;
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
                    ? 'bg-blue-600 text-white shadow-xs dark:bg-blue-600'
                    : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400/70'
                }`}
              >
                {cat.name} ({count})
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
            Saved ({favorites.length})
          </button>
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
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {savedOnly
              ? 'No saved tools yet. Open any tool and click Save to bookmark it locally in this browser.'
              : `No tools matched "${filterText}".`}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterText('');
              setSavedOnly(false);
            }}
            className="mt-3 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Reset filter
          </button>
        </div>
      )}
    </div>
  );
}

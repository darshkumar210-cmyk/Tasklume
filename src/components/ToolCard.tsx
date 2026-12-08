import { ArrowUpRight, Bookmark } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { useSavedTools } from '../context/SavedToolsContext';
import { ToolDefinition } from '../types/tasklume';
import { CategoryIcon } from './CategoryIcon';

interface ToolCardProps {
  tool: ToolDefinition;
  onNavigate: (path: string) => void;
}

export function ToolCard({ tool, onNavigate }: ToolCardProps) {
  const { t } = useI18n();
  const { favorites } = useSavedTools();
  const isSaved = favorites.includes(tool.slug);
  const href = `/tool/${tool.slug}`;

  return (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(href);
      }}
      className="group relative flex min-h-[196px] flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-[0_12px_32px_-25px_rgba(15,23,42,0.38)] transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-[0_28px_50px_-28px_rgba(79,70,229,0.34)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 via-blue-600 to-sky-500 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
      />
      <div>
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-cyan-50 text-indigo-600 ring-1 ring-indigo-100 transition duration-300 group-hover:scale-105 group-hover:from-indigo-600 group-hover:to-cyan-500 group-hover:text-white group-hover:ring-indigo-400 dark:from-indigo-950/60 dark:to-cyan-950/40 dark:text-cyan-300 dark:ring-slate-700">
              <CategoryIcon category={tool.category} className="h-4 w-4" />
            </span>
            <span className="truncate whitespace-nowrap">
              {t(`catShort.${tool.category}` as const)} ·{' '}
              {tool.processingMode === 'local' ? t('tool.cardBrowser') : t('tool.cardServerAi')}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {isSaved && (
              <Bookmark
                className="h-3.5 w-3.5 fill-blue-600 text-blue-600 dark:fill-blue-400 dark:text-blue-400"
                aria-label={t('tool.saved')}
              />
            )}
            <ArrowUpRight
              className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-indigo-600 dark:group-hover:text-cyan-300"
              aria-hidden="true"
            />
          </div>
        </div>

        <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50 group-hover:text-indigo-600 dark:group-hover:text-cyan-300 transition-colors">
          {tool.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
          {tool.shortDescription}
        </p>
      </div>
    </a>
  );
}

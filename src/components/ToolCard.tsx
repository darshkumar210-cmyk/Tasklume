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
      className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/95 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 hover:border-blue-500/70 dark:hover:border-blue-500/70 hover:shadow-[0_12px_28px_-12px_rgba(37,99,235,0.25)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 via-blue-600 to-sky-500 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
      />
      <div>
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/90 dark:bg-blue-950/55 text-blue-600 dark:text-blue-400 transition-colors group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 dark:group-hover:bg-blue-600 dark:group-hover:text-white">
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
              className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400"
              aria-hidden="true"
            />
          </div>
        </div>

        <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {tool.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
          {tool.shortDescription}
        </p>
      </div>
    </a>
  );
}

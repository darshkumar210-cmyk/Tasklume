interface AdPlacementProps {
  slotId: string;
  format?: 'horizontal' | 'rectangle' | 'in-article';
  enabled?: boolean;
  className?: string;
}

/**
 * Reusable AdSense-ready placement container.
 * Disabled by default until publisher verification and ad units are explicitly enabled.
 * Kept strictly separated from tool upload, download, and primary navigation controls.
 */
export function AdPlacement({
  slotId,
  format = 'horizontal',
  enabled = false,
  className = '',
}: AdPlacementProps) {
  if (!enabled) {
    return null;
  }

  const sizeClass =
    format === 'rectangle'
      ? 'min-h-[250px]'
      : format === 'in-article'
        ? 'min-h-[120px]'
        : 'min-h-[90px]';

  return (
    <aside
      aria-label="Sponsored placement"
      data-ad-slot={slotId}
      className={`my-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 text-center ${sizeClass} flex flex-col items-center justify-center ${className}`}
    >
      <span className="text-[11px] font-medium tracking-wide text-slate-400 dark:text-slate-500">
        Advertisement
      </span>
    </aside>
  );
}

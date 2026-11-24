import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { searchTools } from '../utils/search';
import { getCategoryBySlug } from '../data/categories';
import { CategoryIcon } from './CategoryIcon';

interface SmartSearchBarProps {
  onNavigate: (path: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  onSelectDone?: () => void;
}

const EXAMPLE_QUERIES = [
  'Compress my JPG',
  'Remove duplicate lines',
  'Calculate percentage',
  'Convert JSON to CSV',
  'Extract colors from an image',
];

export function SmartSearchBar({
  onNavigate,
  placeholder = 'What do you want to accomplish today?',
  autoFocus = false,
  onSelectDone,
}: SmartSearchBarProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => searchTools(query, 7), [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectTool = (slug: string) => {
    setOpen(false);
    setQuery('');
    onSelectDone?.();
    onNavigate(`/tool/${slug}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
    }

    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }

    if (matches.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % matches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + matches.length) % matches.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const picked = matches[activeIndex] || matches[0];
      if (picked) {
        selectTool(picked.tool.slug);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-4 h-5 w-5 text-blue-600 dark:text-blue-400"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Search Tasklume tools"
          aria-expanded={open}
          aria-autocomplete="list"
          className="w-full rounded-xl border border-slate-200/90 dark:border-slate-700/90 bg-white dark:bg-slate-900 py-3.5 pl-12 pr-14 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-[0_8px_30px_-10px_rgba(37,99,235,0.18)] focus:border-blue-600 dark:focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition-shadow"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-1.5 inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-3.5 hidden sm:inline-block rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-400 dark:text-slate-400">
            ⌘K
          </kbd>
        )}
      </div>

      {/* Quick suggestions when empty on hero */}
      {!query && (
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>Try:</span>
          {EXAMPLE_QUERIES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                setQuery(example);
                setOpen(true);
                inputRef.current?.focus();
              }}
              className="py-1.5 underline decoration-slate-300 dark:decoration-slate-700 underline-offset-4 hover:text-blue-600 dark:hover:text-blue-400 hover:decoration-blue-500 transition-colors whitespace-nowrap"
            >
              {example}
            </button>
          ))}
        </div>
      )}

      {/* Search Results Dropdown */}
      {open && query.trim().length > 0 && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl"
        >
          {matches.length > 0 ? (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[55vh] sm:max-h-96 overflow-y-auto">
              {matches.map((match, index) => {
                const cat = getCategoryBySlug(match.tool.category);
                const isActive = index === activeIndex;
                return (
                  <li key={match.tool.slug} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectTool(match.tool.slug)}
                      className={`flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors ${
                        isActive
                          ? 'bg-blue-50/90 dark:bg-blue-950/50'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-200/70 dark:border-blue-800/60 bg-blue-50/70 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                          <CategoryIcon category={match.tool.category} className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            <span className="truncate">{match.tool.name}</span>
                            <span className="text-xs font-normal text-slate-400">·</span>
                            <span className="text-xs font-normal text-slate-500 dark:text-slate-400 whitespace-nowrap">
                              {cat?.name}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-400">
                            {match.tool.shortDescription}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-4 py-6 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                No direct matches for "{query}"
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Try broader terms like "compress", "json", "date", or browse all 30+ tools.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSelectDone?.();
                  onNavigate('/tools');
                }}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Browse All Tools <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

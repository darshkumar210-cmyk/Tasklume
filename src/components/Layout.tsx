import React, { useEffect, useState } from 'react';
import { Home, LayoutGrid, Menu, MessageSquare, Moon, Search, Sun, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { SearchModal } from './SearchModal';
import { TasklumeLogo } from './TasklumeLogo';

interface LayoutProps {
  pathname: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

export function Layout({ pathname, onNavigate, children }: LayoutProps) {
  const [dark, setDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('tasklume-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('tasklume-theme', 'light');
    }
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const isActive = (target: string) => {
    if (target === '/') return pathname === '/';
    return pathname === target || pathname.startsWith(`${target}/`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 pb-16 md:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Top Bar: sticky on desktop; compact static header on phones so mobile bottom tab bar stays within 15% sticky budget */}
      <header className="relative md:sticky md:top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand mark & wordmark */}
          <a
            href="/"
            onClick={(e) => handleNavClick(e, '/')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
          >
            <TasklumeLogo size={28} />
            <span className="font-display">Tasklume</span>
          </a>

          {/* Zone 2: Primary navigation links */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6 text-sm font-medium">
            {[
              { label: 'Home', path: '/' },
              { label: 'All Tools', path: '/tools' },
              { label: 'Categories', path: '/#categories' },
              { label: 'Guides', path: '/guide' },
              { label: 'About', path: '/about' },
            ].map((item) => {
              const active = item.path === '/#categories' ? pathname.startsWith('/tools/') : isActive(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => handleNavClick(e, item.path)}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-blue-600 dark:hover:text-blue-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded ${
                    active
                      ? 'text-blue-600 dark:text-blue-400 underline decoration-blue-600/70 dark:decoration-blue-400/70 underline-offset-8'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Search, Theme Switcher, Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label="Open tool search"
              title="Search tools (⌘K)"
              className="inline-flex min-h-[44px] min-w-[44px] sm:min-w-0 sm:h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-900 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/70 dark:hover:border-blue-500/60 hover:bg-blue-50/40 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Search className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden lg:inline-block rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex min-h-[44px] min-w-[44px] sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-blue-500/70 dark:hover:border-blue-500/60 hover:bg-blue-50/50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {dark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              title={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-1"
          >
            {[
              { label: 'Home', path: '/' },
              { label: 'All Tools', path: '/tools' },
              { label: 'Categories', path: '/#categories' },
              { label: 'Guides', path: '/guide' },
              { label: 'About', path: '/about' },
              { label: 'Contact', path: '/contact' },
            ].map((item) => (
              <a
                key={item.path}
                href={item.path}
                aria-current={isActive(item.path) ? 'page' : undefined}
                onClick={(e) => handleNavClick(e, item.path)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1 focus:outline-none">
        {children}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <a
                href="/"
                onClick={(e) => handleNavClick(e, '/')}
                className="inline-flex items-center gap-2.5 font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                <TasklumeLogo size={24} />
                <span>Tasklume</span>
              </a>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Every task. One simple solution. Fast, browser-first utility tools built with privacy in mind.
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-100">
                Categories
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                {CATEGORIES.map((cat) => (
                  <li key={cat.slug}>
                    <a
                      href={`/tools/${cat.slug}`}
                      onClick={(e) => handleNavClick(e, `/tools/${cat.slug}`)}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {cat.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-100">
                Resources
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <a
                    href="/tools"
                    onClick={(e) => handleNavClick(e, '/tools')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    All Tools Directory
                  </a>
                </li>
                <li>
                  <a
                    href="/guide"
                    onClick={(e) => handleNavClick(e, '/guide')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    Helpful Guides
                  </a>
                </li>
                <li>
                  <a
                    href="/about"
                    onClick={(e) => handleNavClick(e, '/about')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    About
                  </a>
                </li>
                <li>
                  <a
                    href="/contact"
                    onClick={(e) => handleNavClick(e, '/contact')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-100">
                Legal &amp; Transparency
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <a
                    href="/privacy-policy"
                    onClick={(e) => handleNavClick(e, '/privacy-policy')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="/terms"
                    onClick={(e) => handleNavClick(e, '/terms')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    Terms
                  </a>
                </li>
                <li>
                  <a
                    href="/disclaimer"
                    onClick={(e) => handleNavClick(e, '/disclaimer')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    Disclaimer
                  </a>
                </li>
                <li>
                  <a
                    href="/cookies"
                    onClick={(e) => handleNavClick(e, '/cookies')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    Cookies
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6 text-xs text-slate-500 dark:text-slate-400">
            <p>© {new Date().getFullYear()} Tasklume. Every task. One simple solution.</p>
            <p>Core tools process files locally inside your browser.</p>
          </div>
        </div>
      </footer>

      {/* Fixed Phone Thumb-Zone Bottom Bar */}
      <nav
        aria-label="Phone quick navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/90 dark:border-slate-800/90 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-4 h-14 items-center">
          <a
            href="/"
            aria-current={pathname === '/' ? 'page' : undefined}
            onClick={(e) => handleNavClick(e, '/')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              pathname === '/'
                ? 'text-blue-600 dark:text-blue-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </a>
          <a
            href="/tools"
            aria-current={pathname.startsWith('/tools') || pathname.startsWith('/tool/') ? 'page' : undefined}
            onClick={(e) => handleNavClick(e, '/tools')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              pathname.startsWith('/tools') || pathname.startsWith('/tool/')
                ? 'text-blue-600 dark:text-blue-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span>Tools</span>
          </a>
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            aria-label="Search tools"
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              searchModalOpen
                ? 'text-blue-600 dark:text-blue-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Search</span>
          </button>
          <a
            href="/contact"
            aria-current={pathname === '/contact' ? 'page' : undefined}
            onClick={(e) => handleNavClick(e, '/contact')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              pathname === '/contact'
                ? 'text-blue-600 dark:text-blue-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>Contact</span>
          </a>
        </div>
      </nav>

      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        onNavigate={onNavigate}
      />
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { BookOpen, Globe, Home, Info, Layers, LayoutGrid, Menu, MessageSquare, Moon, Search, Sun, X } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { CATEGORIES } from '../data/categories';
import type { Locale } from '../i18n/translations';
import { SearchModal } from './SearchModal';
import { TasklumeLogo } from './TasklumeLogo';

interface LayoutProps {
  pathname: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

export function Layout({ pathname, onNavigate, children }: LayoutProps) {
  const { locale, setLocale, t, languages } = useI18n();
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
    <div className="tasklume-app min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 pb-16 md:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
      >
        {t('a11y.skipToContent')}
      </a>

      {/* Top Bar: sticky on desktop; compact static header on phones so mobile bottom tab bar stays within 15% sticky budget */}
      <header className="relative md:sticky md:top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#0b1020]/95 shadow-[0_8px_30px_-24px_rgba(15,23,42,0.4)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 sm:h-[76px] max-w-7xl items-center justify-between gap-2 sm:gap-6 px-4 sm:px-6">
          {/* Zone 1: Brand mark & wordmark */}
          <a
            href="/"
            aria-label="Tasklume home"
            title="Go to Tasklume home"
            onClick={(e) => handleNavClick(e, '/')}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
          >
            <TasklumeLogo size={28} />
            <span className="font-display">Tasklume</span>
          </a>

          {/* Zone 2: Primary navigation links */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-1.5 text-sm font-semibold dark:border-slate-800 dark:bg-slate-900/70">
            {[
              { label: t('nav.home'), path: '/', icon: Home },
              { label: t('nav.allTools'), path: '/tools', icon: LayoutGrid },
              { label: t('nav.categories'), path: '/#categories', icon: Layers },
              { label: t('nav.guides'), path: '/guide', icon: BookOpen },
              { label: t('nav.about'), path: '/about', icon: Info },
            ].map((item) => {
              const active = item.path === '/#categories' ? pathname.startsWith('/tools/') : isActive(item.path);
              const NavIcon = item.icon;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => handleNavClick(e, item.path)}
                  className={`whitespace-nowrap shrink-0 rounded-xl px-3.5 py-2.5 transition-all hover:text-indigo-700 dark:hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    active
                      ? 'bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-cyan-300 dark:ring-slate-700'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <NavIcon className="mr-1.5 inline-block h-4 w-4 -translate-y-px" aria-hidden="true" />
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Language Selector, Search, Theme Switcher, Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="inline-flex min-h-[44px] sm:min-h-0 sm:h-10 items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 sm:px-2.5 text-slate-600 dark:text-slate-300 hover:border-blue-500/70 dark:hover:border-blue-500/60 transition-colors shrink-0">
              <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mr-1" aria-hidden="true" />
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                aria-label={t('a11y.selectLanguage')}
                title={t('a11y.changeLanguage')}
                className="max-w-[66px] sm:max-w-none bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                {languages.map((lang) => (
                  <option
                    key={lang.code}
                    value={lang.code}
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    {lang.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              aria-label={t('nav.openSearch')}
              title={`${t('nav.search')} (⌘K)`}
              className="inline-flex min-h-[44px] min-w-[44px] sm:min-w-0 sm:h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-900 px-2.5 sm:px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/70 dark:hover:border-blue-500/60 hover:bg-blue-50/40 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Search className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span className="hidden sm:inline">{t('nav.search')}</span>
              <kbd className="hidden lg:inline-block rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={dark ? t('nav.switchToLight') : t('nav.switchToDark')}
              aria-pressed={!dark}
              title={dark ? t('nav.switchToLight') : t('nav.switchToDark')}
              className="inline-flex min-h-[44px] min-w-[44px] sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-indigo-200/80 dark:border-slate-700 bg-gradient-to-br from-white to-indigo-50 dark:from-slate-900 dark:to-slate-800 text-indigo-600 dark:text-cyan-300 shadow-sm hover:-translate-y-0.5 hover:border-indigo-400 dark:hover:border-cyan-700 hover:shadow-md transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {dark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
              title={mobileMenuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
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
              { label: t('nav.home'), path: '/', icon: Home },
              { label: t('nav.allTools'), path: '/tools', icon: LayoutGrid },
              { label: t('nav.categories'), path: '/#categories', icon: Layers },
              { label: t('nav.guides'), path: '/guide', icon: BookOpen },
              { label: t('nav.about'), path: '/about', icon: Info },
              { label: t('nav.contact'), path: '/contact', icon: MessageSquare },
            ].map((item) => {
              const NavIcon = item.icon;
              return (
              <a
                key={item.path}
                href={item.path}
                aria-current={isActive(item.path) ? 'page' : undefined}
                onClick={(e) => handleNavClick(e, item.path)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                <NavIcon className="mr-3 h-4 w-4 text-indigo-500 dark:text-cyan-300" aria-hidden="true" />
                {item.label}
              </a>
              );
            })}

            <div className="mt-2 flex items-center justify-between gap-3 border-t border-slate-200/80 dark:border-slate-800/80 px-3 pt-3 pb-1">
              <label
                htmlFor="mobile-lang-select"
                className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>{t('a11y.selectLanguage')}</span>
              </label>
              <select
                id="mobile-lang-select"
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-medium text-slate-800 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              >
                {languages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeLabel}
                  </option>
                ))}
              </select>
            </div>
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
                {t('footer.tagline')}
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-100">
                {t('footer.categories')}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                {CATEGORIES.map((cat) => (
                  <li key={cat.slug}>
                    <a
                      href={`/tools/${cat.slug}`}
                      onClick={(e) => handleNavClick(e, `/tools/${cat.slug}`)}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      {t(`cat.${cat.slug}` as const)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-100">
                {t('footer.resources')}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <a
                    href="/tools"
                    onClick={(e) => handleNavClick(e, '/tools')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {t('footer.allToolsDir')}
                  </a>
                </li>
                <li>
                  <a
                    href="/guide"
                    onClick={(e) => handleNavClick(e, '/guide')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {t('footer.helpfulGuides')}
                  </a>
                </li>
                <li>
                  <a
                    href="/about"
                    onClick={(e) => handleNavClick(e, '/about')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {t('nav.about')}
                  </a>
                </li>
                <li>
                  <a
                    href="/contact"
                    onClick={(e) => handleNavClick(e, '/contact')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {t('nav.contact')}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-100">
                {t('footer.legal')}
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <a
                    href="/privacy-policy"
                    onClick={(e) => handleNavClick(e, '/privacy-policy')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {t('footer.privacy')}
                  </a>
                </li>
                <li>
                  <a
                    href="/terms"
                    onClick={(e) => handleNavClick(e, '/terms')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {t('footer.terms')}
                  </a>
                </li>
                <li>
                  <a
                    href="/disclaimer"
                    onClick={(e) => handleNavClick(e, '/disclaimer')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {t('footer.disclaimer')}
                  </a>
                </li>
                <li>
                  <a
                    href="/cookies"
                    onClick={(e) => handleNavClick(e, '/cookies')}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {t('footer.cookies')}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6 text-xs text-slate-500 dark:text-slate-400">
            <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
            <p>{t('footer.localNote')}</p>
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
            <span>{t('nav.home')}</span>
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
            <span>{t('nav.tools')}</span>
          </a>
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            aria-label={t('nav.openSearch')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
              searchModalOpen
                ? 'text-blue-600 dark:text-blue-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{t('nav.search')}</span>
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
            <span>{t('nav.contact')}</span>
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

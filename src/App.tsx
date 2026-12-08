import { SeoHead } from './components/SeoHead';
import { Layout } from './components/Layout';
import { GuidesPage } from './pages/GuidesPage';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  ContactPage,
  CookiesPage,
  DisclaimerPage,
  PrivacyPolicyPage,
  TermsPage,
} from './pages/StaticPages';
import { ToolDetailPage } from './pages/ToolDetailPage';
import { ToolsDirectoryPage } from './pages/ToolsDirectoryPage';
import { useRouter } from './utils/router';

export default function App() {
  const { pathname, navigate } = useRouter();
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

  const renderRoute = () => {
    if (normalized === '/' || normalized === '') {
      return <HomePage onNavigate={navigate} />;
    }

    if (normalized === '/tools') {
      return <ToolsDirectoryPage onNavigate={navigate} />;
    }

    if (normalized.startsWith('/tools/')) {
      const catSlug = normalized.slice('/tools/'.length);
      return <ToolsDirectoryPage categorySlug={catSlug} onNavigate={navigate} />;
    }

    if (normalized.startsWith('/tool/')) {
      const toolSlug = normalized.slice('/tool/'.length);
      return <ToolDetailPage slug={toolSlug} onNavigate={navigate} />;
    }

    if (normalized === '/guide') {
      return <GuidesPage onNavigate={navigate} />;
    }

    if (normalized.startsWith('/guide/')) {
      const guideSlug = normalized.slice('/guide/'.length);
      return <GuidesPage slug={guideSlug} onNavigate={navigate} />;
    }

    if (normalized === '/about') return <AboutPage onNavigate={navigate} />;
    if (normalized === '/contact') return <ContactPage onNavigate={navigate} />;
    if (normalized === '/privacy-policy') return <PrivacyPolicyPage onNavigate={navigate} />;
    if (normalized === '/terms') return <TermsPage onNavigate={navigate} />;
    if (normalized === '/disclaimer') return <DisclaimerPage onNavigate={navigate} />;
    if (normalized === '/cookies') return <CookiesPage onNavigate={navigate} />;

    return (
      <div className="page-panel mx-auto max-w-3xl px-6 sm:px-10 py-16 sm:py-20 text-center space-y-5">
        <SeoHead
          title="Page Not Found – Tasklume"
          description="The requested Tasklume page could not be found."
          path={normalized}
          noIndex
        />
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Page not found</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          The page you requested does not exist. Explore Tasklume’s full catalog of free tools below.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-slate-200"
          >
            Go Home
          </button>
          <button
            type="button"
            onClick={() => navigate('/tools')}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Browse All Tools
          </button>
        </div>
      </div>
    );
  };

  return (
    <Layout pathname={normalized} onNavigate={navigate}>
      {renderRoute()}
    </Layout>
  );
}

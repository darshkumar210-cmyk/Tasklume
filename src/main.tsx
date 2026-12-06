import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { I18nProvider } from './context/I18nContext.tsx';
import { SavedToolsProvider } from './context/SavedToolsContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <I18nProvider>
      <SavedToolsProvider>
        <App />
      </SavedToolsProvider>
    </I18nProvider>
  </ErrorBoundary>,
);

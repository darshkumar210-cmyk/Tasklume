import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { SavedToolsProvider } from './context/SavedToolsContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <SavedToolsProvider>
      <App />
    </SavedToolsProvider>
  </ErrorBoundary>,
);

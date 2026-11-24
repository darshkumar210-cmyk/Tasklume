import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'tasklume-saved-tools';

interface SavedToolsContextValue {
  favorites: string[];
  toggleFavorite: (toolSlug: string) => boolean;
}

const SavedToolsContext = createContext<SavedToolsContextValue | null>(null);

function readSavedTools(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is string =>
        typeof item === 'string' && /^[a-z0-9-]+$/.test(item) && item.length >= 2 && item.length <= 120,
    );
  } catch {
    return [];
  }
}

export function SavedToolsProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => readSavedTools());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [favorites]);

  const toggleFavorite = useCallback((toolSlug: string): boolean => {
    const cleanSlug = toolSlug.trim().toLowerCase().slice(0, 120);
    if (!/^[a-z0-9-]+$/.test(cleanSlug)) return false;

    let nextSaved = false;
    setFavorites((prev) => {
      const exists = prev.includes(cleanSlug);
      if (exists) {
        nextSaved = false;
        return prev.filter((slug) => slug !== cleanSlug);
      }
      nextSaved = true;
      return [...prev, cleanSlug];
    });
    return nextSaved;
  }, []);

  return (
    <SavedToolsContext.Provider value={{ favorites, toggleFavorite }}>
      {children}
    </SavedToolsContext.Provider>
  );
}

export function useSavedTools(): SavedToolsContextValue {
  const ctx = useContext(SavedToolsContext);
  if (!ctx) {
    throw new Error('useSavedTools must be used inside SavedToolsProvider');
  }
  return ctx;
}

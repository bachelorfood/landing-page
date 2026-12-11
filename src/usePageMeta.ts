import { useEffect } from 'react';

/**
 * Sets document.title (and optionally the meta description) while a page is
 * mounted, and restores the previous values when it unmounts so they don't
 * leak onto the next route.
 */
export default function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    const prevTitle = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const prevDesc = meta?.getAttribute('content') ?? null;

    document.title = title;
    if (description && meta) meta.setAttribute('content', description);

    return () => {
      document.title = prevTitle;
      if (description && meta && prevDesc !== null) meta.setAttribute('content', prevDesc);
    };
  }, [title, description]);
}

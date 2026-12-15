import { useCallback, useEffect, useMemo, useState } from 'react';

const WISHLIST_STORAGE_KEY = 'bookgrid-wishlist';

function readStoredWishlist(): number[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((id): id is number => typeof id === 'number' && Number.isFinite(id));
    }
  } catch {
    return [];
  }
  return [];
}

export function useWishlist() {
  const [savedIds, setSavedIds] = useState<number[]>(readStoredWishlist);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      /* localStorage unavailable */
    }
  }, [savedIds]);

  const wishlistSet = useMemo(() => new Set(savedIds), [savedIds]);

  const isWishlisted = useCallback(
    (bookId: number) => wishlistSet.has(bookId),
    [wishlistSet],
  );

  const toggleWishlist = useCallback((bookId: number) => {
    setSavedIds((prev) =>
      prev.includes(bookId) ? prev.filter((id) => id !== bookId) : [...prev, bookId],
    );
  }, []);

  return {
    wishlistSet,
    wishlistCount: savedIds.length,
    isWishlisted,
    toggleWishlist,
  };
}

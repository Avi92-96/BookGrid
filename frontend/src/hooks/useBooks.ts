import { useCallback, useEffect, useState } from 'react';
import type { SortOption } from '../components/FilterBar';
import { fetchBooks } from '../api/bookApi';
import type { Book } from '../types';

export function filterAndSortBooks(
  books: Book[],
  category: string,
  inStockOnly: boolean,
  savedOnly: boolean,
  ebookOnly: boolean,
  wishlistSet: Set<number>,
  searchQuery: string,
  sortBy: SortOption,
): Book[] {
  const query = searchQuery.trim().toLowerCase();
  const list = books.filter((book) => {
    if (category !== 'All' && book.category !== category) return false;
    if (inStockOnly && book.stock <= 0) return false;
    if (savedOnly && !wishlistSet.has(book.id)) return false;
    if (ebookOnly && !book.ebookAvailable) return false;
    if (!query) return true;
    return (
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      book.category.toLowerCase().includes(query)
    );
  });

  if (sortBy === 'title-asc') return [...list].sort((a, b) => a.title.localeCompare(b.title));
  if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
  if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
  if (sortBy === 'stock-desc') return [...list].sort((a, b) => b.stock - a.stock);
  return list;
}

export function useBooks(onCatalogLoaded?: (books: Book[]) => void) {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applyCatalog = useCallback(
    (data: Book[]) => {
      setBooks(data);
      onCatalogLoaded?.(data);
      setError(null);
      setIsLoading(false);
    },
    [onCatalogLoaded],
  );

  const refreshBooks = useCallback(async () => {
    try {
      const data = await fetchBooks();
      applyCatalog(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch books.');
      setIsLoading(false);
    }
  }, [applyCatalog]);

  useEffect(() => {
    const controller = new AbortController();
    fetchBooks(controller.signal)
      .then(applyCatalog)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to fetch books.');
        setIsLoading(false);
      });
    return () => controller.abort();
  }, [applyCatalog]);

  const retryFetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    void refreshBooks();
  }, [refreshBooks]);

  return { books, isLoading, error, refreshBooks, retryFetch };
}

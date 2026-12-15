import { useMemo, useState } from 'react';
import type { SortOption } from '../components/FilterBar';
import { filterAndSortBooks } from './useBooks';
import type { Book } from '../types';

export function useBookFilters(books: Book[], wishlistSet: Set<number>) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [ebookOnly, setEbookOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const categories = useMemo(
    () => Array.from(new Set(books.map((b) => b.category).filter(Boolean))).sort(),
    [books],
  );
  const activeCategory =
    selectedCategory === 'All' || categories.includes(selectedCategory)
      ? selectedCategory
      : 'All';

  const savedCount = useMemo(
    () => books.filter((b) => wishlistSet.has(b.id)).length,
    [books, wishlistSet],
  );

  const filteredBooks = useMemo(
    () =>
      filterAndSortBooks(
        books, activeCategory, inStockOnly, savedOnly, ebookOnly,
        wishlistSet, searchQuery, sortBy,
      ),
    [books, activeCategory, inStockOnly, savedOnly, ebookOnly, wishlistSet, searchQuery, sortBy],
  );

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setInStockOnly(false);
    setSavedOnly(false);
    setEbookOnly(false);
    setSortBy('newest');
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || activeCategory !== 'All' || inStockOnly || savedOnly || ebookOnly;

  return {
    searchQuery, setSearchQuery,
    categories, activeCategory, setSelectedCategory,
    inStockOnly, setInStockOnly,
    savedOnly, savedCount, setSavedOnly,
    ebookOnly, setEbookOnly,
    sortBy, setSortBy,
    filteredBooks, resetFilters, hasActiveFilters,
  };
}

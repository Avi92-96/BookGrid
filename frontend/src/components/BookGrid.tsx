import type { Book } from '../types';
import { BookCard } from './BookCard';

interface BookGridProps {
  books: Book[];
  cartQuantities: Record<number, number>;
  wishlistSet: Set<number>;
  isLoading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  isAdmin: boolean;
  onSelectBook: (book: Book) => void;
  onToggleWishlist: (bookId: number) => void;
  onAddToCart: (book: Book) => void;
  onEditBook: (book: Book) => void;
  onBookDeleted: () => Promise<void> | void;
  onResetFilters: () => void;
  onOpenAddBook: () => void;
  onRetry: () => void;
}

export function BookGrid({
  books,
  cartQuantities,
  wishlistSet,
  isLoading,
  error,
  hasActiveFilters,
  isAdmin,
  onSelectBook,
  onToggleWishlist,
  onAddToCart,
  onEditBook,
  onBookDeleted,
  onResetFilters,
  onOpenAddBook,
  onRetry,
}: BookGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.03]"
          >
            <div className="aspect-[2/3] w-full rounded-xl bg-slate-200 dark:bg-white/10" />
            <div className="mt-4 h-4 w-3/4 rounded bg-slate-200 dark:bg-white/10" />
            <div className="mt-2 h-3 w-1/2 rounded bg-slate-200 dark:bg-white/10" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-500/20 dark:bg-rose-950/30">
        <h2 className="text-base font-bold text-rose-900 dark:text-rose-200">
          Unable to load books
        </h2>
        <p className="mt-1 text-sm text-rose-700 dark:text-rose-300">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center dark:border-white/10 dark:bg-white/[0.03] dark:backdrop-blur-sm">
        <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
          {hasActiveFilters ? 'No matching books found' : 'Your catalog is empty'}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          {hasActiveFilters
            ? 'Try clearing your search or category filters.'
            : isAdmin
              ? 'Add your first book to get started with BookGrid.'
              : 'Check back soon for new arrivals.'}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10"
            >
              Reset Filters
            </button>
          ) : (
            isAdmin && (
              <button
                type="button"
                onClick={onOpenAddBook}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500"
              >
                + Add Book
              </button>
            )
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {books.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          cartQuantity={cartQuantities[book.id] ?? 0}
          isAdmin={isAdmin}
          isWishlisted={wishlistSet.has(book.id)}
          onSelectBook={onSelectBook}
          onToggleWishlist={onToggleWishlist}
          onAddToCart={onAddToCart}
          onEditBook={onEditBook}
          onBookDeleted={onBookDeleted}
        />
      ))}
    </div>
  );
}

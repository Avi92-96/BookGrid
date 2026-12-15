import { useState, type MouseEvent } from 'react';
import { getEbookPrice } from '../hooks/useCart';
import { deleteBook } from '../api/bookApi';
import type { Book } from '../types';
import { formatCurrency } from '../utils/format';
import { BookCover } from './BookCover';

interface BookCardProps {
  book: Book;
  cartQuantity: number;
  isAdmin: boolean;
  isWishlisted: boolean;
  onSelectBook: (book: Book) => void;
  onToggleWishlist: (bookId: number) => void;
  onAddToCart: (book: Book) => void;
  onEditBook: (book: Book) => void;
  onBookDeleted: () => Promise<void> | void;
}

export function BookCard({
  book,
  cartQuantity,
  isAdmin,
  isWishlisted,
  onSelectBook,
  onToggleWishlist,
  onAddToCart,
  onEditBook,
  onBookDeleted,
}: BookCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const availableStock = Math.max(0, book.stock - cartQuantity);
  const isOutOfStock = availableStock <= 0;
  const isAddDisabled = cartQuantity >= book.stock;

  const handleDelete = async (e: MouseEvent) => {
    e.stopPropagation();
    if (isDeleting) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteBook(book.id);
      await onBookDeleted();
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete book.');
      setIsDeleting(false);
    }
  };

  return (
    <article
      onClick={() => onSelectBook(book)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectBook(book);
        }
      }}
      className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-[0_0_30px_rgba(37,99,235,0.15)] focus:outline-none focus:ring-2 focus:ring-blue-500/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-blue-500/40 dark:hover:shadow-[0_0_30px_rgba(37,99,235,0.15)]"
    >
      <div>
        <div className="relative">
          <BookCover
            title={book.title}
            author={book.author}
            coverImageUrl={book.coverImageUrl}
            compact
          />

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(book.id);
            }}
            aria-label={isWishlisted ? `Remove ${book.title} from wishlist` : `Save ${book.title} to wishlist`}
            title={isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
            className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition ${
              isWishlisted
                ? 'border-rose-400/60 bg-rose-500/90 text-white shadow-sm'
                : 'border-white/20 bg-black/45 text-white/85 hover:bg-black/65 hover:text-white'
            }`}
          >
            <svg viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.9} className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
            </svg>
          </button>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-blue-300">
              {book.category}
            </span>
            {book.ebookAvailable && (
              <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">
                E-Book
              </span>
            )}
          </div>

          {isOutOfStock ? (
            <span className="rounded-md bg-rose-100/80 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              Out of Stock
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              {availableStock} in stock
            </span>
          )}
        </div>

        <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug tracking-tight text-[#0F172A] dark:text-white">
          {book.title}
        </h3>
        <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-zinc-400">
          by {book.author}
        </p>

        {isAdmin && (
          <div className="mt-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEditBook(book);
              }}
              disabled={isDeleting}
              aria-label={`Edit ${book.title}`}
              className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] transition hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10 disabled:opacity-50"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              aria-label={`Delete ${book.title}`}
              className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20 disabled:opacity-50"
            >
              {isDeleting ? '...' : 'Delete'}
            </button>
          </div>
        )}

        {cartQuantity > 0 && (
          <p className="mt-2 inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
            {cartQuantity} in cart
          </p>
        )}
        {deleteError && (
          <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{deleteError}</p>
        )}
      </div>

      <div className="mt-4 space-y-2.5 border-t border-slate-200 pt-3.5 dark:border-white/10">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              Price
            </span>
            {book.ebookAvailable && (
              <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                E-Book {formatCurrency(getEbookPrice(book))}
              </p>
            )}
          </div>
          <span className="text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            {formatCurrency(book.price)}
          </span>
        </div>

        {book.stock <= 0 && isAdmin ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEditBook(book);
            }}
            className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
          >
            Restock Book
          </button>
        ) : (
          <button
            type="button"
            disabled={isAddDisabled || isDeleting}
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(book);
            }}
            className="w-full rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none dark:disabled:bg-white/5 dark:disabled:text-zinc-500"
          >
            {book.stock <= 0
              ? 'Out of Stock'
              : isAddDisabled
                ? 'Max in Cart'
                : 'Add to Cart'}
          </button>
        )}
      </div>
    </article>
  );
}

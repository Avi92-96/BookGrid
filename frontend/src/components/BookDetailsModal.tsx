import { useEffect, useState } from 'react';
import { getEbookPrice } from '../hooks/useCart';
import { fetchBookReviews } from '../api/bookApi';
import type { Book, BookFormat, Review } from '../types';
import { formatReadingTime } from '../utils/bookTheme';
import { formatCurrency } from '../utils/format';
import { BookCover } from './BookCover';
import { BookReviewsPanel } from './BookReviewsPanel';

interface BookDetailsModalProps {
  book: Book;
  cartQuantity: number;
  isWishlisted: boolean;
  defaultReviewerName?: string;
  onClose: () => void;
  onAddToCart: (book: Book, format: BookFormat) => void;
  onToggleWishlist: (bookId: number) => void;
}

export function BookDetailsModal({
  book,
  cartQuantity,
  isWishlisted,
  defaultReviewerName,
  onClose,
  onAddToCart,
  onToggleWishlist,
}: BookDetailsModalProps) {
  const [selectedFormat, setSelectedFormat] = useState<BookFormat>('paperback');
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews'>('overview');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const controller = new AbortController();
    fetchBookReviews(book.id, controller.signal)
      .then((data) => {
        setReviews(data);
        setReviewsError(null);
        setIsLoadingReviews(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setReviewsError(err instanceof Error ? err.message : 'Failed to load reviews.');
        setIsLoadingReviews(false);
      });
    return () => controller.abort();
  }, [book.id]);

  const ebookAvailable = Boolean(book.ebookAvailable);
  const activeFormat: BookFormat = selectedFormat === 'ebook' && ebookAvailable ? 'ebook' : 'paperback';
  const ebookPrice = getEbookPrice(book);
  const displayPrice = activeFormat === 'ebook' ? ebookPrice : book.price;
  const availableStock = Math.max(0, book.stock - cartQuantity);
  const isAddDisabled = activeFormat === 'paperback' && cartQuantity >= book.stock;
  const pageCount = book.pageCount && book.pageCount > 0 ? book.pageCount : 320;
  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="details-modal-title">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-xs" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-[#0F172A] shadow-[0_0_50px_rgba(37,99,235,0.22)] dark:border-white/10 dark:bg-[#0B0F1A]/95 dark:text-white dark:backdrop-blur-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close book details"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
            <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
          </svg>
        </button>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-[210px_1fr]">
          <div className="mx-auto w-44 md:w-full">
            <BookCover title={book.title} author={book.author} coverImageUrl={book.coverImageUrl} />
          </div>

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-blue-300">
                {book.category}
              </span>
              {availableStock <= 0 ? (
                <span className="rounded-md bg-rose-100/80 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                  Out of Stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  {availableStock} in stock
                </span>
              )}
            </div>

            <h2 id="details-modal-title" className="mt-3 text-2xl font-extrabold tracking-tight">
              {book.title}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-slate-500 dark:text-zinc-400">
              by {book.author}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Length</p>
                <p className="mt-0.5 text-xs font-bold">{pageCount} pages</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Read Time</p>
                <p className="mt-0.5 text-xs font-bold">{formatReadingTime(pageCount)}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Rating</p>
                <p className="mt-0.5 text-xs font-bold">
                  {averageRating ? `${averageRating} ★ (${reviews.length})` : 'No ratings'}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedFormat('paperback')}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  activeFormat === 'paperback'
                    ? 'border-blue-500 bg-blue-50 text-blue-900 dark:border-blue-500/60 dark:bg-blue-500/15 dark:text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/5'
                }`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-wide">Paperback</p>
                <p className="mt-0.5 text-sm font-bold">{formatCurrency(book.price)}</p>
              </button>

              {ebookAvailable && (
                <button
                  type="button"
                  onClick={() => setSelectedFormat('ebook')}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    activeFormat === 'ebook'
                      ? 'border-blue-500 bg-blue-50 text-blue-900 dark:border-blue-500/60 dark:bg-blue-500/15 dark:text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/5'
                  }`}
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wide">E-Book</p>
                  <p className="mt-0.5 text-sm font-bold">{formatCurrency(ebookPrice)}</p>
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-2xl font-extrabold">{formatCurrency(displayPrice)}</span>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  {activeFormat === 'ebook' ? 'Instant E-Book delivery' : 'Paperback edition'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(book.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    isWishlisted
                      ? 'border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-300'
                      : 'border-slate-200 bg-white text-[#0F172A] hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10'
                  }`}
                >
                  <svg viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.9} className="h-4 w-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                  </svg>
                  {isWishlisted ? 'Saved' : 'Wishlist'}
                </button>
                <button
                  type="button"
                  disabled={isAddDisabled}
                  onClick={() => onAddToCart(book, activeFormat)}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none dark:disabled:bg-white/5 dark:disabled:text-zinc-500"
                >
                  {activeFormat === 'paperback' && book.stock <= 0
                    ? 'Out of Stock'
                    : isAddDisabled
                      ? 'Max in Cart'
                      : `Add ${activeFormat === 'ebook' ? 'E-Book' : 'to Cart'}`}
                </button>
              </div>
            </div>

            <div className="mt-5 flex gap-2 border-b border-slate-200 pb-2 dark:border-white/10">
              {(['overview', 'reviews'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    activeTab === tab
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-white'
                  }`}
                >
                  {tab === 'reviews' ? `Reviews (${reviews.length})` : 'Overview'}
                </button>
              ))}
            </div>

            <div className="mt-4">
              {activeTab === 'overview' ? (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                    {book.description || `${book.title} by ${book.author} (${book.category}).`}
                  </p>
                  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 dark:border-white/10 dark:bg-white/[0.03]">
                    <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      <span>Look Inside</span>
                      <span className="text-slate-400 dark:text-zinc-500">Page 1 of {pageCount}</span>
                    </div>
                    <p className="font-serif text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                      {book.title} — {book.author}. {pageCount} pages ({book.category}). Full print and digital editions available for immediate dispatch.
                    </p>
                  </div>
                </div>
              ) : (
                <BookReviewsPanel
                  bookId={book.id}
                  reviews={reviews}
                  isLoading={isLoadingReviews}
                  loadError={reviewsError}
                  defaultReviewerName={defaultReviewerName}
                  onReviewAdded={(created) => setReviews((prev) => [created, ...prev])}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

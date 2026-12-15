import { useEffect } from 'react';
import type { CartItem } from '../types';
import { formatCurrency } from '../utils/format';
import { BookCover } from './BookCover';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  isSignedIn: boolean;
  onClose: () => void;
  onIncreaseQuantity: (key: string) => void;
  onDecreaseQuantity: (key: string) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  isSignedIn,
  onClose,
  onIncreaseQuantity,
  onDecreaseQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white text-[#0F172A] shadow-2xl dark:border-white/10 dark:bg-[#0B0D14]/95 dark:text-white dark:backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-white/10">
          <div>
            <h2 className="text-lg font-bold">Shopping Cart</h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {totalItems} {totalItems === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-sm font-semibold">Your cart is empty</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">Add books from the catalog to check out.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-white/10">
              {items.map(({ key, book, format, unitPrice, quantity }) => (
                <li key={key} className="py-4 first:pt-0">
                  <div className="flex items-start gap-3">
                    <BookCover title={book.title} author={book.author} coverImageUrl={book.coverImageUrl} thumbnail className="!w-10 shrink-0 !rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="truncate text-sm font-semibold">{book.title}</h3>
                        <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-blue-300">
                          {format === 'ebook' ? 'E-Book' : 'Paperback'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">by {book.author}</p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-zinc-300">
                        {formatCurrency(unitPrice)} each
                        {format === 'paperback' ? ` · ${book.stock - quantity} left` : ' · Instant delivery'}
                      </p>
                    </div>
                    <span className="text-sm font-bold">{formatCurrency(unitPrice * quantity)}</span>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-white/5">
                      <button type="button" onClick={() => onDecreaseQuantity(key)} aria-label={`Decrease quantity of ${book.title}`} className="px-2.5 py-1 text-sm font-semibold transition hover:bg-slate-200 dark:hover:bg-white/10">-</button>
                      <span className="min-w-8 px-2 text-center text-sm font-medium">{quantity}</span>
                      <button type="button" onClick={() => onIncreaseQuantity(key)} disabled={format === 'paperback' && quantity >= book.stock} aria-label={`Increase quantity of ${book.title}`} className="px-2.5 py-1 text-sm font-semibold transition hover:bg-slate-200 dark:hover:bg-white/10 disabled:opacity-40">+</button>
                    </div>
                    <button type="button" onClick={() => onRemoveItem(key)} className="text-xs font-medium text-rose-600 transition hover:underline dark:text-rose-400">
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-[#F8FAFC] px-5 py-4 dark:border-white/10 dark:bg-white/[0.02]">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600 dark:text-zinc-400">Order Total</span>
              <span className="text-xl font-extrabold text-blue-600 dark:text-blue-400">{formatCurrency(totalPrice)}</span>
            </div>
            <div className="flex flex-col gap-2">
              {!isSignedIn && (
                <p className="text-center text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                  Sign in required at checkout
                </p>
              )}
              <button type="button" onClick={onProceedToCheckout} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500">
                Proceed to Checkout
              </button>
              <button type="button" onClick={onClearCart} className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10">
                Clear Cart
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

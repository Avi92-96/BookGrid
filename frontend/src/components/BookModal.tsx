import { useEffect, useState, type FormEvent } from 'react';
import { addBook, updateBook } from '../api/bookApi';
import type { Book } from '../types';

interface BookModalProps {
  bookToEdit?: Book | null;
  onClose: () => void;
  onSaved: (mode: 'added' | 'updated') => Promise<void> | void;
}

const QUICK_CATEGORIES = ['Programming', 'Self-Help', 'Fiction', 'Finance', 'Science', 'History', 'Classics'];

export function BookModal({ bookToEdit, onClose, onSaved }: BookModalProps) {
  const isEditing = Boolean(bookToEdit);
  const [form, setForm] = useState({
    title: bookToEdit?.title ?? '',
    author: bookToEdit?.author ?? '',
    category: bookToEdit?.category ?? '',
    price: bookToEdit ? String(bookToEdit.price) : '',
    stock: bookToEdit ? String(bookToEdit.stock) : '',
    coverImageUrl: bookToEdit?.coverImageUrl ?? '',
    pageCount: bookToEdit?.pageCount ? String(bookToEdit.pageCount) : '',
    description: bookToEdit?.description ?? '',
    ebookAvailable: bookToEdit?.ebookAvailable ?? true,
    ebookPrice: bookToEdit?.ebookPrice ? String(bookToEdit.ebookPrice) : '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSubmitting, onClose]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const title = form.title.trim();
    const author = form.author.trim();
    const category = form.category.trim();
    const price = Number(form.price);
    const stock = Number(form.stock);
    const parsedPages = form.pageCount.trim() ? Number(form.pageCount) : null;
    const parsedEbookPrice = form.ebookPrice.trim()
      ? Number(form.ebookPrice)
      : Math.round(price * 0.6);

    if (!title || !author || !category) {
      setError('Title, author, and category are required.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError('Price must be greater than ₹0.');
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setError('Stock must be a whole number of 0 or more.');
      return;
    }
    if (parsedPages !== null && (!Number.isInteger(parsedPages) || parsedPages <= 0)) {
      setError('Page count must be a positive whole number.');
      return;
    }

    const payload = {
      title,
      author,
      category,
      price,
      stock,
      coverImageUrl: form.coverImageUrl.trim() || null,
      pageCount: parsedPages,
      description: form.description.trim() || null,
      ebookAvailable: form.ebookAvailable,
      ebookPrice: form.ebookAvailable ? parsedEbookPrice : null,
    };

    setIsSubmitting(true);
    try {
      if (bookToEdit) {
        await updateBook(bookToEdit.id, payload);
        await onSaved('updated');
      } else {
        await addBook(payload);
        await onSaved('added');
      }
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save book.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:border-white/10 dark:bg-white/[0.04] dark:text-white';
  const labelClass = 'block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="book-modal-title">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={() => !isSubmitting && onClose()} aria-hidden="true" />
      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-[#0F172A] shadow-2xl dark:border-white/10 dark:bg-[#0B0D14]/95 dark:text-white dark:backdrop-blur-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 id="book-modal-title" className="text-lg font-bold">
              {isEditing ? 'Edit / Restock Book' : 'Add New Book'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {isEditing ? 'Update details, cover, or stock.' : 'Add a new title to your PostgreSQL catalog.'}
            </p>
          </div>
          <button type="button" onClick={() => !isSubmitting && onClose()} disabled={isSubmitting} aria-label="Close modal" className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white">
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="book-title" className={labelClass}>Title</label>
            <input id="book-title" type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Clean Code" className={inputClass} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="book-author" className={labelClass}>Author</label>
              <input id="book-author" type="text" required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="e.g. Robert C. Martin" className={inputClass} />
            </div>
            <div>
              <label htmlFor="book-pages" className={labelClass}>Page Count</label>
              <input id="book-pages" type="number" min="1" step="1" value={form.pageCount} onChange={(e) => setForm({ ...form, pageCount: e.target.value })} placeholder="328" className={inputClass} />
            </div>
          </div>

          <div>
            <label htmlFor="book-category" className={labelClass}>Category</label>
            <input id="book-category" type="text" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Programming" className={inputClass} />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {QUICK_CATEGORIES.map((cat) => (
                <button key={cat} type="button" onClick={() => setForm({ ...form, category: cat })} className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-blue-400 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:border-blue-500/40 dark:hover:text-blue-300">
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="book-price" className={labelClass}>Price (₹)</label>
              <input id="book-price" type="number" required min="0.01" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="499" className={inputClass} />
            </div>
            <div>
              <label htmlFor="book-stock" className={labelClass}>Stock</label>
              <input id="book-stock" type="number" required min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="10" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-2 pt-4 text-xs font-medium text-slate-600 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={form.ebookAvailable}
                onChange={(e) => setForm({ ...form, ebookAvailable: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 accent-blue-600 dark:border-white/20 dark:bg-white/5"
              />
              E-Book Available
            </label>
            {form.ebookAvailable && (
              <div>
                <label htmlFor="book-ebook-price" className={labelClass}>E-Book Price (₹)</label>
                <input id="book-ebook-price" type="number" min="1" step="0.01" value={form.ebookPrice} onChange={(e) => setForm({ ...form, ebookPrice: e.target.value })} placeholder="Auto 60%" className={inputClass} />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="book-cover" className={labelClass}>Cover Image URL</label>
            <input id="book-cover" type="url" value={form.coverImageUrl} onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })} placeholder="https://covers.openlibrary.org/b/isbn/...-L.jpg" className={inputClass} />
          </div>

          <div>
            <label htmlFor="book-description" className={labelClass}>Description</label>
            <textarea id="book-description" rows={3} maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Concise book synopsis..." className={inputClass} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10 disabled:opacity-50">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60">
              {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

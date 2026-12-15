import type { Book } from '../types';
import { formatCurrency } from '../utils/format';

interface HeroProps {
  books: Book[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  isAdmin: boolean;
}

export function Hero({ books, searchQuery, onSearchChange, isAdmin }: HeroProps) {
  const inStockCount = books.filter((b) => b.stock > 0).length;
  const outOfStockCount = books.length - inStockCount;
  const stockValue = books.reduce((sum, b) => sum + b.price * b.stock, 0);

  return (
    <section className="mx-auto max-w-3xl py-4 text-center sm:py-6">
      <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-700 shadow-xs dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:backdrop-blur-md">
        <span
          className="h-1.5 w-1.5 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.65)] dark:bg-blue-400 dark:shadow-[0_0_8px_rgba(96,165,250,0.8)]"
          aria-hidden="true"
        />
        Independent Digital Bookstore
      </span>

      <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl lg:text-5xl dark:text-white">
        {isAdmin ? 'Catalog Inventory' : 'Read Something Worth Keeping'}
      </h2>

      <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base dark:text-zinc-400">
        {isAdmin
          ? 'Manage titles, update stock levels, and track inventory value in ₹.'
          : 'Browse 30+ titles across programming, fiction, self-help, finance, science, history, and classics — priced in ₹.'}
      </p>

      <div className="relative mx-auto mt-6 max-w-xl">
        <label htmlFor="hero-book-search" className="sr-only">
          Search books
        </label>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-400"
        >
          <path
            fillRule="evenodd"
            d="M9 3.5a5.5 5.5 0 1 0 3.473 9.766l3.63 3.63a.75.75 0 1 0 1.06-1.06l-3.63-3.63A5.5 5.5 0 0 0 9 3.5ZM5 9a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z"
            clipRule="evenodd"
          />
        </svg>
        <input
          id="hero-book-search"
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by title, author, or category..."
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-[#0F172A] shadow-sm placeholder:text-slate-400 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-zinc-500 dark:backdrop-blur-md dark:shadow-[0_0_30px_rgba(37,99,235,0.12)] dark:focus:border-blue-500/60 dark:focus:shadow-[0_0_35px_rgba(37,99,235,0.25)]"
        />
      </div>

      {isAdmin && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left dark:border-white/10 dark:bg-white/[0.03] dark:backdrop-blur-sm">
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Titles
            </span>
            <p className="text-sm font-bold text-[#0F172A] dark:text-white">{books.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left dark:border-white/10 dark:bg-white/[0.03] dark:backdrop-blur-sm">
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              In Stock
            </span>
            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{inStockCount}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left dark:border-white/10 dark:bg-white/[0.03] dark:backdrop-blur-sm">
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Out of Stock
            </span>
            <p className="text-sm font-bold text-rose-600 dark:text-rose-400">{outOfStockCount}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left dark:border-white/10 dark:bg-white/[0.03] dark:backdrop-blur-sm">
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Stock Value
            </span>
            <p className="text-sm font-bold text-blue-600 dark:text-blue-400">
              {formatCurrency(stockValue)}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

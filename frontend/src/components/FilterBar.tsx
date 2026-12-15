export type SortOption = 'newest' | 'title-asc' | 'price-asc' | 'price-desc' | 'stock-desc';

interface FilterBarProps {
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  inStockOnly: boolean;
  onInStockOnlyChange: (value: boolean) => void;
  savedOnly: boolean;
  savedCount: number;
  onSavedOnlyChange: (value: boolean) => void;
  ebookOnly: boolean;
  onEbookOnlyChange: (value: boolean) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export function FilterBar({
  categories,
  selectedCategory,
  onCategoryChange,
  inStockOnly,
  onInStockOnlyChange,
  savedOnly,
  savedCount,
  onSavedOnlyChange,
  ebookOnly,
  onEbookOnlyChange,
  sortBy,
  onSortChange,
}: FilterBarProps) {
  return (
    <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 transition-colors sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-white/[0.03] dark:backdrop-blur-sm">
      <div className="flex flex-wrap items-center gap-1.5">
        {['All', ...categories].map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-blue-600 text-white shadow-[0_0_16px_rgba(37,99,235,0.35)]'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#0F172A] dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              {category}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onEbookOnlyChange(!ebookOnly)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            ebookOnly
              ? 'border-blue-500/40 bg-blue-600/15 text-blue-700 dark:text-blue-300'
              : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#0F172A] dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white'
          }`}
        >
          E-Books
        </button>

        <button
          type="button"
          onClick={() => onSavedOnlyChange(!savedOnly)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            savedOnly
              ? 'border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-300'
              : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#0F172A] dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white'
          }`}
        >
          <svg viewBox="0 0 24 24" fill={savedOnly ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
          </svg>
          Saved ({savedCount})
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockOnlyChange(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-blue-600 dark:border-white/20 dark:bg-white/5"
          />
          In stock only
        </label>

        <select
          aria-label="Sort books"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-[#0F172A] focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0D14] dark:text-zinc-200"
        >
          <option value="newest">Sort: Default</option>
          <option value="title-asc">Title (A–Z)</option>
          <option value="price-asc">Price (Low–High)</option>
          <option value="price-desc">Price (High–Low)</option>
          <option value="stock-desc">Stock (High–Low)</option>
        </select>
      </div>
    </div>
  );
}

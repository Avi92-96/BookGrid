import type { AuthUser } from '../hooks/useAuth';
import type { ThemeMode } from '../hooks/useTheme';
import { getBookInitials } from '../utils/bookTheme';
import { formatCurrency } from '../utils/format';

interface HeaderProps {
  cartCount: number;
  cartTotal: number;
  isAdmin: boolean;
  theme: ThemeMode;
  user: AuthUser | null;
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenAddBook: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export function Header({
  cartCount,
  cartTotal,
  isAdmin,
  theme,
  user,
  onToggleTheme,
  onOpenCart,
  onOpenOrders,
  onOpenAddBook,
  onOpenLogin,
  onLogout,
}: HeaderProps) {

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-[#F8FAFC]/80 backdrop-blur-md transition-colors dark:border-white/10 dark:bg-[#050508]/70">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <img
            src="/bookgrid-logo.png"
            alt="BookGrid"
            className="w-9 h-9 object-contain drop-shadow-[0_0_12px_rgba(37,99,235,0.45)]"
          />
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-white">
              BookGrid
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">
              {isAdmin ? 'Admin Console' : 'Digital Bookstore'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0F172A] transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10"
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
              </svg>
            )}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAddBook}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500"
            >
              + Add Book
            </button>
          )}

          <button
            type="button"
            onClick={onOpenOrders}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10"
          >
            Orders
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart (${cartCount} items)`}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#0F172A] transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z"
              />
            </svg>
            {cartCount > 0 && (
              <span className="hidden text-xs font-medium text-slate-600 md:inline dark:text-zinc-300">
                {formatCurrency(cartTotal)}
              </span>
            )}
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 py-0.5 text-[11px] font-bold text-white shadow-[0_0_12px_rgba(37,99,235,0.45)]">
              {cartCount}
            </span>
          </button>

          {user ? (
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.04]">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-600/15 text-[11px] font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                {getBookInitials(user.name)}
              </span>
              <span className="hidden max-w-24 truncate text-xs font-semibold text-[#0F172A] sm:inline dark:text-white">
                {user.name}
              </span>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign out"
                title="Sign out"
                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-rose-400"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
                </svg>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex shrink-0 items-center rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

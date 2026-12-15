export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-slate-200 bg-transparent transition-colors dark:border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8 dark:text-zinc-400">
        <div className="flex items-center gap-2.5">
          <img
            src="/bookgrid-logo.png"
            alt="BookGrid"
            className="w-9 h-9 object-contain drop-shadow-[0_0_12px_rgba(37,99,235,0.45)]"
          />
          <span className="font-semibold text-[#0F172A] dark:text-white">BookGrid</span>
        </div>
        <p>&copy; {currentYear} BookGrid. All rights reserved.</p>
      </div>
    </footer>
  );
}

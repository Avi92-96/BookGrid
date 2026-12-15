import { useEffect, useState, type FormEvent } from 'react';

type LoginRole = 'customer' | 'admin';

const ADMIN_PIN = '1234';

interface LoginModalProps {
  promptMessage?: string | null;
  onClose: () => void;
  onLogin: (name: string, email: string, isAdmin?: boolean) => void;
}

export function LoginModal({ promptMessage, onClose, onLogin }: LoginModalProps) {
  const [role, setRole] = useState<LoginRole>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [adminEmail, setAdminEmail] = useState('admin@bookgrid.in');
  const [adminPin, setAdminPin] = useState('');
  const [showAdminPin, setShowAdminPin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleRoleChange = (nextRole: LoginRole) => {
    setRole(nextRole);
    setError(null);
    setShowPassword(false);
    setShowAdminPin(false);
  };

  const handleCustomerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail.includes('@') || !password.trim()) {
      setError('Please enter your name, a valid email, and a password.');
      return;
    }

    onLogin(trimmedName, trimmedEmail, false);
    onClose();
  };

  const handleAdminSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (adminPin.trim() !== ADMIN_PIN) {
      setError('Invalid Admin PIN. Please try again.');
      setAdminPin('');
      return;
    }

    onLogin('Admin', adminEmail.trim() || 'admin@bookgrid.in', true);
    onClose();
  };

  const handleDemoLogin = () => {
    onLogin('Rohan Mehta', 'rohan@bookgrid.in', false);
    onClose();
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-zinc-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="login-modal-title">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 text-[#0F172A] shadow-[0_0_50px_rgba(37,99,235,0.2)] dark:border-white/10 dark:bg-[#0B0F1A]/90 dark:text-white dark:backdrop-blur-xl">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(37,99,235,0.25),transparent_75%)]"
          aria-hidden="true"
        />

        <div className="relative mb-5 flex items-start justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
              BookGrid Account
            </span>
            <h2 id="login-modal-title" className="mt-2 text-xl font-bold tracking-tight">
              Sign in
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
              Sessions time out after 30 minutes of inactivity.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in modal"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Sign in role"
          className="relative mb-4 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/[0.04]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={role === 'customer'}
            onClick={() => handleRoleChange('customer')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              role === 'customer'
                ? 'bg-white text-[#0F172A] shadow-xs dark:bg-blue-600 dark:text-white dark:shadow-[0_0_16px_rgba(37,99,235,0.35)]'
                : 'text-slate-600 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            Customer
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={role === 'admin'}
            onClick={() => handleRoleChange('admin')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              role === 'admin'
                ? 'bg-white text-[#0F172A] shadow-xs dark:bg-blue-600 dark:text-white dark:shadow-[0_0_16px_rgba(37,99,235,0.35)]'
                : 'text-slate-600 hover:text-[#0F172A] dark:text-zinc-400 dark:hover:text-white'
            }`}
          >
            Admin
          </button>
        </div>

        {role === 'customer' && promptMessage && (
          <div className="relative mb-4 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
            {promptMessage}
          </div>
        )}

        {error && (
          <div role="alert" className="relative mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}

        {role === 'customer' ? (
          <>
            <form onSubmit={handleCustomerSubmit} className="relative space-y-4">
              <div>
                <label htmlFor="login-name" className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
                  Name
                </label>
                <input
                  id="login-name"
                  type="text"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rohan Mehta"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
                  Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rohan@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className={`${inputClass} pr-14`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 pt-0.5 text-xs font-semibold text-blue-600 transition hover:text-blue-500 dark:text-blue-400"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500"
              >
                Sign In
              </button>
            </form>

            <div className="relative my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                or
              </span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              className="relative w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10"
            >
              Quick Sign In (Rohan Mehta)
            </button>
          </>
        ) : (
          <form onSubmit={handleAdminSubmit} className="relative space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@bookgrid.in"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-pin" className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
                Admin PIN
              </label>
              <div className="relative">
                <input
                  id="admin-pin"
                  type={showAdminPin ? 'text' : 'password'}
                  inputMode="numeric"
                  required
                  autoFocus
                  value={adminPin}
                  onChange={(e) => {
                    setAdminPin(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter Admin PIN"
                  className={`${inputClass} pr-14`}
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPin((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 pt-0.5 text-xs font-semibold text-blue-600 transition hover:text-blue-500 dark:text-blue-400"
                >
                  {showAdminPin ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(37,99,235,0.35)] transition hover:bg-blue-500"
            >
              Sign In as Admin
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

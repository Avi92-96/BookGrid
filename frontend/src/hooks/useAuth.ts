import { useCallback, useEffect, useRef, useState } from 'react';

export interface AuthUser {
  name: string;
  email: string;
  isAdmin?: boolean;
}

const USER_STORAGE_KEY = 'bookgrid-auth-user';
const EXPIRY_STORAGE_KEY = 'bookgrid-auth-expires-at';
const SESSION_DURATION_SECONDS = 30 * 60;
const SESSION_DURATION_MS = SESSION_DURATION_SECONDS * 1000;

function readStoredUser(): AuthUser | null {
  try {
    const raw = window.sessionStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (typeof parsed.name === 'string' && typeof parsed.email === 'string') {
      return { name: parsed.name, email: parsed.email, isAdmin: Boolean(parsed.isAdmin) };
    }
  } catch {
    return null;
  }
  return null;
}

function readStoredExpiry(): number {
  try {
    const raw = window.sessionStorage.getItem(EXPIRY_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    if (Number.isFinite(parsed) && parsed > Date.now()) {
      return parsed;
    }
  } catch {
    return Date.now() + SESSION_DURATION_MS;
  }
  return Date.now() + SESSION_DURATION_MS;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(readStoredUser);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    if (!readStoredUser()) return 0;
    return Math.max(1, Math.ceil((readStoredExpiry() - Date.now()) / 1000));
  });
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const expiresAtRef = useRef<number>(0);

  const persistExpiry = useCallback((expiresAt: number) => {
    expiresAtRef.current = expiresAt;
    try {
      window.sessionStorage.setItem(EXPIRY_STORAGE_KEY, String(expiresAt));
    } catch {
      /* sessionStorage unavailable */
    }
  }, []);

  const logout = useCallback((reason?: string) => {
    setUser(null);
    setSecondsLeft(0);
    expiresAtRef.current = 0;
    try {
      window.sessionStorage.removeItem(USER_STORAGE_KEY);
      window.sessionStorage.removeItem(EXPIRY_STORAGE_KEY);
    } catch {
      /* sessionStorage unavailable */
    }
    if (reason) {
      setAuthNotice(reason);
    }
  }, []);

  const login = useCallback(
    (name: string, email: string, isAdmin = false) => {
      const nextUser: AuthUser = { name: name.trim(), email: email.trim(), isAdmin };
      const nextExpiry = Date.now() + SESSION_DURATION_MS;
      setUser(nextUser);
      setSecondsLeft(SESSION_DURATION_SECONDS);
      setAuthNotice(null);
      try {
        window.sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      } catch {
        /* sessionStorage unavailable */
      }
      persistExpiry(nextExpiry);
    },
    [persistExpiry],
  );

  useEffect(() => {
    if (!user) return;
    if (expiresAtRef.current <= Date.now()) {
      persistExpiry(readStoredExpiry());
    }

    let lastReset = Date.now();
    const resetTimer = () => {
      const now = Date.now();
      if (now - lastReset < 500) return;
      lastReset = now;
      persistExpiry(now + SESSION_DURATION_MS);
      setSecondsLeft(SESSION_DURATION_SECONDS);
    };

    const events: Array<keyof WindowEventMap> = [
      'mousemove',
      'keydown',
      'mousedown',
      'touchstart',
      'click',
    ];
    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));

    const intervalId = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((expiresAtRef.current - Date.now()) / 1000));
      if (remaining <= 0) {
        logout('Session expired after 30 minutes of inactivity. Please sign in again.');
        return;
      }
      setSecondsLeft(remaining);
    }, 1000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
      window.clearInterval(intervalId);
    };
  }, [user, logout, persistExpiry]);

  return {
    user,
    isAdmin: Boolean(user?.isAdmin),
    secondsLeft,
    authNotice,
    clearAuthNotice: () => setAuthNotice(null),
    login,
    logout,
  };
}

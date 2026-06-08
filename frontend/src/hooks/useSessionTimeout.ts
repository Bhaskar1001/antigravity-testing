import { useEffect, useRef, useCallback } from 'react';

interface UseSessionTimeoutOptions {
  timeoutMs?: number;
  warningMs?: number;
  onWarning: () => void;
  onExpire: () => void;
}

export const useSessionTimeout = ({ timeoutMs = 30 * 60 * 1000, warningMs = 5 * 60 * 1000, onWarning, onExpire }: UseSessionTimeoutOptions) => {
  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const expireTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warnedRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    if (expireTimerRef.current) clearTimeout(expireTimerRef.current);
  }, []);

  const startTimers = useCallback(() => {
    clearTimers();
    warnedRef.current = false;
    warningTimerRef.current = setTimeout(() => { warnedRef.current = true; onWarning(); }, timeoutMs - warningMs);
    expireTimerRef.current = setTimeout(() => { onExpire(); }, timeoutMs);
  }, [timeoutMs, warningMs, onWarning, onExpire, clearTimers]);

  const resetActivity = useCallback(() => { if (!warnedRef.current) startTimers(); }, [startTimers]);

  const extendSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
      if (res.ok) { warnedRef.current = false; startTimers(); } else { onExpire(); }
    } catch { onExpire(); }
  }, [startTimers, onExpire]);

  const logout = useCallback(async () => {
    try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }); } catch { /* silent */ }
    clearTimers();
    onExpire();
  }, [clearTimers, onExpire]);

  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach(ev => window.addEventListener(ev, resetActivity, { passive: true }));
    startTimers();
    return () => { events.forEach(ev => window.removeEventListener(ev, resetActivity)); clearTimers(); };
  }, [resetActivity, startTimers, clearTimers]);

  return { extendSession, logout };
};

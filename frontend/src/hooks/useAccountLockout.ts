import { useState, useEffect, useRef } from 'react';

interface UseAccountLockoutResult {
  isLocked: boolean;
  secondsRemaining: number;
  lockoutMessage: string;
  setLockout: (expiresInSeconds: number) => void;
  clearLockout: () => void;
}

export const useAccountLockout = (): UseAccountLockoutResult => {
  const [isLocked, setIsLocked] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearLockout = () => { setIsLocked(false); setSecondsRemaining(0); if (intervalRef.current) clearInterval(intervalRef.current); };

  const setLockout = (expiresInSeconds: number) => {
    setIsLocked(true);
    setSecondsRemaining(expiresInSeconds);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setSecondsRemaining(prev => { if (prev <= 1) { clearLockout(); return 0; } return prev - 1; });
    }, 1000);
  };

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const lockoutMessage = isLocked ? `Account locked due to too many failed attempts. Try again in ${minutes}:${String(seconds).padStart(2, '0')}.` : '';

  return { isLocked, secondsRemaining, lockoutMessage, setLockout, clearLockout };
};

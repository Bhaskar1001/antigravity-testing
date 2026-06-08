import React, { useEffect, useRef, useState } from 'react';

interface SessionWarningModalProps {
  onExtend: () => void;
  onExpire: () => void;
  warningSeconds?: number;
}

const SessionWarningModal: React.FC<SessionWarningModalProps> = ({ onExtend, onExpire, warningSeconds = 300 }) => {
  const [secondsLeft, setSecondsLeft] = useState(warningSeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setSecondsLeft(s => {
        if (s <= 1) { clearInterval(intervalRef.current!); onExpire(); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [onExpire]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formatted = `${minutes}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="session-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="session-warning-title" aria-describedby="session-warning-desc">
      <div className="session-modal">
        <div className="session-modal__icon" aria-hidden="true">⏰</div>
        <h2 id="session-warning-title" className="session-modal__title">Session Expiring Soon</h2>
        <p id="session-warning-desc" className="session-modal__body">
          Your session will expire in{' '}
          <strong className="session-modal__timer" aria-live="polite" aria-atomic="true">{formatted}</strong>.
          Click below to stay logged in.
        </p>
        <div className="session-modal__actions">
          <button className="auth-btn auth-btn--primary" onClick={onExtend} autoFocus>Extend Session</button>
          <button className="auth-btn auth-btn--ghost" onClick={onExpire}>Log Out Now</button>
        </div>
      </div>
    </div>
  );
};

export default SessionWarningModal;

import React, { useState } from 'react';

const VerifyOtp: React.FC = () => {
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [verified, setVerified] = useState(false);

  const validateOtp = (val: string): string => {
    if (!val.trim()) return 'This field is required.';
    if (!/^\d{6}$/.test(val)) return 'OTP must be exactly 6 digits.';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateOtp(otp);
    setOtpError(err);
    if (err) return;

    setIsSubmitting(true);
    setApiError('');
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp }),
      });
      if (!res.ok) {
        const data = await res.json();
        setApiError(data.detail || 'Invalid or expired OTP.');
        return;
      }
      setVerified(true);
      window.location.href = '/reset-password';
    } catch {
      setApiError('Network error. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container" role="main">
      <div className="auth-card">
        <h1 className="auth-title">Enter OTP</h1>
        <p className="auth-subtitle">Enter the 6-digit code sent to your email. It expires in 10 minutes.</p>

        {apiError && (
          <div className="auth-alert auth-alert--error" role="alert" aria-live="assertive">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="otp-input" className="auth-label">One-Time Password</label>
            <input
              id="otp-input"
              type="text"
              inputMode="numeric"
              maxLength={6}
              className={`auth-input auth-input--otp${otpError ? ' auth-input--error' : ''}`}
              value={otp}
              onChange={e => { const v = e.target.value.replace(/\D/g, ''); setOtp(v); if (otpError) setOtpError(validateOtp(v)); }}
              onBlur={() => setOtpError(validateOtp(otp))}
              aria-describedby={otpError ? 'otp-input-error' : undefined}
              aria-invalid={!!otpError}
              autoComplete="one-time-code"
              placeholder="123456"
            />
            {otpError && <span id="otp-input-error" className="auth-error-msg" role="alert">{otpError}</span>}
          </div>

          <button
            type="submit"
            className="auth-btn auth-btn--primary auth-btn--full"
            disabled={isSubmitting || verified}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? 'Verifying…' : 'Verify OTP'}
          </button>
        </form>

        <p className="auth-footer-link">
          <a href="/forgot-password">Resend OTP</a> · <a href="/login">Back to Login</a>
        </p>
      </div>
    </div>
  );
};

export default VerifyOtp;

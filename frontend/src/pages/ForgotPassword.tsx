import React, { useState } from 'react';

interface ForgotPasswordProps {}

const ForgotPassword: React.FC<ForgotPasswordProps> = () => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState('');

  const validateEmail = (value: string): string => {
    if (!value.trim()) return 'This field is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address.';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    setEmailError(err);
    if (err) return;

    setIsSubmitting(true);
    setApiError('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json();
        setApiError(data.detail || 'Failed to send OTP. Please try again.');
        return;
      }
      setSubmitted(true);
    } catch {
      setApiError('Network error. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="auth-container" role="main">
        <div className="auth-card">
          <div className="auth-success-icon" aria-hidden="true">✉️</div>
          <h1 className="auth-title">Check Your Email</h1>
          <p className="auth-subtitle">
            A 6-digit OTP has been sent to <strong>{email}</strong>. It expires in 10 minutes.
          </p>
          <a href="/verify-otp" className="auth-btn auth-btn--primary" style={{ display: 'block', textAlign: 'center', marginTop: '1.5rem' }}>
            Enter OTP
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container" role="main">
      <div className="auth-card">
        <h1 className="auth-title">Forgot Password</h1>
        <p className="auth-subtitle">Enter your registered email and we’ll send you an OTP to reset your password.</p>

        {apiError && (
          <div className="auth-alert auth-alert--error" role="alert" aria-live="assertive">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="forgot-email" className="auth-label">Email Address</label>
            <input
              id="forgot-email"
              type="email"
              className={`auth-input${emailError ? ' auth-input--error' : ''}`}
              value={email}
              onChange={e => { setEmail(e.target.value); if (emailError) setEmailError(validateEmail(e.target.value)); }}
              onBlur={() => setEmailError(validateEmail(email))}
              aria-describedby={emailError ? 'forgot-email-error' : undefined}
              aria-invalid={!!emailError}
              autoComplete="email"
              placeholder="you@example.com"
            />
            {emailError && <span id="forgot-email-error" className="auth-error-msg" role="alert">{emailError}</span>}
          </div>

          <button
            type="submit"
            className="auth-btn auth-btn--primary auth-btn--full"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? 'Sending OTP…' : 'Send OTP'}
          </button>
        </form>

        <p className="auth-footer-link">
          <a href="/login">Back to Login</a>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;

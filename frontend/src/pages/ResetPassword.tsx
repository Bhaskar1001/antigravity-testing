import React, { useState } from 'react';

const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const validatePassword = (val: string): string => {
    if (!val) return 'This field is required.';
    if (val.length < 8) return 'Password must be at least 8 characters.';
    if (!/[A-Z]/.test(val)) return 'Password must contain at least one uppercase letter.';
    if (!/[a-z]/.test(val)) return 'Password must contain at least one lowercase letter.';
    if (!/[0-9]/.test(val)) return 'Password must contain at least one number.';
    if (!/[^A-Za-z0-9]/.test(val)) return 'Password must contain at least one special character.';
    return '';
  };

  const validateConfirm = (val: string, pwd: string): string => {
    if (!val) return 'This field is required.';
    if (val !== pwd) return 'Passwords do not match.';
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pErr = validatePassword(password);
    const cErr = validateConfirm(confirm, password);
    setPasswordError(pErr);
    setConfirmError(cErr);
    if (pErr || cErr) return;
    setIsSubmitting(true);
    setApiError('');
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: password, confirmPassword: confirm }),
      });
      if (!res.ok) {
        const data = await res.json();
        setApiError(data.detail || 'Failed to reset password.');
        return;
      }
      setSuccess(true);
      setTimeout(() => { window.location.href = '/login'; }, 2000);
    } catch {
      setApiError('Network error. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="auth-container" role="main">
        <div className="auth-card">
          <div className="auth-success-icon" aria-hidden="true">✅</div>
          <h1 className="auth-title">Password Reset!</h1>
          <p className="auth-subtitle">Your password has been updated. Redirecting to login…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container" role="main">
      <div className="auth-card">
        <h1 className="auth-title">Reset Password</h1>
        <p className="auth-subtitle">Choose a strong password. Must be at least 8 characters with uppercase, lowercase, number and special character.</p>
        {apiError && (
          <div className="auth-alert auth-alert--error" role="alert" aria-live="assertive">{apiError}</div>
        )}
        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="new-password" className="auth-label">New Password</label>
            <div className="auth-input-wrapper">
              <input id="new-password" type={showPassword ? 'text' : 'password'}
                className={`auth-input${passwordError ? ' auth-input--error' : ''}`}
                value={password}
                onChange={e => { setPassword(e.target.value); if (passwordError) setPasswordError(validatePassword(e.target.value)); }}
                onBlur={() => setPasswordError(validatePassword(password))}
                aria-describedby={passwordError ? 'new-password-error' : undefined}
                aria-invalid={!!passwordError} autoComplete="new-password" />
              <button type="button" className="auth-toggle-btn" onClick={() => setShowPassword(p => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {passwordError && <span id="new-password-error" className="auth-error-msg" role="alert">{passwordError}</span>}
          </div>
          <div className="auth-field">
            <label htmlFor="confirm-password" className="auth-label">Confirm Password</label>
            <div className="auth-input-wrapper">
              <input id="confirm-password" type={showConfirm ? 'text' : 'password'}
                className={`auth-input${confirmError ? ' auth-input--error' : ''}`}
                value={confirm}
                onChange={e => { setConfirm(e.target.value); if (confirmError) setConfirmError(validateConfirm(e.target.value, password)); }}
                onBlur={() => setConfirmError(validateConfirm(confirm, password))}
                aria-describedby={confirmError ? 'confirm-password-error' : undefined}
                aria-invalid={!!confirmError} autoComplete="new-password" />
              <button type="button" className="auth-toggle-btn" onClick={() => setShowConfirm(p => !p)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}>
                {showConfirm ? '🙈' : '👁️'}
              </button>
            </div>
            {confirmError && <span id="confirm-password-error" className="auth-error-msg" role="alert">{confirmError}</span>}
          </div>
          <button type="submit" className="auth-btn auth-btn--primary auth-btn--full" disabled={isSubmitting} aria-busy={isSubmitting}>
            {isSubmitting ? 'Resetting…' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LeftPanel } from '../components/LeftPanel';
import { Input } from '../components/Input';
import { Button, SocialButton } from '../components/Button';

export const Signup: React.FC = () => {
  const navigate = useNavigate();
  
  // Fields
  const [fullName, setFullName] = useState('');
  const [lastNameUsername, setLastNameUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phoneDob, setPhoneDob] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [additionalField, setAdditionalField] = useState('');
  const [finalField, setFinalField] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Validation states
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // API feedback states
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!fullName) {
      newErrors.fullName = 'Full name is required';
    } else if (fullName.length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters';
    }

    if (!lastNameUsername) {
      newErrors.lastNameUsername = 'Last name / Username is required';
    } else if (lastNameUsername.length < 2) {
      newErrors.lastNameUsername = 'Username must be at least 2 characters';
    }

    if (!email) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!phoneDob) {
      newErrors.phoneDob = 'Phone / DOB is required';
    }

    // Password validation: min 8 chars, 1 uppercase, 1 number
    if (!password) {
      newErrors.password = 'Password is required';
    } else {
      if (password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters';
      } else if (!/[A-Z]/.test(password)) {
        newErrors.password = 'Password must contain at least one uppercase letter';
      } else if (!/[0-9]/.test(password)) {
        newErrors.password = 'Password must contain at least one number';
      }
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirm password is required';
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!additionalField) {
      newErrors.additionalField = 'Additional field is required';
    }

    if (!termsAccepted) {
      newErrors.terms = 'You must accept the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setSuccessMessage(null);

    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName,
          lastNameUsername,
          email,
          phoneDob,
          password,
          additionalField,
          finalField
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setApiError(data.detail || 'Failed to create account. Please try again.');
      } else {
        setSuccessMessage('Account created successfully! Redirecting...');
        if (data.token) {
          localStorage.setItem('accessToken', data.token);
        }
        
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      }
    } catch (err: any) {
      setApiError('A network error occurred. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignup = (provider: 'google' | 'apple') => {
    setSuccessMessage(`Simulating ${provider} signup...`);
    setTimeout(() => {
      localStorage.setItem('accessToken', 'mock-social-token');
      navigate('/dashboard');
    }, 1000);
  };

  // Check if form is valid to determine button disable state
  const isFormValid =
    fullName.length >= 2 &&
    lastNameUsername.length >= 2 &&
    /\S+@\S+\.\S+/.test(email) &&
    phoneDob.length > 0 &&
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    confirmPassword === password &&
    additionalField.length > 0 &&
    termsAccepted;

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <LeftPanel />
        <div className="right-panel">
          <div className="form-container" style={{ maxWidth: '420px' }}>
            <h1 className="auth-heading">Create Account</h1>
            <p className="auth-subheading">Get started with your account</p>

            {apiError && (
              <div className="auth-banner auth-banner-error" role="alert">
                {apiError}
              </div>
            )}

            {successMessage && (
              <div className="auth-banner auth-banner-success" role="alert">
                {successMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <Input
                  label="Full Name"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  error={errors.fullName}
                  required
                />

                <Input
                  label="Last Name / Username"
                  placeholder="johndoe"
                  value={lastNameUsername}
                  onChange={(e) => setLastNameUsername(e.target.value)}
                  error={errors.lastNameUsername}
                  required
                />

                <Input
                  label="Email Address"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={errors.email}
                  className="form-group-full"
                  required
                />

                <Input
                  label="Phone / DOB"
                  placeholder="123-456-7890 or 01/01/1990"
                  value={phoneDob}
                  onChange={(e) => setPhoneDob(e.target.value)}
                  error={errors.phoneDob}
                  className="form-group-full"
                  required
                />

                <Input
                  label="Password"
                  isPassword
                  placeholder="At least 8 chars, 1 uppercase, 1 num"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                  required
                />

                <Input
                  label="Confirm Password"
                  isPassword
                  placeholder="Repeat password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  error={errors.confirmPassword}
                  required
                />

                <Input
                  label="Additional Field"
                  placeholder="e.g. Company name"
                  value={additionalField}
                  onChange={(e) => setAdditionalField(e.target.value)}
                  error={errors.additionalField}
                  className="form-group-full"
                  required
                />

                <Input
                  label="Final Field"
                  placeholder="e.g. Referral code (optional)"
                  value={finalField}
                  onChange={(e) => setFinalField(e.target.value)}
                  className="form-group-full"
                />
              </div>

              <div className="form-options">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                  />
                  I accept the Terms & Conditions
                </label>
              </div>
              {errors.terms && (
                <div className="error-message" style={{ marginTop: '-16px', marginBottom: '16px' }}>
                  {errors.terms}
                </div>
              )}

              <Button type="submit" loading={loading} disabled={!isFormValid}>
                Sign Up
              </Button>
            </form>

            <div className="divider">OR</div>

            <div className="social-buttons-row">
              <SocialButton provider="google" onClick={() => handleSocialSignup('google')} />
              <SocialButton provider="apple" onClick={() => handleSocialSignup('apple')} />
            </div>

            <div className="redirect-container">
              Already have an account?{' '}
              <Link to="/login" className="auth-link">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

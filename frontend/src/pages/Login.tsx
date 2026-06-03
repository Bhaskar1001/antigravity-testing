import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LeftPanel } from '../components/LeftPanel';
import { Input } from '../components/Input';
import { Button, SocialButton } from '../components/Button';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  
  // Validation states
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  
  // API feedback states
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    
    if (!email) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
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
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setApiError(data.detail || 'Failed to sign in. Please try again.');
      } else {
        setSuccessMessage('Logged in successfully!');
        if (data.token) {
          localStorage.setItem('accessToken', data.token);
        }
        
        // Wait a brief moment to show success message before redirecting
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      }
    } catch (err: any) {
      setApiError('A network error occurred. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider: 'google' | 'apple') => {
    setSuccessMessage(`Simulating ${provider} login...`);
    setTimeout(() => {
      localStorage.setItem('accessToken', 'mock-social-token');
      navigate('/dashboard');
    }, 1000);
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <LeftPanel />
        <div className="right-panel">
          <div className="form-container">
            <h1 className="auth-heading">Welcome Back</h1>
            <p className="auth-subheading">Enter your credentials</p>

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
              <Input
                label="Email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
                required
              />

              <Input
                label="Password"
                isPassword
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                required
              />

              <div className="form-options">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Remember me
                </label>
                <Link to="/forgot-password" className="forgot-password-link">
                  Forgot Password?
                </Link>
              </div>

              <Button type="submit" loading={loading}>
                Sign In
              </Button>
            </form>

            <div className="divider">OR</div>

            <div className="social-buttons-row">
              <SocialButton provider="google" onClick={() => handleSocialLogin('google')} />
              <SocialButton provider="apple" onClick={() => handleSocialLogin('apple')} />
            </div>

            <div className="redirect-container">
              Don't have an account?{' '}
              <Link to="/signup" className="auth-link">
                Sign Up
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

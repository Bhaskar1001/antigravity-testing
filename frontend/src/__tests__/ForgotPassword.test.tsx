import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ForgotPassword from '../../pages/ForgotPassword';

global.fetch = jest.fn();

describe('ForgotPassword', () => {
  beforeEach(() => { (fetch as jest.Mock).mockClear(); });

  it('renders email field and submit button', () => {
    render(<ForgotPassword />);
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send otp/i })).toBeInTheDocument();
  });

  it('shows validation error when email field is empty on blur', async () => {
    render(<ForgotPassword />);
    fireEvent.blur(screen.getByLabelText(/email address/i));
    await waitFor(() => expect(screen.getByText('This field is required.')).toBeInTheDocument());
  });

  it('shows invalid email error for bad format', async () => {
    render(<ForgotPassword />);
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'notanemail' } });
    fireEvent.blur(screen.getByLabelText(/email address/i));
    await waitFor(() => expect(screen.getByText(/valid email/i)).toBeInTheDocument());
  });

  it('calls POST /api/auth/forgot-password on valid submit', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: true });
    render(<ForgotPassword />);
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'test@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /send otp/i }));
    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/auth/forgot-password', expect.objectContaining({ method: 'POST' })));
  });

  it('shows success state after OTP is sent', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: true });
    render(<ForgotPassword />);
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'test@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /send otp/i }));
    await waitFor(() => expect(screen.getByText(/check your email/i)).toBeInTheDocument());
  });

  it('shows API error on failed request', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, json: async () => ({ detail: 'Server error' }) });
    render(<ForgotPassword />);
    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'test@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /send otp/i }));
    await waitFor(() => expect(screen.getByText('Server error')).toBeInTheDocument());
  });
});

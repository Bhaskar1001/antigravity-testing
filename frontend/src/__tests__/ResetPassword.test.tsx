import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ResetPassword from '../../pages/ResetPassword';

global.fetch = jest.fn();

describe('ResetPassword — AC-07', () => {
  beforeEach(() => { (fetch as jest.Mock).mockClear(); });

  it('renders new and confirm password fields', () => {
    render(<ResetPassword />);
    expect(screen.getByLabelText(/new password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
  });

  it('shows error if password shorter than 8 chars', async () => {
    render(<ResetPassword />);
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: 'Ab1!' } });
    fireEvent.blur(screen.getByLabelText(/new password/i));
    await waitFor(() => expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument());
  });

  it('shows error if no uppercase', async () => {
    render(<ResetPassword />);
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: 'abcdef1!' } });
    fireEvent.blur(screen.getByLabelText(/new password/i));
    await waitFor(() => expect(screen.getByText(/uppercase/i)).toBeInTheDocument());
  });

  it('shows error if no special character', async () => {
    render(<ResetPassword />);
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: 'Abcdef12' } });
    fireEvent.blur(screen.getByLabelText(/new password/i));
    await waitFor(() => expect(screen.getByText(/special character/i)).toBeInTheDocument());
  });

  it('shows error if passwords do not match', async () => {
    render(<ResetPassword />);
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: 'Abcdef1!' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'different' } });
    fireEvent.blur(screen.getByLabelText(/confirm password/i));
    await waitFor(() => expect(screen.getByText(/do not match/i)).toBeInTheDocument());
  });

  it('toggles password visibility', async () => {
    render(<ResetPassword />);
    expect(screen.getByLabelText(/new password/i)).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getAllByRole('button', { name: /show password/i })[0]);
    await waitFor(() => expect(screen.getByLabelText(/new password/i)).toHaveAttribute('type', 'text'));
  });

  it('submits on valid password', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({ ok: true });
    render(<ResetPassword />);
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: 'Abcdef1!' } });
    fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: 'Abcdef1!' } });
    fireEvent.click(screen.getByRole('button', { name: /reset password/i }));
    await waitFor(() => expect(fetch).toHaveBeenCalledWith('/api/auth/reset-password', expect.objectContaining({ method: 'POST' })));
  });
});

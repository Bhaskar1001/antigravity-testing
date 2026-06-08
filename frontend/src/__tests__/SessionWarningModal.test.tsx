import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import SessionWarningModal from '../../components/SessionWarningModal';

jest.useFakeTimers();

describe('SessionWarningModal — AC-08', () => {
  it('renders dialog with countdown', () => {
    render(<SessionWarningModal onExtend={jest.fn()} onExpire={jest.fn()} warningSeconds={300} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/session expiring soon/i)).toBeInTheDocument();
    expect(screen.getByText('5:00')).toBeInTheDocument();
  });

  it('calls onExtend when button clicked', () => {
    const onExtend = jest.fn();
    render(<SessionWarningModal onExtend={onExtend} onExpire={jest.fn()} warningSeconds={300} />);
    fireEvent.click(screen.getByRole('button', { name: /extend session/i }));
    expect(onExtend).toHaveBeenCalledTimes(1);
  });

  it('calls onExpire on Log Out Now', () => {
    const onExpire = jest.fn();
    render(<SessionWarningModal onExtend={jest.fn()} onExpire={onExpire} warningSeconds={300} />);
    fireEvent.click(screen.getByRole('button', { name: /log out now/i }));
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('calls onExpire when countdown reaches 0', () => {
    const onExpire = jest.fn();
    render(<SessionWarningModal onExtend={jest.fn()} onExpire={onExpire} warningSeconds={3} />);
    act(() => { jest.advanceTimersByTime(3000); });
    expect(onExpire).toHaveBeenCalled();
  });

  it('has correct aria attributes', () => {
    render(<SessionWarningModal onExtend={jest.fn()} onExpire={jest.fn()} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'session-warning-title');
  });
});

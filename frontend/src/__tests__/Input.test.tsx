import React from 'react';
import { render, screen } from '@testing-library/react';
import { Input } from '../components/Input';

describe('Input', () => {
  it('renders input label correctly', () => {
    render(<Input label="Test Label" />);
    expect(screen.getByText('Test Label')).toBeInTheDocument();
  });

  it('renders with placeholder text', () => {
    render(<Input label="Username" placeholder="Enter username" />);
    expect(screen.getByPlaceholderText('Enter username')).toBeInTheDocument();
  });

  it('renders input field with text type by default', () => {
    render(<Input label="Email" />);
    const inputElement = screen.getByLabelText('Email');
    expect(inputElement).toHaveAttribute('type', 'text');
  });

  it('renders error message when error prop is provided', () => {
    render(<Input label="Password" error="Password is too short" />);
    expect(screen.getByText('Password is too short')).toBeInTheDocument();
  });

  it('renders password toggle button when isPassword is true', () => {
    render(<Input label="Password" isPassword={true} />);
    const toggleButton = screen.getByRole('button', { name: /show password/i });
    expect(toggleButton).toBeInTheDocument();
  });
});

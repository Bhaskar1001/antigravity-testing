import React from 'react';
import { render, screen } from '@testing-library/react';
import { Button, SocialButton } from '../components/Button';

describe('Button', () => {
  it('renders button text correctly', () => {
    render(<Button>Submit</Button>);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
  });

  it('renders loading spinner when loading is true', () => {
    render(<Button loading={true}>Submit</Button>);
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('disables button when disabled is true', () => {
    render(<Button disabled={true}>Submit</Button>);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('disables button when loading is true', () => {
    render(<Button loading={true}>Submit</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('renders social button with correct provider label', () => {
    render(<SocialButton provider="google" />);
    expect(screen.getByRole('button', { name: /google/i })).toBeInTheDocument();
  });
});

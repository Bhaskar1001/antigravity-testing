import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Signup } from '../pages/Signup';

describe('Signup', () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <Signup />
      </MemoryRouter>
    );
  });

  it('renders Create Account heading', () => {
    expect(screen.getByRole('heading', { name: /create account/i })).toBeInTheDocument();
  });

  it('renders full name and username fields', () => {
    expect(screen.getByPlaceholderText(/john doe/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/johndoe/i)).toBeInTheDocument();
  });

  it('renders email address and phone fields', () => {
    expect(screen.getByPlaceholderText(/john@example.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/123-456-7890/i)).toBeInTheDocument();
  });

  it('renders submit sign up button', () => {
    expect(screen.getByRole('button', { name: /sign up/i })).toBeInTheDocument();
  });

  it('renders sign in redirect link', () => {
    expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument();
  });
});

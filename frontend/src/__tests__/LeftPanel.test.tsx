import React from 'react';
import { render } from '@testing-library/react';
import { LeftPanel } from '../components/LeftPanel';

describe('LeftPanel', () => {
  it('renders left panel element', () => {
    const { container } = render(<LeftPanel />);
    const panel = container.querySelector('.left-panel');
    expect(panel).toBeInTheDocument();
  });

  it('renders illustration container', () => {
    const { container } = render(<LeftPanel />);
    const illustrationContainer = container.querySelector('.illustration-container');
    expect(illustrationContainer).toBeInTheDocument();
  });

  it('renders illustration svg', () => {
    const { container } = render(<LeftPanel />);
    const svg = container.querySelector('.illustration-svg');
    expect(svg).toBeInTheDocument();
  });

  it('renders svg background circle', () => {
    const { container } = render(<LeftPanel />);
    const circle = container.querySelector('circle');
    expect(circle).toBeInTheDocument();
  });

  it('renders dashboard monitor layout in svg', () => {
    const { container } = render(<LeftPanel />);
    const rects = container.querySelectorAll('rect');
    expect(rects.length).toBeGreaterThan(0);
  });
});

import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AsyncView } from './feedback';

describe('<AsyncView>', () => {
  it('shows a spinner while loading', () => {
    render(<AsyncView status="loading" error={null}>content</AsyncView>);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });
  it('shows an error with retry when the request failed', () => {
    const retry = vi.fn();
    render(<AsyncView status="failed" error="Boom" onRetry={retry}>content</AsyncView>);
    expect(screen.getByRole('alert')).toHaveTextContent('Boom');
    fireEvent.click(screen.getByText('Retry'));
    expect(retry).toHaveBeenCalledOnce();
  });
  it('renders children on success', () => {
    render(<AsyncView status="succeeded" error={null}>content</AsyncView>);
    expect(screen.getByText('content')).toBeInTheDocument();
  });
  it('keeps stale data visible while refetching', () => {
    render(<AsyncView status="loading" error={null} hasData>stale</AsyncView>);
    expect(screen.getByText('stale')).toBeInTheDocument();
  });
});

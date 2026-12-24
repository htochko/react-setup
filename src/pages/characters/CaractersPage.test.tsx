import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, act } from '@testing-library/react';
import { CharactersPage } from './CharactersPage';

const navigateMock = vi.hoisted(() => vi.fn());

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>();
  return {
    ...actual,
    useNavigate: () => navigateMock,
    useSearch: () => ({ page: 1, search: undefined }),
    useParams: () => ({}),
    useLoaderData: () => ({
      items: [],
      totalPages: 1,
    }),
    Outlet: () => <div data-testid="outlet" />,
    Link: ({ children, ...props }: { children: React.ReactNode; to: string }) => (
      <a href={props.to}>{children}</a>
    ),
  };
});

vi.mock('../../components/Paginator', () => ({
  Paginator: () => <nav aria-label="Pagination" />,
}));

describe('CharactersPage search debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    navigateMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('waits 300ms and requires at least 3 chars before navigating', () => {
    render(<CharactersPage />);
    const input = screen.getByLabelText(/search characters/iu);

    fireEvent.change(input, { target: { value: 'ri' } });
    act(() => vi.advanceTimersByTime(500));
    expect(navigateMock).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'ric' } });
    act(() => vi.advanceTimersByTime(299));
    expect(navigateMock).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1));
    expect(navigateMock).toHaveBeenCalledTimes(1);
    expect(navigateMock).toHaveBeenCalledWith(expect.objectContaining({ replace: true }));
  });

  it('cancels pending search when changing page', () => {
    render(<CharactersPage />);

    fireEvent.change(screen.getByLabelText(/search characters/iu), {
      target: { value: 'rick' },
    });
    act(() => vi.advanceTimersByTime(150));

    fireEvent.change(screen.getByLabelText(/page/iu), {
      target: { value: '2' },
    });
    act(() => vi.advanceTimersByTime(300));

    expect(navigateMock).toHaveBeenCalledTimes(1);
  });
});

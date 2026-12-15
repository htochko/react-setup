// src/components/SavedLocationsList.test.tsx
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SavedLocationsList } from './SavedLocationsList';
import type { SavedLocation } from '../types/savedLocation';

const items: SavedLocation[] = [
  {
    id: 'gluszyca',
    name: 'Głuszyca',
    latitude: 50.68,
    longitude: 16.37,
    units: 'metric',
    status: 'success',
    weather: { tempC: 4, code: 2, fetchedAt: 1765800000000 },
  },
  {
    id: 'wroclaw',
    name: 'Wrocław',
    latitude: 51.1,
    longitude: 17.03,
    units: 'imperial',
    status: 'error',
    error: 'Network error',
  },
];

describe('SavedLocationsList', () => {
  it('returns null when items list is empty and not crashing', () => {
    const { container } = render(
      <SavedLocationsList items={[]} onRefetch={vi.fn()} onRemove={vi.fn()} />,
    );

    expect(container.firstChild).toBeNull();
  });

  it('renders saved locations, triggers refetch and remove callbacks', () => {
    const onRefetch = vi.fn();
    const onRemove = vi.fn();

    render(<SavedLocationsList items={items} onRefetch={onRefetch} onRemove={onRemove} />);

    expect(screen.getByText(/Głuszyca \(metric\) — success: 4°/)).toBeInTheDocument();
    expect(screen.getByText(/Wrocław \(imperial\) — error \(Network error\)/)).toBeInTheDocument();

    const refetchButtons = screen.getAllByRole('button', { name: 'Refetch' });
    fireEvent.click(refetchButtons[0]!);
    expect(onRefetch).toHaveBeenCalledWith(items[0]);

    const removeButtons = screen.getAllByRole('button', { name: 'Remove' });
    fireEvent.click(removeButtons[1]!);
    expect(onRemove).toHaveBeenCalledWith(items[1]);
  });

  it('disables Refetch button and shows Refreshing... when item is loading', () => {
    const loadingItem: SavedLocation = {
      ...items[0]!,
      status: 'loading',
    };

    render(<SavedLocationsList items={[loadingItem]} onRefetch={vi.fn()} onRemove={vi.fn()} />);

    const button = screen.getByRole('button', { name: 'Refreshing...' });
    expect(button).toBeDisabled();
  });

  it('throws a render error when Test Error (Saved Locations) is clicked', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<SavedLocationsList items={items} onRefetch={vi.fn()} onRemove={vi.fn()} />);

    expect(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Test Error (Saved Locations)' }));
    }).toThrow('Simulated render crash inside SavedLocationsList.');

    consoleErrorSpy.mockRestore();
  });
});

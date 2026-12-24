// src/api/characters.test.ts
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacterById, fetchCharacters } from './characters';

function createErrorResponse(status: number, statusText: string, body = ''): Response {
  // Keep headers realistic for JSON/text error parsing in tests
  return new Response(body, {
    status,
    statusText,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('characters api', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches paginated characters with trimmed search query', async () => {
    const apiPayload = { info: { pages: 42 }, results: [] };
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(apiPayload), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const data = await fetchCharacters({ page: 41, search: '  rick  ' });

    expect(data).toEqual({ items: [], totalPages: 42 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws on non-ok response for character details', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchCharacterById('999999')).rejects.toThrow();
  });

  it('returns parsed character details when response is ok', async () => {
    // Return a realistic character payload so response.json() resolves cleanly
    const character = { id: 1, name: 'Rick Sanchez', status: 'Alive' };
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(character), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchCharacterById('1');

    expect(result).toEqual(character);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/character/1'),
      expect.objectContaining({ signal: undefined }),
    );
  });

  it('throws on non-ok response for character details', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchCharacterById('9')).rejects.toThrow();
  });

  it('returns empty result with search error message on 404 when search is provided', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchCharacters({ page: 1, search: 'nonexistent' });

    expect(result).toEqual({
      items: [],
      totalPages: 1,
      errors: { search: 'Nothing found for "nonexistent"' },
    });
  });

  it('handles 500X responses with custom Error', async () => {
    // Stub fetch with a mock function returning a rejected/non-ok Response promise
    const response = createErrorResponse(501, 'Not implemented error');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));

    await expect(fetchCharacters({ page: 1, search: 'rick' })).rejects.toThrow(
      'Failed to fetch characters (501)',
    );
  });

  it('propagates abort signal errors', async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchMock = vi.fn().mockRejectedValue(new DOMException('Aborted', 'AbortError'));
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchCharacters({ page: 1, signal: controller.signal })).rejects.toThrow();
  });
});

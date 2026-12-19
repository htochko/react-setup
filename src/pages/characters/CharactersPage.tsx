// src/pages/characters/CharactersPage.tsx
import { useEffect, useState } from 'react';
import {
  Link,
  Outlet,
  useNavigate,
  useParams,
  useSearch,
  useLoaderData,
} from '@tanstack/react-router';
import { Paginator } from '../../components/Paginator';
import { SearchInput, type SearchInputHandle } from '../../components/SearchInput';
import { HighlightMatch } from '../../components/HighlightMatch';

const MIN_SEARCH_CHARS = 3;
const SEARCH_DEBOUNCE_MS = 300;

export function CharactersPage() {
  const { characterId } = useParams({ strict: false });
  const { page = 1, search } = useSearch({ from: '/characters' });
  const navigate = useNavigate({ from: '/characters' });
  const { items, totalPages } = useLoaderData({ from: '/characters' });

  const [draft, setDraft] = useState(search ?? '');

  const currentSearch = search ?? '';
  const [syncedSearch, setSyncedSearch] = useState(currentSearch);

  if (currentSearch !== syncedSearch) {
    setSyncedSearch(currentSearch);
    setDraft(currentSearch);
  }

  // Wait 300ms after typing stops; only commit >= 3 chars (or empty to clear)
  useEffect(() => {
    const trimmed = draft.trim();
    if (trimmed.length > 0 && trimmed.length < MIN_SEARCH_CHARS) return;

    const nextSearch = trimmed.length >= MIN_SEARCH_CHARS ? trimmed : undefined;
    if (nextSearch === search) return;

    const timer = window.setTimeout(() => {
      navigate({
        search: (prev) => ({
          ...prev,
          search: nextSearch,
          page: 1,
        }),
        replace: true,
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [draft, search, navigate]);

  const title = characterId ? `Character: ${characterId}` : 'Characters';

  const handlePageChange = (nextPage: number) => {
    searchInputRef.current?.cancelPendingSearch();
    navigate({
      search: (prev) => ({ ...prev, page: nextPage }),
    });
  };

  return (
    <section>
      <h1>{title}</h1>

      <label htmlFor="characters-page">Page: {page}</label>
      <select
        id="characters-page"
        value={page}
        onChange={(e) => handlePageChange(Number(e.target.value))}
      >
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>

      <div className="search-box">
        <input
          type="search"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Search characters (min 3 letters)..."
          aria-label="Search characters"
        />
      </div>

      <ul>
        {items.map(({ id, name, status, species, gender }) => (
          <li key={id}>
            <Link
              to="/characters/$characterId"
              params={{ characterId: id.toString() }}
              search={(prev) => ({ ...prev, page: prev.page ?? 1, search: prev?.search })}
              activeProps={
                id === Number(characterId)
                  ? { className: 'is-selected', 'aria-current': 'page' }
                  : {}
              }
            >
              {name} | species: {species} | gender: {gender} | status: {status}
            </Link>
          </li>
        ))}
      </ul>

      <Paginator
        currentPage={page}
        totalPages={totalPages}
        to={characterId ? '/characters/$characterId' : '/characters'}
        search={(targetPage) => (prev) => ({ ...prev, page: targetPage })}
      />

      {/* Nested /characters/$characterId route renders here */}
      <Outlet />
    </section>
  );
}

/**
 * 
 navigate({
      to: characterId ? '/characters/$characterId' : '/characters',
      ...(characterId ? { params: { characterId } } : {}),
      search: (prev) => ({
        ...prev,
        search: nextSearch,
        page: 1,
      }),
      replace: true,
    });
 */

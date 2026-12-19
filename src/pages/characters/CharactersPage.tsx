// src/pages/characters/CharactersPage.tsx
import {
  Link,
  Outlet,
  useNavigate,
  useParams,
  useSearch,
  useLoaderData,
} from '@tanstack/react-router';
import { Paginator } from '../../components/Paginator';

export function CharactersPage() {
  const { characterId } = useParams({ strict: false });
  const { page = 1, search } = useSearch({ from: '/characters' });
  const navigate = useNavigate({ from: '/characters' });

  const title = characterId ? `Character: ${characterId}` : 'Characters';

  const { items, totalPages } = useLoaderData({ from: '/characters' });

  const handlePageChange = (nextPage: number) => {
    navigate({
      // Preserve existing search params and update only page
      search: (prev) => ({ ...prev, page: nextPage }),
    });
  };

  const handleSearchChange = (value: string) => {
    navigate({
      // Reset to page 1 whenever the search query changes
      search: (prev) => ({
        ...prev,
        search: value || undefined,
        page: 1,
      }),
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
        <option value={1}>1</option>
        <option value={2}>2</option>
      </select>

      <input
        type="search"
        value={search ?? ''}
        onChange={(e) => handleSearchChange(e.target.value)}
        placeholder="Search characters..."
      />

      <ul>
        {items.map(({ id, name, status, species, gender }) => (
          <li key={id}>
            <Link
              to="/characters/$characterId"
              params={{ characterId: id.toString() }}
              search={(prev) => ({ ...prev, page: prev.page ?? 1 })}
              activeProps={
                id === Number(characterId)
                  ? { className: 'is-selected', 'aria-current': 'page' }
                  : {}
              }
            >
              {name} | species: {species} | gender: gender {gender} | status {status}
            </Link>
          </li>
        ))}
      </ul>
      <Paginator
        currentPage={page}
        totalPages={totalPages}
        renderLink={({ page: targetPage, isCurrent, className }) => (
          <Link
            to={characterId ? '/characters/$characterId' : '/characters'}
            search={(prev) => ({ ...prev, page: targetPage })}
            aria-current={isCurrent ? 'page' : undefined}
            className={className}
          >
            {targetPage}
          </Link>
        )}
      />
      {/* Nested /characters/$characterId route renders here */}
      <Outlet />
    </section>
  );
}

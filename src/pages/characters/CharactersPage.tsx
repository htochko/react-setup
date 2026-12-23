// src/pages/characters/CharactersPage.tsx
import { useRef } from 'react';
import {
  Link,
  Outlet,
  useNavigate,
  useParams,
  useSearch,
  useLoaderData,
} from '@tanstack/react-router';
import { Paginator } from '../../components/Paginator';
import {
  SearchInput,
  type SearchInputHandle,
  MIN_SEARCH_CHARS,
} from '../../components/SearchInput';
import { HighlightMatch } from '../../components/HighlightMatch';
import { Badges } from '../../components/Badges';

export function CharactersPage() {
  const { characterId } = useParams({ strict: false });
  const { page = 1, search } = useSearch({ from: '/characters' });
  const navigate = useNavigate({ from: '/characters' });
  const { items, totalPages, errors } = useLoaderData({ from: '/characters' });
  const title = characterId ? `Character: #${characterId}` : 'Character Catalog';

  const searchInputRef = useRef<SearchInputHandle>(null);

  const handlePageChange = (nextPage: number) => {
    searchInputRef.current?.cancelPendingSearch();
    navigate({
      search: (prev) => ({ ...prev, page: nextPage }),
    });
  };

  return (
    <section>
      <h1>{title}</h1>
      <div className="characters-toolbar">
        <div className="search-box">
          <SearchInput
            ref={searchInputRef}
            initialValue={search ?? ''}
            itemsName="characters"
            onCommitSearch={(nextSearch) => {
              const pageParam =
                nextSearch !== undefined && nextSearch?.trim().length >= MIN_SEARCH_CHARS
                  ? { page: 1 }
                  : null;
              navigate({
                to: characterId ? '/characters/$characterId' : '/characters',
                ...(characterId ? { params: { characterId } } : {}),
                search: (prev) => ({
                  ...prev,
                  search: nextSearch,
                  ...pageParam,
                }),
                replace: true,
              });
            }}
          ></SearchInput>
          <span className="search-error-message">{errors?.search ? errors.search : ''}</span>
        </div>
        <div className="page-select-group">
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
        </div>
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
              activeOptions={{ includeSearch: false }}
            >
              <span>
                <HighlightMatch text={name} query={search} />
              </span>
              <Badges gender={gender} species={species} status={status} />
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

      <aside className="characters-detail-pane" aria-label="Character detail">
        <Outlet />
      </aside>
    </section>
  );
}

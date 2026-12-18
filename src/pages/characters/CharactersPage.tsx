// /src/pages/characters/CharactersPage.tsx
import { Link, Outlet, useParams } from '@tanstack/react-router';

export function CharactersPage() {
  const { characterId } = useParams({ strict: false });

  const title = characterId ? `Character: ${characterId}` : 'Characters';

  return (
    <section>
      <h1>{title}</h1>

      <ul>
        {/* Example list item highlighting the selected character */}
        <li>
          <Link
            to="/characters/$characterId"
            params={{ characterId: 'kolobok' }}
            activeProps={{ className: 'is-selected', 'aria-current': 'page' }}
          >
            Kolobok
          </Link>
        </li>
      </ul>

      {/* Nested /characters/$characterId route renders here */}
      <Outlet />
    </section>
  );
}

// /src/pages/character/CharacterPage.tsx
import { Link } from '@tanstack/react-router';
import { useLoaderData } from '@tanstack/react-router';
import { Badges } from '../../components/Badges';

export interface CharacterProps {
  characterId: string;
}

export function CharacterPage(props: CharacterProps) {
  const character = useLoaderData({ from: '/characters/$characterId' });
  return (
    <section data-character_id={props.characterId}>
      <Link
        to="/characters"
        search={(prev) => ({ ...prev, page: prev.page ?? 1, search: prev?.search })}
        aria-label="Close character"
      >
        ×
      </Link>
      <h2>{character.name}</h2>
      <p>
        <Badges gender={character.gender} species={character.species} status={character.status} />
      </p>
      <img
        src={character.image}
        loading="lazy"
        alt={`Character ${character.name} in one of it's famous episode context at ${character.location.name}`}
      />
    </section>
  );
}

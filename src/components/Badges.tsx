import type { Character } from '../api/characters';

export function Badges(props: Partial<Character>) {
  return (
    <span className="character-badges">
      <span className="badge badge--species" aria-label={`Species: ${props.species}`}>
        {props.species}
      </span>
      <span className="badge badge--gender" aria-label={`Gender: ${props.gender}`}>
        {props.gender}
      </span>
      <span
        className={`badge badge--status badge--${props.status?.toLowerCase()}`}
        aria-label={`Status: ${props.status}`}
      >
        {props.status}
      </span>
    </span>
  );
}

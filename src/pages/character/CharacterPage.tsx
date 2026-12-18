// /src/pages/character/CharacterPage.tsx

export interface CharacterProps {
  characterId: string;
}

export function CharacterPage(props: CharacterProps) {
  return <p>{props.characterId} goes here.</p>;
}

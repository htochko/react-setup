// src/api/characters.ts
export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  gender: string;
  image: string;
}

export interface Location {
  name: string;
  url: string;
}
export interface CharacterDetails extends Character {
  origin: Location;
  location: Location;
  episode: string[];
}

export interface CharactersPageResult {
  items: Character[];
  totalPages: number;
  errors?: { search: string } | null;
}

interface ApiInfo {
  pages: number;
}

interface ApiCharactersResponse {
  info: ApiInfo;
  results: Character[];
}

export interface FetchCharactersParams {
  page: number;
  search?: string;
  signal?: AbortSignal;
}

const BASE_URL = 'https://rickandmortyapi.com/api';

export async function fetchCharacters({
  page,
  search,
  signal,
}: FetchCharactersParams): Promise<CharactersPageResult> {
  const url = new URL(`${BASE_URL}/character`);
  url.searchParams.set('page', String(page));

  if (search) {
    url.searchParams.set('name', search);
  }

  const response = await fetch(url.toString(), { signal });

  // Rick and Morty API returns 404 when a filter matches no characters
  if (response.status === 404) {
    let errors = null;
    const respond = { items: [], totalPages: 1 };

    if (search) {
      errors = { errors: { search: `Nothing found for "${search}"` } };
    }
    return Object.assign(respond, errors);
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch characters (${response.status})`);
  }

  const data = (await response.json()) as ApiCharactersResponse;

  return {
    items: data.results ?? [],
    totalPages: data.info?.pages ?? 1,
  };
}

export async function fetchCharacterById(
  characterId: string,
  signal?: AbortSignal,
): Promise<CharacterDetails> {
  const response = await fetch(`${BASE_URL}/character/${encodeURIComponent(characterId)}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch character ${characterId} (${response.status})`);
  }

  return (await response.json()) as CharacterDetails;
}

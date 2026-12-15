// src/services/geocoding.ts
export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country_code?: string;
  admin1?: string;
  population?: number;
  feature_code?: string;
  postcodes?: string[];
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

const POPULATED_PLACE_CODES = new Set([
  'PPL',
  'PPLA',
  'PPLA2',
  'PPLA3',
  'PPLA4',
  'PPLC',
  'PPLF',
  'PPLL',
  'PPLQ',
  'PPLR',
  'PPLS',
  'PPLW',
  'PPLX',
]);

function looksLikePostalCode(query: string): boolean {
  const trimmed = query.trim();
  // Reject pure digits or hyphenated/spaced numeric postal patterns
  return /^[0-9]{2,6}(-[0-9]{2,4})?$/u.test(trimmed);
}

export async function searchCities(
  rawQuery: string,
  countryCode?: string,
): Promise<GeocodingResult[]> {
  const cityPart = rawQuery.split(',')[0]?.trim() ?? '';
  if (cityPart.length < 2 || looksLikePostalCode(cityPart)) {
    return [];
  }

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', rawQuery.trim());
  url.searchParams.set('count', '50');
  url.searchParams.set('format', 'json');
  if (countryCode) {
    url.searchParams.set('countryCode', countryCode);
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Geocoding request failed: ${res.status}`);
  }

  const data = (await res.json()) as GeocodingResponse;
  const results = data.results ?? [];

  // Keep populated place feature codes and sort larger cities first
  const filtered = results.filter(
    (item) => item.feature_code && POPULATED_PLACE_CODES.has(item.feature_code),
  );
  return [...filtered].sort(
    (a: GeocodingResult, b: GeocodingResult) => (b.population ?? 0) - (a.population ?? 0),
  );
}

// src/utils/assetsUrl.test.ts
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getPublicAssetUrl } from './assetsUrl';

afterEach((): void => {
  vi.unstubAllEnvs();
});

describe('getPublicAssetUrl', (): void => {
  it('normalizes leading slash against Vite BASE_URL', (): void => {
    vi.stubEnv('BASE_URL', '/rs-react-setup/');

    expect(getPublicAssetUrl('/images/poker.png')).toBe('/rs-react-setup/images/poker.png');
  });

  it('handles relative asset paths without a leading slash', (): void => {
    vi.stubEnv('BASE_URL', '/');

    expect(getPublicAssetUrl('images/retro.png')).toBe('/images/retro.png');
  });
});

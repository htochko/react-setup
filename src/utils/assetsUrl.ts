// src/utils/assetUrl.ts
// Resolve public/ paths safely for both root domains and GitHub Pages subpaths
export const getPublicAssetUrl = (path: string): string => {
  const normalizedPath: string = path.startsWith('/') ? path.slice(1) : path;
  return `${import.meta.env.BASE_URL}${normalizedPath}`;
};

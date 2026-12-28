// src/store/categorySelectors.ts
import type { Product } from '../types/shop';

export interface CategoryFacet {
  name: string;
  count: number;
}

export function computeCategoryFacets(products: readonly Product[]): CategoryFacet[] {
  const counts: Map<string, number> = products.reduce(
    (acc: Map<string, number>, product: Product): Map<string, number> => {
      const name: string = product.category.trim();
      acc.set(name, (acc.get(name) ?? 0) + 1);
      return acc;
    },
    new Map<string, number>(),
  );

  return Array.from(counts.entries())
    .map(([name, count]: [string, number]): CategoryFacet => ({ name, count }))
    .toSorted((a: CategoryFacet, b: CategoryFacet): number => a.name.localeCompare(b.name));
}

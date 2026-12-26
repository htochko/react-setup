// src/components/CategoryFilter.tsx
import { useMemo } from 'react';
import type { JSX } from 'react';
import { computeCategoryFacets } from '../store/categorySelectors';
import { selectProducts } from '../store/shopSelectors';
import { useShopStore } from '../store/shopStore';
import type { CategoryFacet } from '../store/categorySelectors';
import type { Product } from '../types/shop';

interface CategoryFilterProps {
  selectedCategory: string;
  onSelect: (category: string) => void;
}

// Memoize facets directly in the component without a separate hook file
export const CategoryFilter = ({
  selectedCategory,
  onSelect,
}: CategoryFilterProps): JSX.Element => {
  const products: readonly Product[] = useShopStore(selectProducts);
  const facets: CategoryFacet[] = useMemo(
    (): CategoryFacet[] => computeCategoryFacets(products),
    [products],
  );

  return (
    <fieldset>
      <legend>Product categories</legend>
      <button type="button" onClick={(): void => onSelect('all')}>
        All
      </button>
      {facets.map((facet: CategoryFacet): JSX.Element => (
        <button
          key={facet.name}
          type="button"
          aria-pressed={selectedCategory === facet.name}
          onClick={(): void => onSelect(facet.name)}
        >
          {facet.name} ({facet.count})
        </button>
      ))}
    </fieldset>
  );
};

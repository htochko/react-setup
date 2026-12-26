/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */
import { useEffect, useState } from 'react';
import type { JSX } from 'react';
import productsData from './data/products.json';
import { CategoryFilter } from './components/CategoryFilter';
import { CartBadge } from './components/CartBadge';
import { useShopStore } from './store/shopStore';
import type { Product } from './types/shop';

// Hydrate the Zustand catalog once and wire the minimal store consumers
export const App = (): JSX.Element => {
  const setProducts: (products: readonly Product[]) => void = useShopStore(
    (state) => state.setProducts,
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect((): void => {
    setProducts(productsData as readonly Product[]);
  }, [setProducts]);

  return (
    <main>
      <header>
        <h1>Agile Printables Mini-Shop</h1>
        <CartBadge />
      </header>
      <CategoryFilter selectedCategory={selectedCategory} onSelect={setSelectedCategory} />
    </main>
  );
};

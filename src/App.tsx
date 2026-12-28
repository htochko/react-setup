/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */
import { useState, useCallback, type JSX } from 'react';
import { CategoryFilter } from './components/CategoryFilter';
import { ProductGrid } from './components/ProductGrid';
import { useShopStore } from './store/shopStore';
import type { Product } from './types/shop';
import { selectProducts } from './store/shopSelectors';
import { CartUiProvider } from './context/CartUiContext';
import { CartSummaryFlyout } from './components/CartSummaryFlyout';
import { ThemeProvider } from './context/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';

export const App = (): JSX.Element => {
  const products: readonly Product[] = useShopStore(selectProducts);
  const addToCart = useShopStore((state) => state.addToCart);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const handleAddToCart = useCallback(
    (product: Product): void => {
      addToCart(product);
    },
    [addToCart],
  );

  return (
    <ThemeProvider>
      <CartUiProvider>
        <main>
          <header>
            <h1>Agile Printables Mini-Shop</h1>
            <CategoryFilter selectedCategory={selectedCategory} onSelect={setSelectedCategory} />
            <ThemeToggle />
          </header>
          <ProductGrid
            products={products}
            selectedCategory={selectedCategory}
            onAddToCart={handleAddToCart}
          />
        </main>
        <CartSummaryFlyout />
      </CartUiProvider>
    </ThemeProvider>
  );
};

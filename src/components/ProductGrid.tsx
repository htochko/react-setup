// src/components/ProductGrid.tsx
import { memo, type JSX } from 'react';
import type { Product } from '../types/shop';
import { getPublicAssetUrl } from '../utils/assetsUrl';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

// Memoize each card so unrelated cart mutations do not re-render every tile
const ProductCard = memo(function ProductCard({
  product,
  onAddToCart,
}: ProductCardProps): JSX.Element {
  return (
    <article data-testid={`product-card-${product.id}`}>
      <img
        src={getPublicAssetUrl(product.image)}
        alt={product.title}
        width={370}
        height={640}
        loading="lazy"
      />
      <h2>{product.title}</h2>
      <p>{product.description}</p>
      <span>€{product.price.toFixed(2)}</span>
      <button type="button" onClick={(): void => onAddToCart(product)}>
        Add to cart
      </button>
    </article>
  );
});

interface ProductGridProps {
  products: readonly Product[];
  selectedCategory: string;
  onAddToCart: (product: Product) => void;
}

export function ProductGrid({
  products,
  selectedCategory,
  onAddToCart,
}: ProductGridProps): JSX.Element {
  const visibleProducts: readonly Product[] =
    selectedCategory === 'all'
      ? products
      : products.filter((product: Product): boolean => product.category === selectedCategory);

  if (visibleProducts.length === 0) {
    return <p>No products found in this category.</p>;
  }

  return (
    <section aria-label="Product catalog">
      {visibleProducts.map((product: Product): JSX.Element => (
        <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
      ))}
    </section>
  );
}

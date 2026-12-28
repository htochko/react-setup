// src/types/shop.ts
export interface ProductRating {
  rate: number;
  count: number;
}

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: ProductRating;
  // Optional domain fields for downloadable Scrum/IT printables
  format?: 'pdf-a4' | 'svg-pack' | 'print-bundle';
}

export interface CartItem {
  product: Product;
  quantity: number;
}

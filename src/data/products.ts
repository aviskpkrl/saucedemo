/**
 * Product catalogue as published by SauceDemo.
 * `id` is the value SauceDemo stores in localStorage("cart-contents"),
 * `slug` is the suffix of its data-test ids (add-to-cart-<slug>).
 */
export interface Product {
  id: number;
  name: string;
  price: number;
  slug: string;
}

export const PRODUCTS = {
  backpack: { id: 4, name: 'Sauce Labs Backpack', price: 29.99, slug: 'sauce-labs-backpack' },
  bikeLight: { id: 0, name: 'Sauce Labs Bike Light', price: 9.99, slug: 'sauce-labs-bike-light' },
  boltTShirt: {
    id: 1,
    name: 'Sauce Labs Bolt T-Shirt',
    price: 15.99,
    slug: 'sauce-labs-bolt-t-shirt',
  },
  fleeceJacket: {
    id: 5,
    name: 'Sauce Labs Fleece Jacket',
    price: 49.99,
    slug: 'sauce-labs-fleece-jacket',
  },
  onesie: { id: 2, name: 'Sauce Labs Onesie', price: 7.99, slug: 'sauce-labs-onesie' },
  redTShirt: {
    id: 3,
    name: 'Test.allTheThings() T-Shirt (Red)',
    price: 15.99,
    slug: 'test.allthethings()-t-shirt-(red)',
  },
} as const satisfies Record<string, Product>;

export type ProductKey = keyof typeof PRODUCTS;
export const ALL_PRODUCTS: Product[] = Object.values(PRODUCTS);

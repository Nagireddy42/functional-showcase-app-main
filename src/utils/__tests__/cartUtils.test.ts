import { describe, it, expect } from 'vitest';
import {
  addToCart,
  removeFromCart,
  updateCartQuantity,
  getCartItemCount,
  isInCart,
  // Intentionally NOT importing: getCartItemQuantity, clearCart, validateCartStock
} from '../cartUtils';
import { CartItem, Product } from '@/types/product';

describe('cartUtils', () => {
  const mockProduct1: Product = {
    id: '1',
    name: 'Product 1',
    description: 'Test product',
    price: 10,
    category: 'test',
    image: '',
    rating: 4,
    reviewCount: 0,
    inStock: true,
    stockQuantity: 10,
    tags: [],
    createdAt: '2024-01-01',
  };

  const mockProduct2: Product = {
    id: '2',
    name: 'Product 2',
    description: 'Test product',
    price: 20,
    category: 'test',
    image: '',
    rating: 4,
    reviewCount: 0,
    inStock: true,
    stockQuantity: 5,
    tags: [],
    createdAt: '2024-01-01',
  };

  const outOfStockProduct: Product = {
    id: '3',
    name: 'Out of Stock',
    description: 'Test',
    price: 15,
    category: 'test',
    image: '',
    rating: 4,
    reviewCount: 0,
    inStock: false,
    stockQuantity: 0,
    tags: [],
    createdAt: '2024-01-01',
  };

  describe('addToCart', () => {
    it('should add a new product to empty cart', () => {
      const cart: CartItem[] = [];
      const result = addToCart(cart, mockProduct1, 2);
      
      expect(result).toHaveLength(1);
      expect(result[0].product.id).toBe('1');
      expect(result[0].quantity).toBe(2);
    });

    it('should increase quantity if product already exists', () => {
      const cart: CartItem[] = [{ product: mockProduct1, quantity: 2 }];
      const result = addToCart(cart, mockProduct1, 3);
      
      expect(result).toHaveLength(1);
      expect(result[0].quantity).toBe(5);
    });

    it('should not exceed stock quantity', () => {
      const cart: CartItem[] = [{ product: mockProduct2, quantity: 3 }];
      const result = addToCart(cart, mockProduct2, 5); // Stock is 5, already have 3
      
      expect(result[0].quantity).toBe(5); // Should cap at stock quantity
    });

    it('should not add out of stock products', () => {
      const cart: CartItem[] = [];
      const result = addToCart(cart, outOfStockProduct, 1);
      
      expect(result).toHaveLength(0);
    });

    it('should not add with zero or negative quantity', () => {
      const cart: CartItem[] = [];
      expect(addToCart(cart, mockProduct1, 0)).toHaveLength(0);
      expect(addToCart(cart, mockProduct1, -1)).toHaveLength(0);
    });
  });

  describe('removeFromCart', () => {
    it('should remove product from cart', () => {
      const cart: CartItem[] = [
        { product: mockProduct1, quantity: 2 },
        { product: mockProduct2, quantity: 1 },
      ];
      
      const result = removeFromCart(cart, '1');
      
      expect(result).toHaveLength(1);
      expect(result[0].product.id).toBe('2');
    });

    it('should return empty array if removing from single item cart', () => {
      const cart: CartItem[] = [{ product: mockProduct1, quantity: 1 }];
      const result = removeFromCart(cart, '1');
      
      expect(result).toHaveLength(0);
    });

    it('should return same cart if product not found', () => {
      const cart: CartItem[] = [{ product: mockProduct1, quantity: 1 }];
      const result = removeFromCart(cart, '999');
      
      expect(result).toHaveLength(1);
      expect(result).toEqual(cart);
    });
  });

  describe('updateCartQuantity', () => {
    it('should update quantity of existing item', () => {
      const cart: CartItem[] = [{ product: mockProduct1, quantity: 2 }];
      const result = updateCartQuantity(cart, '1', 5);
      
      expect(result[0].quantity).toBe(5);
    });

    it('should remove item if quantity is zero or negative', () => {
      const cart: CartItem[] = [{ product: mockProduct1, quantity: 2 }];
      const result = updateCartQuantity(cart, '1', 0);
      
      expect(result).toHaveLength(0);
    });

    it('should not exceed stock quantity', () => {
      const cart: CartItem[] = [{ product: mockProduct2, quantity: 2 }];
      const result = updateCartQuantity(cart, '2', 10); // Stock is 5
      
      expect(result[0].quantity).toBe(5);
    });

    it('should return same cart if product not found', () => {
      const cart: CartItem[] = [{ product: mockProduct1, quantity: 2 }];
      const result = updateCartQuantity(cart, '999', 5);
      
      expect(result).toEqual(cart);
    });
  });

  describe('getCartItemCount', () => {
    it('should return total item count', () => {
      const cart: CartItem[] = [
        { product: mockProduct1, quantity: 2 },
        { product: mockProduct2, quantity: 3 },
      ];
      
      expect(getCartItemCount(cart)).toBe(5);
    });

    it('should return 0 for empty cart', () => {
      expect(getCartItemCount([])).toBe(0);
    });

    it('should handle single item cart', () => {
      const cart: CartItem[] = [{ product: mockProduct1, quantity: 1 }];
      expect(getCartItemCount(cart)).toBe(1);
    });
  });

  describe('isInCart', () => {
    it('should return true if product is in cart', () => {
      const cart: CartItem[] = [{ product: mockProduct1, quantity: 1 }];
      expect(isInCart(cart, '1')).toBe(true);
    });

    it('should return false if product is not in cart', () => {
      const cart: CartItem[] = [{ product: mockProduct1, quantity: 1 }];
      expect(isInCart(cart, '999')).toBe(false);
    });

    it('should return false for empty cart', () => {
      expect(isInCart([], '1')).toBe(false);
    });
  });
});


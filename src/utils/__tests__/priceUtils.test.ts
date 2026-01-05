import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  calculateDiscountPercentage,
  calculateSubtotal,
  calculateTax,
  validateDiscountCode,
  calculateDiscount,
  // Intentionally NOT importing: calculateTotal, qualifiesForFreeShipping, calculateShipping
} from '../priceUtils';
import { DiscountCode, CartItem, Product } from '@/types/product';

describe('priceUtils', () => {
  describe('formatCurrency', () => {
    it('should format a number as USD currency', () => {
      expect(formatCurrency(100)).toBe('$100.00');
      expect(formatCurrency(99.99)).toBe('$99.99');
      expect(formatCurrency(0)).toBe('$0.00');
    });

    it('should format with custom currency', () => {
      expect(formatCurrency(100, 'EUR')).toContain('100.00');
    });

    it('should handle negative amounts', () => {
      expect(formatCurrency(-50)).toBe('-$50.00');
    });
  });

  describe('calculateDiscountPercentage', () => {
    it('should calculate discount percentage correctly', () => {
      expect(calculateDiscountPercentage(100, 80)).toBe(20);
      expect(calculateDiscountPercentage(100, 50)).toBe(50);
      expect(calculateDiscountPercentage(200, 150)).toBe(25);
    });

    it('should return 0 if current price is greater than or equal to original', () => {
      expect(calculateDiscountPercentage(100, 100)).toBe(0);
      expect(calculateDiscountPercentage(100, 120)).toBe(0);
    });

    it('should return 0 for invalid inputs', () => {
      expect(calculateDiscountPercentage(0, 50)).toBe(0);
      expect(calculateDiscountPercentage(-10, 50)).toBe(0);
      expect(calculateDiscountPercentage(100, -10)).toBe(0);
    });
  });

  describe('calculateSubtotal', () => {
    it('should calculate subtotal for cart items', () => {
      const product1: Product = {
        id: '1',
        name: 'Product 1',
        description: 'Test',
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

      const product2: Product = {
        id: '2',
        name: 'Product 2',
        description: 'Test',
        price: 20,
        category: 'test',
        image: '',
        rating: 4,
        reviewCount: 0,
        inStock: true,
        stockQuantity: 10,
        tags: [],
        createdAt: '2024-01-01',
      };

      const cart: CartItem[] = [
        { product: product1, quantity: 2 },
        { product: product2, quantity: 3 },
      ];

      expect(calculateSubtotal(cart)).toBe(80); // (10 * 2) + (20 * 3) = 80
    });

    it('should return 0 for empty cart', () => {
      expect(calculateSubtotal([])).toBe(0);
    });
  });

  describe('calculateTax', () => {
    it('should calculate tax with default rate', () => {
      expect(calculateTax(100)).toBe(8); // 8% default
      expect(calculateTax(50)).toBe(4);
    });

    it('should calculate tax with custom rate', () => {
      expect(calculateTax(100, 0.1)).toBe(10); // 10%
      expect(calculateTax(100, 0.05)).toBe(5); // 5%
    });

    it('should return 0 for invalid inputs', () => {
      expect(calculateTax(-10)).toBe(0);
      expect(calculateTax(100, -0.1)).toBe(0);
    });

    it('should round to 2 decimal places', () => {
      expect(calculateTax(33.33, 0.08)).toBe(2.67);
    });
  });

  describe('validateDiscountCode', () => {
    const availableCodes: DiscountCode[] = [
      {
        code: 'WELCOME10',
        type: 'percentage',
        value: 10,
        minPurchase: 50,
        expiresAt: '2025-12-31',
      },
      {
        code: 'SAVE20',
        type: 'percentage',
        value: 20,
        minPurchase: 100,
        expiresAt: '2025-12-31',
      },
      {
        code: 'EXPIRED',
        type: 'fixed',
        value: 15,
        minPurchase: 0,
        expiresAt: '2020-01-01',
      },
    ];

    it('should validate a valid discount code', () => {
      const result = validateDiscountCode('WELCOME10', availableCodes, 100);
      expect(result).not.toBeNull();
      expect(result?.code).toBe('WELCOME10');
    });

    it('should return null for invalid code', () => {
      expect(validateDiscountCode('INVALID', availableCodes, 100)).toBeNull();
    });

    it('should return null for expired code', () => {
      expect(validateDiscountCode('EXPIRED', availableCodes, 100)).toBeNull();
    });

    it('should return null if subtotal is below minimum purchase', () => {
      expect(validateDiscountCode('SAVE20', availableCodes, 50)).toBeNull();
    });

    it('should be case insensitive', () => {
      const result = validateDiscountCode('welcome10', availableCodes, 100);
      expect(result).not.toBeNull();
      expect(result?.code).toBe('WELCOME10');
    });
  });

  describe('calculateDiscount', () => {
    const discountCode: DiscountCode = {
      code: 'WELCOME10',
      type: 'percentage',
      value: 10,
      minPurchase: 50,
      expiresAt: '2025-12-31',
    };

    const fixedDiscountCode: DiscountCode = {
      code: 'FLAT15',
      type: 'fixed',
      value: 15,
      minPurchase: 0,
      expiresAt: '2025-12-31',
    };

    it('should calculate percentage discount', () => {
      expect(calculateDiscount(100, discountCode)).toBe(10);
      expect(calculateDiscount(200, discountCode)).toBe(20);
    });

    it('should calculate fixed discount', () => {
      expect(calculateDiscount(100, fixedDiscountCode)).toBe(15);
      expect(calculateDiscount(10, fixedDiscountCode)).toBe(10); // Should not exceed subtotal
    });

    it('should return 0 for null discount code', () => {
      expect(calculateDiscount(100, null)).toBe(0);
    });

    it('should return 0 for invalid subtotal', () => {
      expect(calculateDiscount(0, discountCode)).toBe(0);
      expect(calculateDiscount(-10, discountCode)).toBe(0);
    });

    it('should round to 2 decimal places', () => {
      const code: DiscountCode = {
        code: 'TEST',
        type: 'percentage',
        value: 33.33,
        minPurchase: 0,
        expiresAt: '2025-12-31',
      };
      expect(calculateDiscount(100, code)).toBe(33.33);
    });
  });
});


import { CartItem, DiscountCode } from '@/types/product';

/**
 * Formats a number as currency
 * @param amount - The amount to format
 * @param currency - The currency code (default: USD)
 * @returns Formatted currency string
 */
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Calculates the discount percentage between original and current price
 * @param originalPrice - The original price
 * @param currentPrice - The current/sale price
 * @returns Discount percentage (0-100)
 */
export function calculateDiscountPercentage(originalPrice: number, currentPrice: number): number {
  if (originalPrice <= 0 || currentPrice < 0) return 0;
  if (currentPrice >= originalPrice) return 0;
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
}

/**
 * Calculates subtotal for cart items
 * @param items - Array of cart items
 * @returns Subtotal amount
 */
export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((total, item) => {
    return total + (item.product.price * item.quantity);
  }, 0);
}

/**
 * Calculates tax amount
 * @param subtotal - The subtotal amount
 * @param taxRate - The tax rate as a decimal (e.g., 0.08 for 8%)
 * @returns Tax amount
 */
export function calculateTax(subtotal: number, taxRate: number = 0.08): number {
  if (subtotal < 0 || taxRate < 0) return 0;
  return Math.round(subtotal * taxRate * 100) / 100;
}

/**
 * Validates a discount code
 * @param code - The discount code to validate
 * @param availableCodes - Array of valid discount codes
 * @param subtotal - Current cart subtotal
 * @returns The valid discount code or null
 */
export function validateDiscountCode(
  code: string,
  availableCodes: DiscountCode[],
  subtotal: number
): DiscountCode | null {
  const normalizedCode = code.trim().toUpperCase();
  const discountCode = availableCodes.find(
    (dc) => dc.code.toUpperCase() === normalizedCode
  );

  if (!discountCode) return null;
  
  const expirationDate = new Date(discountCode.expiresAt);
  if (expirationDate < new Date()) return null;
  
  if (subtotal < discountCode.minPurchase) return null;

  return discountCode;
}

/**
 * Calculates discount amount based on discount code
 * @param subtotal - The subtotal amount
 * @param discountCode - The discount code to apply
 * @returns Discount amount
 */
export function calculateDiscount(subtotal: number, discountCode: DiscountCode | null): number {
  if (!discountCode || subtotal <= 0) return 0;

  if (discountCode.type === 'percentage') {
    return Math.round((subtotal * discountCode.value / 100) * 100) / 100;
  }

  return Math.min(discountCode.value, subtotal);
}

/**
 * Calculates the final total
 * @param subtotal - The subtotal amount
 * @param tax - The tax amount
 * @param discount - The discount amount
 * @param shippingCost - The shipping cost
 * @returns Final total
 */
export function calculateTotal(
  subtotal: number,
  tax: number,
  discount: number = 0,
  shippingCost: number = 0
): number {
  const total = subtotal + tax - discount + shippingCost;
  return Math.max(0, Math.round(total * 100) / 100);
}

/**
 * Determines if free shipping applies
 * @param subtotal - The subtotal amount
 * @param threshold - Free shipping threshold (default: 100)
 * @returns Boolean indicating if free shipping applies
 */
export function qualifiesForFreeShipping(subtotal: number, threshold: number = 100): boolean {
  return subtotal >= threshold;
}

/**
 * Calculates shipping cost
 * @param subtotal - The subtotal amount
 * @param baseCost - Base shipping cost
 * @param freeShippingThreshold - Threshold for free shipping
 * @returns Shipping cost
 */
export function calculateShipping(
  subtotal: number,
  baseCost: number = 9.99,
  freeShippingThreshold: number = 100
): number {
  if (qualifiesForFreeShipping(subtotal, freeShippingThreshold)) return 0;
  return baseCost;
}

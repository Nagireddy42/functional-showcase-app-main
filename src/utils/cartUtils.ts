import { CartItem, Product } from '@/types/product';

/**
 * Adds a product to the cart or increases quantity if already exists
 * @param cart - Current cart items
 * @param product - Product to add
 * @param quantity - Quantity to add (default: 1)
 * @returns Updated cart items
 */
export function addToCart(cart: CartItem[], product: Product, quantity: number = 1): CartItem[] {
  if (quantity <= 0) return cart;
  if (!product.inStock) return cart;

  const existingIndex = cart.findIndex((item) => item.product.id === product.id);

  if (existingIndex >= 0) {
    const newQuantity = cart[existingIndex].quantity + quantity;
    const maxQuantity = Math.min(newQuantity, product.stockQuantity);
    
    return cart.map((item, index) =>
      index === existingIndex ? { ...item, quantity: maxQuantity } : item
    );
  }

  const addQuantity = Math.min(quantity, product.stockQuantity);
  return [...cart, { product, quantity: addQuantity }];
}

/**
 * Removes a product from the cart
 * @param cart - Current cart items
 * @param productId - ID of product to remove
 * @returns Updated cart items
 */
export function removeFromCart(cart: CartItem[], productId: string): CartItem[] {
  return cart.filter((item) => item.product.id !== productId);
}

/**
 * Updates the quantity of a cart item
 * @param cart - Current cart items
 * @param productId - ID of product to update
 * @param quantity - New quantity
 * @returns Updated cart items
 */
export function updateCartQuantity(
  cart: CartItem[],
  productId: string,
  quantity: number
): CartItem[] {
  if (quantity <= 0) {
    return removeFromCart(cart, productId);
  }

  return cart.map((item) => {
    if (item.product.id === productId) {
      const newQuantity = Math.min(quantity, item.product.stockQuantity);
      return { ...item, quantity: newQuantity };
    }
    return item;
  });
}

/**
 * Gets the total number of items in the cart
 * @param cart - Current cart items
 * @returns Total item count
 */
export function getCartItemCount(cart: CartItem[]): number {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

/**
 * Checks if a product is in the cart
 * @param cart - Current cart items
 * @param productId - ID of product to check
 * @returns Boolean indicating if product is in cart
 */
export function isInCart(cart: CartItem[], productId: string): boolean {
  return cart.some((item) => item.product.id === productId);
}

/**
 * Gets the quantity of a specific product in the cart
 * @param cart - Current cart items
 * @param productId - ID of product
 * @returns Quantity in cart (0 if not in cart)
 */
export function getCartItemQuantity(cart: CartItem[], productId: string): number {
  const item = cart.find((item) => item.product.id === productId);
  return item?.quantity ?? 0;
}

/**
 * Clears all items from the cart
 * @returns Empty cart
 */
export function clearCart(): CartItem[] {
  return [];
}

/**
 * Validates cart items against current stock
 * @param cart - Current cart items
 * @returns Object with valid items and out-of-stock items
 */
export function validateCartStock(cart: CartItem[]): {
  validItems: CartItem[];
  invalidItems: CartItem[];
} {
  const validItems: CartItem[] = [];
  const invalidItems: CartItem[] = [];

  cart.forEach((item) => {
    if (!item.product.inStock || item.product.stockQuantity <= 0) {
      invalidItems.push(item);
    } else if (item.quantity > item.product.stockQuantity) {
      validItems.push({ ...item, quantity: item.product.stockQuantity });
    } else {
      validItems.push(item);
    }
  });

  return { validItems, invalidItems };
}

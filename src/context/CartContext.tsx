import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { CartItem, Product, DiscountCode } from '@/types/product';
import { addToCart, removeFromCart, updateCartQuantity, getCartItemCount, clearCart } from '@/utils/cartUtils';
import { calculateSubtotal, calculateTax, calculateDiscount, calculateTotal, calculateShipping, validateDiscountCode } from '@/utils/priceUtils';
import { discountCodes } from '@/data/products';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  tax: number;
  discount: number;
  shipping: number;
  total: number;
  appliedDiscount: DiscountCode | null;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  applyDiscountCode: (code: string) => { success: boolean; message: string };
  removeDiscountCode: () => void;
  clearAllItems: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountCode | null>(null);

  const addItem = useCallback((product: Product, quantity: number = 1) => {
    setItems((current) => addToCart(current, product, quantity));
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => removeFromCart(current, productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) => updateCartQuantity(current, productId, quantity));
  }, []);

  const clearAllItems = useCallback(() => {
    setItems(clearCart());
    setAppliedDiscount(null);
  }, []);

  const subtotal = useMemo(() => calculateSubtotal(items), [items]);
  const tax = useMemo(() => calculateTax(subtotal), [subtotal]);
  const discount = useMemo(() => calculateDiscount(subtotal, appliedDiscount), [subtotal, appliedDiscount]);
  const shipping = useMemo(() => calculateShipping(subtotal), [subtotal]);
  const total = useMemo(() => calculateTotal(subtotal, tax, discount, shipping), [subtotal, tax, discount, shipping]);
  const itemCount = useMemo(() => getCartItemCount(items), [items]);

  const applyDiscountCode = useCallback((code: string): { success: boolean; message: string } => {
    const validCode = validateDiscountCode(code, discountCodes, subtotal);
    
    if (!validCode) {
      if (!code.trim()) {
        return { success: false, message: 'Please enter a discount code' };
      }
      
      const codeExists = discountCodes.find((dc) => dc.code.toUpperCase() === code.trim().toUpperCase());
      if (codeExists) {
        if (new Date(codeExists.expiresAt) < new Date()) {
          return { success: false, message: 'This discount code has expired' };
        }
        if (subtotal < codeExists.minPurchase) {
          return { success: false, message: `Minimum purchase of $${codeExists.minPurchase} required` };
        }
      }
      
      return { success: false, message: 'Invalid discount code' };
    }

    setAppliedDiscount(validCode);
    return { 
      success: true, 
      message: validCode.type === 'percentage' 
        ? `${validCode.value}% discount applied!` 
        : `$${validCode.value} discount applied!` 
    };
  }, [subtotal]);

  const removeDiscountCode = useCallback(() => {
    setAppliedDiscount(null);
  }, []);

  const value = useMemo(() => ({
    items,
    itemCount,
    subtotal,
    tax,
    discount,
    shipping,
    total,
    appliedDiscount,
    addItem,
    removeItem,
    updateQuantity,
    applyDiscountCode,
    removeDiscountCode,
    clearAllItems,
  }), [items, itemCount, subtotal, tax, discount, shipping, total, appliedDiscount, addItem, removeItem, updateQuantity, applyDiscountCode, removeDiscountCode, clearAllItems]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

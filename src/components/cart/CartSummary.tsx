import { useState } from 'react';
import { Truck, Tag, X, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/context/CartContext';
import { formatCurrency, qualifiesForFreeShipping } from '@/utils/priceUtils';
import { useToast } from '@/hooks/use-toast';

export function CartSummary() {
  const { subtotal, tax, discount, shipping, total, appliedDiscount, applyDiscountCode, removeDiscountCode } = useCart();
  const [discountInput, setDiscountInput] = useState('');
  const { toast } = useToast();

  const freeShippingThreshold = 100;
  const amountToFreeShipping = freeShippingThreshold - subtotal;
  const hasFreeShipping = qualifiesForFreeShipping(subtotal, freeShippingThreshold);

  const handleApplyDiscount = () => {
    const result = applyDiscountCode(discountInput);
    toast({
      title: result.success ? 'Success!' : 'Error',
      description: result.message,
      variant: result.success ? 'default' : 'destructive',
    });
    if (result.success) {
      setDiscountInput('');
    }
  };

  const handleRemoveDiscount = () => {
    removeDiscountCode();
    toast({
      title: 'Discount removed',
      description: 'The discount code has been removed from your order.',
    });
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6 shadow-product">
      <h2 className="font-heading text-xl font-semibold mb-6">Order Summary</h2>

      {/* Free Shipping Progress */}
      {!hasFreeShipping && subtotal > 0 && (
        <div className="mb-6 p-4 bg-secondary/50 rounded-lg">
          <div className="flex items-center gap-2 text-sm mb-2">
            <Truck className="h-4 w-4 text-muted-foreground" />
            <span>Add {formatCurrency(amountToFreeShipping)} more for free shipping!</span>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {hasFreeShipping && subtotal > 0 && (
        <div className="mb-6 p-4 bg-success/10 rounded-lg flex items-center gap-2 text-sm text-success">
          <CheckCircle className="h-4 w-4" />
          <span>You've unlocked free shipping!</span>
        </div>
      )}

      {/* Discount Code */}
      <div className="mb-6">
        {appliedDiscount ? (
          <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">{appliedDiscount.code}</span>
              <span className="text-sm text-muted-foreground">
                ({appliedDiscount.type === 'percentage' 
                  ? `${appliedDiscount.value}% off` 
                  : `${formatCurrency(appliedDiscount.value)} off`})
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={handleRemoveDiscount}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Input
              placeholder="Discount code"
              value={discountInput}
              onChange={(e) => setDiscountInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleApplyDiscount()}
            />
            <Button variant="outline" onClick={handleApplyDiscount}>
              Apply
            </Button>
          </div>
        )}
      </div>

      {/* Price Breakdown */}
      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        
        {discount > 0 && (
          <div className="flex justify-between text-success">
            <span>Discount</span>
            <span>-{formatCurrency(discount)}</span>
          </div>
        )}
        
        <div className="flex justify-between">
          <span className="text-muted-foreground">Shipping</span>
          <span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-muted-foreground">Tax</span>
          <span>{formatCurrency(tax)}</span>
        </div>

        <div className="border-t border-border pt-3 mt-3">
          <div className="flex justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      {/* Checkout Button */}
      <Button className="w-full mt-6" size="lg">
        Proceed to Checkout
      </Button>

      <p className="text-xs text-muted-foreground text-center mt-4">
        Secure checkout powered by Stripe
      </p>
    </div>
  );
}

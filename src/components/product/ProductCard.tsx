import { Link } from 'react-router-dom';
import { Star, ShoppingBag } from 'lucide-react';
import { Product } from '@/types/product';
import { formatCurrency, calculateDiscountPercentage } from '@/utils/priceUtils';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const discountPercent = product.originalPrice 
    ? calculateDiscountPercentage(product.originalPrice, product.price) 
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.inStock) {
      addItem(product);
    }
  };

  return (
    <Link 
      to={`/product/${product.id}`}
      className="group block"
    >
      <div className="relative overflow-hidden rounded-lg bg-card shadow-product transition-product hover:shadow-product-hover">
        {/* Image */}
        <div className="aspect-square overflow-hidden bg-muted">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {discountPercent > 0 && (
              <span className="px-2.5 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
                -{discountPercent}%
              </span>
            )}
            {!product.inStock && (
              <span className="px-2.5 py-1 bg-muted text-muted-foreground text-xs font-medium rounded-full">
                Out of Stock
              </span>
            )}
          </div>

          {/* Quick Add Button */}
          <div className={cn(
            "absolute bottom-3 right-3 opacity-0 translate-y-2 transition-all duration-300",
            "group-hover:opacity-100 group-hover:translate-y-0"
          )}>
            <Button
              size="icon"
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className="h-10 w-10 rounded-full shadow-lg"
            >
              <ShoppingBag className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
            {product.category}
          </p>
          <h3 className="font-medium text-foreground line-clamp-1 mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          
          {/* Rating */}
          <div className="flex items-center gap-1 mb-2">
            <Star className="h-3.5 w-3.5 fill-primary text-primary" />
            <span className="text-sm font-medium">{product.rating}</span>
            <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">
                {formatCurrency(product.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

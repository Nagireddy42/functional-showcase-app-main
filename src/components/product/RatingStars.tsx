import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RatingStarsProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  reviewCount?: number;
}

export function RatingStars({
  rating,
  maxRating = 5,
  size = 'md',
  showValue = false,
  reviewCount,
}: RatingStarsProps) {
  const sizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {Array.from({ length: maxRating }).map((_, index) => {
          const fillPercentage = Math.min(100, Math.max(0, (rating - index) * 100));
          
          return (
            <div key={index} className="relative">
              <Star className={cn(sizes[size], 'text-muted')} />
              <div 
                className="absolute inset-0 overflow-hidden" 
                style={{ width: `${fillPercentage}%` }}
              >
                <Star className={cn(sizes[size], 'fill-primary text-primary')} />
              </div>
            </div>
          );
        })}
      </div>
      
      {showValue && (
        <span className={cn(textSizes[size], 'font-medium ml-1')}>
          {rating.toFixed(1)}
        </span>
      )}
      
      {reviewCount !== undefined && (
        <span className={cn(textSizes[size], 'text-muted-foreground')}>
          ({reviewCount})
        </span>
      )}
    </div>
  );
}

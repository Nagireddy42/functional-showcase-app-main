import { FilterOptions, SortOption } from '@/types/product';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/utils/priceUtils';

interface ProductFiltersProps {
  filters: FilterOptions;
  sortOption: SortOption;
  categories: string[];
  priceRange: { min: number; max: number };
  onFilterChange: (filters: Partial<FilterOptions>) => void;
  onSortChange: (sort: SortOption) => void;
  onReset: () => void;
}

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Top Rated' },
  { value: 'name-asc', label: 'Name: A-Z' },
  { value: 'name-desc', label: 'Name: Z-A' },
];

export function ProductFilters({
  filters,
  sortOption,
  categories,
  priceRange,
  onFilterChange,
  onSortChange,
  onReset,
}: ProductFiltersProps) {
  const hasActiveFilters = 
    filters.category !== 'all' ||
    filters.searchQuery !== '' ||
    filters.inStockOnly ||
    filters.minRating > 0 ||
    filters.minPrice > priceRange.min ||
    filters.maxPrice < priceRange.max;

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search products..."
          value={filters.searchQuery}
          onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
          className="pl-10"
        />
      </div>

      {/* Sort */}
      <div>
        <Label className="text-sm font-medium mb-2 block">Sort By</Label>
        <Select value={sortOption} onValueChange={(value) => onSortChange(value as SortOption)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Category */}
      <div>
        <Label className="text-sm font-medium mb-2 block">Category</Label>
        <Select 
          value={filters.category} 
          onValueChange={(value) => onFilterChange({ category: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Price Range */}
      <div>
        <Label className="text-sm font-medium mb-4 block">
          Price Range: {formatCurrency(filters.minPrice)} - {formatCurrency(filters.maxPrice)}
        </Label>
        <Slider
          value={[filters.minPrice, filters.maxPrice]}
          min={priceRange.min}
          max={priceRange.max}
          step={5}
          onValueChange={([min, max]) => onFilterChange({ minPrice: min, maxPrice: max })}
          className="mt-2"
        />
      </div>

      {/* Rating Filter */}
      <div>
        <Label className="text-sm font-medium mb-2 block">Minimum Rating</Label>
        <Select 
          value={filters.minRating.toString()} 
          onValueChange={(value) => onFilterChange({ minRating: parseFloat(value) })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Any Rating</SelectItem>
            <SelectItem value="3">3+ Stars</SelectItem>
            <SelectItem value="4">4+ Stars</SelectItem>
            <SelectItem value="4.5">4.5+ Stars</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* In Stock Only */}
      <div className="flex items-center justify-between">
        <Label htmlFor="in-stock" className="text-sm font-medium">
          In Stock Only
        </Label>
        <Switch
          id="in-stock"
          checked={filters.inStockOnly}
          onCheckedChange={(checked) => onFilterChange({ inStockOnly: checked })}
        />
      </div>

      {/* Reset Filters */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          onClick={onReset}
          className="w-full"
        >
          <X className="h-4 w-4 mr-2" />
          Clear Filters
        </Button>
      )}
    </div>
  );
}

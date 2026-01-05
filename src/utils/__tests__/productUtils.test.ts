import { describe, it, expect } from 'vitest';
import {
  filterProducts,
  sortProducts,
  paginateProducts,
  getUniqueCategories,
  // Intentionally NOT importing: getPriceRange, searchProducts, getRelatedProducts
} from '../productUtils';
import { Product, FilterOptions, SortOption } from '@/types/product';

describe('productUtils', () => {
  const mockProducts: Product[] = [
    {
      id: '1',
      name: 'Apple',
      description: 'Fresh apple',
      price: 5,
      category: 'Fruits',
      image: '',
      rating: 4.5,
      reviewCount: 10,
      inStock: true,
      stockQuantity: 20,
      tags: ['organic', 'fresh'],
      createdAt: '2024-01-01',
    },
    {
      id: '2',
      name: 'Banana',
      description: 'Yellow banana',
      price: 3,
      category: 'Fruits',
      image: '',
      rating: 4.0,
      reviewCount: 5,
      inStock: true,
      stockQuantity: 15,
      tags: ['organic'],
      createdAt: '2024-01-02',
    },
    {
      id: '3',
      name: 'Carrot',
      description: 'Fresh carrot',
      price: 2,
      category: 'Vegetables',
      image: '',
      rating: 3.5,
      reviewCount: 8,
      inStock: false,
      stockQuantity: 0,
      tags: ['organic', 'fresh'],
      createdAt: '2024-01-03',
    },
    {
      id: '4',
      name: 'Milk',
      description: 'Whole milk',
      price: 4,
      category: 'Dairy',
      image: '',
      rating: 4.8,
      reviewCount: 20,
      inStock: true,
      stockQuantity: 30,
      tags: ['fresh'],
      createdAt: '2024-01-04',
    },
  ];

  describe('filterProducts', () => {
    it('should filter by category', () => {
      const filters: FilterOptions = {
        category: 'Fruits',
        minPrice: 0,
        maxPrice: 100,
        inStockOnly: false,
        minRating: 0,
        searchQuery: '',
      };
      
      const result = filterProducts(mockProducts, filters);
      expect(result).toHaveLength(2);
      expect(result.every(p => p.category === 'Fruits')).toBe(true);
    });

    it('should filter by price range', () => {
      const filters: FilterOptions = {
        category: 'all',
        minPrice: 3,
        maxPrice: 5,
        inStockOnly: false,
        minRating: 0,
        searchQuery: '',
      };
      
      const result = filterProducts(mockProducts, filters);
      expect(result.every(p => p.price >= 3 && p.price <= 5)).toBe(true);
    });

    it('should filter by in stock only', () => {
      const filters: FilterOptions = {
        category: 'all',
        minPrice: 0,
        maxPrice: 100,
        inStockOnly: true,
        minRating: 0,
        searchQuery: '',
      };
      
      const result = filterProducts(mockProducts, filters);
      expect(result.every(p => p.inStock)).toBe(true);
    });

    it('should filter by minimum rating', () => {
      const filters: FilterOptions = {
        category: 'all',
        minPrice: 0,
        maxPrice: 100,
        inStockOnly: false,
        minRating: 4.0,
        searchQuery: '',
      };
      
      const result = filterProducts(mockProducts, filters);
      expect(result.every(p => p.rating >= 4.0)).toBe(true);
    });

    it('should filter by search query', () => {
      const filters: FilterOptions = {
        category: 'all',
        minPrice: 0,
        maxPrice: 100,
        inStockOnly: false,
        minRating: 0,
        searchQuery: 'apple',
      };
      
      const result = filterProducts(mockProducts, filters);
      expect(result).toHaveLength(1);
      expect(result[0].name.toLowerCase()).toContain('apple');
    });

    it('should apply multiple filters', () => {
      const filters: FilterOptions = {
        category: 'Fruits',
        minPrice: 3,
        maxPrice: 10,
        inStockOnly: true,
        minRating: 4.0,
        searchQuery: '',
      };
      
      const result = filterProducts(mockProducts, filters);
      expect(result.every(p => 
        p.category === 'Fruits' && 
        p.price >= 3 && 
        p.price <= 10 && 
        p.inStock && 
        p.rating >= 4.0
      )).toBe(true);
    });
  });

  describe('sortProducts', () => {
    it('should sort by name ascending', () => {
      const result = sortProducts(mockProducts, 'name-asc');
      expect(result[0].name).toBe('Apple');
      expect(result[result.length - 1].name).toBe('Milk');
    });

    it('should sort by name descending', () => {
      const result = sortProducts(mockProducts, 'name-desc');
      expect(result[0].name).toBe('Milk');
      expect(result[result.length - 1].name).toBe('Apple');
    });

    it('should sort by price ascending', () => {
      const result = sortProducts(mockProducts, 'price-asc');
      expect(result[0].price).toBe(2);
      expect(result[result.length - 1].price).toBe(5);
    });

    it('should sort by price descending', () => {
      const result = sortProducts(mockProducts, 'price-desc');
      expect(result[0].price).toBe(5);
      expect(result[result.length - 1].price).toBe(2);
    });

    it('should sort by rating descending', () => {
      const result = sortProducts(mockProducts, 'rating-desc');
      expect(result[0].rating).toBe(4.8);
      expect(result[result.length - 1].rating).toBe(3.5);
    });

    it('should sort by newest', () => {
      const result = sortProducts(mockProducts, 'newest');
      expect(result[0].id).toBe('4'); // Most recent
      expect(result[result.length - 1].id).toBe('1'); // Oldest
    });

    it('should return original array for invalid sort option', () => {
      const result = sortProducts(mockProducts, 'invalid' as SortOption);
      expect(result).toEqual(mockProducts);
    });
  });

  describe('paginateProducts', () => {
    it('should paginate products correctly', () => {
      const result = paginateProducts(mockProducts, 1, 2);
      
      expect(result.items).toHaveLength(2);
      expect(result.totalPages).toBe(2);
      expect(result.totalItems).toBe(4);
      expect(result.currentPage).toBe(1);
      expect(result.hasNextPage).toBe(true);
      expect(result.hasPrevPage).toBe(false);
    });

    it('should return second page correctly', () => {
      const result = paginateProducts(mockProducts, 2, 2);
      
      expect(result.items).toHaveLength(2);
      expect(result.currentPage).toBe(2);
      expect(result.hasNextPage).toBe(false);
      expect(result.hasPrevPage).toBe(true);
    });

    it('should handle empty array', () => {
      const result = paginateProducts([], 1, 10);
      
      expect(result.items).toHaveLength(0);
      expect(result.totalPages).toBe(0);
      expect(result.totalItems).toBe(0);
    });

    it('should handle invalid page numbers', () => {
      const result = paginateProducts(mockProducts, 0, 2);
      expect(result.currentPage).toBeGreaterThan(0);
      
      const result2 = paginateProducts(mockProducts, 100, 2);
      expect(result2.currentPage).toBeLessThanOrEqual(result2.totalPages);
    });
  });

  describe('getUniqueCategories', () => {
    it('should return unique categories', () => {
      const result = getUniqueCategories(mockProducts);
      
      expect(result).toContain('Fruits');
      expect(result).toContain('Vegetables');
      expect(result).toContain('Dairy');
      expect(result).toHaveLength(3);
    });

    it('should return sorted categories', () => {
      const result = getUniqueCategories(mockProducts);
      
      expect(result[0]).toBe('Dairy');
      expect(result[1]).toBe('Fruits');
      expect(result[2]).toBe('Vegetables');
    });

    it('should return empty array for empty input', () => {
      expect(getUniqueCategories([])).toEqual([]);
    });
  });
});


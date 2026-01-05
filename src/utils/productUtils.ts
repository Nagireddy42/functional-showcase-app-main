import { Product, FilterOptions, SortOption } from '@/types/product';

/**
 * Filters products based on filter options
 * @param products - Array of products to filter
 * @param filters - Filter options to apply
 * @returns Filtered products
 */
export function filterProducts(products: Product[], filters: FilterOptions): Product[] {
  return products.filter((product) => {
    // Category filter
    if (filters.category && filters.category !== 'all') {
      if (product.category.toLowerCase() !== filters.category.toLowerCase()) {
        return false;
      }
    }

    // Price range filter
    if (product.price < filters.minPrice || product.price > filters.maxPrice) {
      return false;
    }

    // In stock filter
    if (filters.inStockOnly && !product.inStock) {
      return false;
    }

    // Rating filter
    if (product.rating < filters.minRating) {
      return false;
    }

    // Search query filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase().trim();
      const matchesName = product.name.toLowerCase().includes(query);
      const matchesDescription = product.description.toLowerCase().includes(query);
      const matchesTags = product.tags.some((tag) => tag.toLowerCase().includes(query));
      const matchesCategory = product.category.toLowerCase().includes(query);

      if (!matchesName && !matchesDescription && !matchesTags && !matchesCategory) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Sorts products based on sort option
 * @param products - Array of products to sort
 * @param sortOption - Sort option to apply
 * @returns Sorted products (new array)
 */
export function sortProducts(products: Product[], sortOption: SortOption): Product[] {
  const sorted = [...products];

  switch (sortOption) {
    case 'name-asc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'name-desc':
      return sorted.sort((a, b) => b.name.localeCompare(a.name));
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'rating-desc':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'newest':
      return sorted.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    default:
      return sorted;
  }
}

/**
 * Paginates products
 * @param products - Array of products
 * @param page - Current page (1-indexed)
 * @param itemsPerPage - Items per page
 * @returns Object with paginated items and pagination info
 */
export function paginateProducts(
  products: Product[],
  page: number,
  itemsPerPage: number
): {
  items: Product[];
  totalPages: number;
  totalItems: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
} {
  const validPage = Math.max(1, page);
  const validItemsPerPage = Math.max(1, itemsPerPage);
  const totalItems = products.length;
  const totalPages = Math.ceil(totalItems / validItemsPerPage);
  const currentPage = Math.min(validPage, Math.max(1, totalPages));
  
  const startIndex = (currentPage - 1) * validItemsPerPage;
  const endIndex = startIndex + validItemsPerPage;
  const items = products.slice(startIndex, endIndex);

  return {
    items,
    totalPages,
    totalItems,
    currentPage,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
  };
}

/**
 * Gets unique categories from products
 * @param products - Array of products
 * @returns Array of unique categories
 */
export function getUniqueCategories(products: Product[]): string[] {
  const categories = products.map((p) => p.category);
  return [...new Set(categories)].sort();
}

/**
 * Gets price range from products
 * @param products - Array of products
 * @returns Object with min and max prices
 */
export function getPriceRange(products: Product[]): { min: number; max: number } {
  if (products.length === 0) return { min: 0, max: 0 };
  
  const prices = products.map((p) => p.price);
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

/**
 * Searches products by query
 * @param products - Array of products
 * @param query - Search query
 * @returns Matching products with relevance score
 */
export function searchProducts(
  products: Product[],
  query: string
): { product: Product; score: number }[] {
  if (!query.trim()) return products.map((p) => ({ product: p, score: 0 }));

  const normalizedQuery = query.toLowerCase().trim();
  const queryWords = normalizedQuery.split(/\s+/);

  return products
    .map((product) => {
      let score = 0;
      const nameLower = product.name.toLowerCase();
      const descLower = product.description.toLowerCase();

      // Exact name match (highest priority)
      if (nameLower === normalizedQuery) score += 100;
      // Name starts with query
      else if (nameLower.startsWith(normalizedQuery)) score += 50;
      // Name contains query
      else if (nameLower.includes(normalizedQuery)) score += 30;

      // Word matches in name
      queryWords.forEach((word) => {
        if (nameLower.includes(word)) score += 10;
        if (descLower.includes(word)) score += 5;
        if (product.tags.some((t) => t.toLowerCase().includes(word))) score += 8;
      });

      return { product, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Gets related products based on category and tags
 * @param products - All products
 * @param currentProduct - Current product
 * @param limit - Maximum related products to return
 * @returns Array of related products
 */
export function getRelatedProducts(
  products: Product[],
  currentProduct: Product,
  limit: number = 4
): Product[] {
  return products
    .filter((p) => p.id !== currentProduct.id)
    .map((product) => {
      let score = 0;
      if (product.category === currentProduct.category) score += 10;
      
      currentProduct.tags.forEach((tag) => {
        if (product.tags.includes(tag)) score += 5;
      });

      return { product, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((result) => result.product);
}

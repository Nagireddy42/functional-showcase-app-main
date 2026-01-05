import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ProductGrid } from '@/components/product/ProductGrid';
import { ProductFilters } from '@/components/product/ProductFilters';
import { products } from '@/data/products';
import { FilterOptions, SortOption } from '@/types/product';
import { filterProducts, sortProducts, paginateProducts, getUniqueCategories, getPriceRange } from '@/utils/productUtils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

const ITEMS_PER_PAGE = 8;

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categories = useMemo(() => getUniqueCategories(products), []);
  const priceRange = useMemo(() => getPriceRange(products), []);

  const [filters, setFilters] = useState<FilterOptions>({
    category: searchParams.get('category') || 'all',
    minPrice: priceRange.min,
    maxPrice: priceRange.max,
    inStockOnly: false,
    minRating: 0,
    searchQuery: searchParams.get('search') || '',
  });

  const [sortOption, setSortOption] = useState<SortOption>('newest');
  const [currentPage, setCurrentPage] = useState(1);

  // Sync URL params with filters
  useEffect(() => {
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    if (category) {
      setFilters((prev) => ({ ...prev, category }));
    }
    if (search) {
      setFilters((prev) => ({ ...prev, searchQuery: search }));
    }
  }, [searchParams]);

  const handleFilterChange = (newFilters: Partial<FilterOptions>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setCurrentPage(1);

    // Update URL params
    const params = new URLSearchParams(searchParams);
    if (newFilters.category && newFilters.category !== 'all') {
      params.set('category', newFilters.category);
    } else if (newFilters.category === 'all') {
      params.delete('category');
    }
    if (newFilters.searchQuery) {
      params.set('search', newFilters.searchQuery);
    } else if (newFilters.searchQuery === '') {
      params.delete('search');
    }
    setSearchParams(params);
  };

  const handleSortChange = (sort: SortOption) => {
    setSortOption(sort);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setFilters({
      category: 'all',
      minPrice: priceRange.min,
      maxPrice: priceRange.max,
      inStockOnly: false,
      minRating: 0,
      searchQuery: '',
    });
    setSortOption('newest');
    setCurrentPage(1);
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    const filtered = filterProducts(products, filters);
    return sortProducts(filtered, sortOption);
  }, [filters, sortOption]);

  const paginatedData = useMemo(() => {
    return paginateProducts(filteredProducts, currentPage, ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="container py-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">
              {filters.category !== 'all' ? filters.category : 'All Products'}
            </h1>
            <p className="text-muted-foreground">
              {paginatedData.totalItems} {paginatedData.totalItems === 1 ? 'product' : 'products'} found
            </p>
          </div>

          <div className="flex gap-8">
            {/* Desktop Filters */}
            <aside className="hidden lg:block w-64 shrink-0">
              <div className="sticky top-24">
                <ProductFilters
                  filters={filters}
                  sortOption={sortOption}
                  categories={categories}
                  priceRange={priceRange}
                  onFilterChange={handleFilterChange}
                  onSortChange={handleSortChange}
                  onReset={handleReset}
                />
              </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1">
              {/* Mobile Filter Button */}
              <div className="lg:hidden mb-6">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <Filter className="h-4 w-4 mr-2" />
                      Filters & Sort
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80">
                    <SheetHeader>
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6">
                      <ProductFilters
                        filters={filters}
                        sortOption={sortOption}
                        categories={categories}
                        priceRange={priceRange}
                        onFilterChange={handleFilterChange}
                        onSortChange={handleSortChange}
                        onReset={handleReset}
                      />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>

              {/* Product Grid */}
              <ProductGrid products={paginatedData.items} />

              {/* Pagination */}
              {paginatedData.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage((p) => p - 1)}
                    disabled={!paginatedData.hasPrevPage}
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: paginatedData.totalPages }).map((_, i) => (
                      <Button
                        key={i}
                        variant={currentPage === i + 1 ? 'default' : 'ghost'}
                        size="icon"
                        onClick={() => setCurrentPage(i + 1)}
                        className="w-10 h-10"
                      >
                        {i + 1}
                      </Button>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage((p) => p + 1)}
                    disabled={!paginatedData.hasNextPage}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Products;

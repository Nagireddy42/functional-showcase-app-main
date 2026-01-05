import { Link } from 'react-router-dom';
import { products } from '@/data/products';
import { getUniqueCategories } from '@/utils/productUtils';

const categoryImages: Record<string, string> = {
  'Accessories': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
  'Electronics': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
  'Clothing': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
  'Food & Beverage': 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400',
  'Home & Garden': 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400',
  'Sports & Fitness': 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400',
};

export function Categories() {
  const categories = getUniqueCategories(products);

  return (
    <section className="py-16 md:py-24 bg-secondary/30">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="font-heading text-3xl md:text-4xl font-bold tracking-tight mb-3">
            Shop by Category
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Explore our diverse range of products across different categories
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <Link
              key={category}
              to={`/products?category=${encodeURIComponent(category)}`}
              className="group"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden bg-card shadow-product transition-all duration-300 hover:shadow-product-hover">
                <img
                  src={categoryImages[category] || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400'}
                  alt={category}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="text-sm font-medium text-background group-hover:text-primary-foreground transition-colors">
                    {category}
                  </h3>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Heart, Share2, ChevronLeft, Truck, Shield, RefreshCw } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { RatingStars } from '@/components/product/RatingStars';
import { ProductCard } from '@/components/product/ProductCard';
import { products, reviews } from '@/data/products';
import { formatCurrency, calculateDiscountPercentage } from '@/utils/priceUtils';
import { getRelatedProducts } from '@/utils/productUtils';
import { calculateAverageRating, getRatingDistribution, formatReviewDate, sortReviews } from '@/utils/reviewUtils';
import { isValidQuantity } from '@/utils/validationUtils';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [quantity, setQuantity] = useState(1);
  const [reviewSort, setReviewSort] = useState<'newest' | 'oldest' | 'highest' | 'lowest' | 'helpful'>('helpful');
  const { addItem } = useCart();
  const { toast } = useToast();

  const product = products.find((p) => p.id === id);
  const productReviews = reviews.filter((r) => r.productId === id);

  const sortedReviews = useMemo(() => sortReviews(productReviews, reviewSort), [productReviews, reviewSort]);
  const averageRating = useMemo(() => calculateAverageRating(productReviews), [productReviews]);
  const ratingDistribution = useMemo(() => getRatingDistribution(productReviews), [productReviews]);
  const relatedProducts = useMemo(
    () => (product ? getRelatedProducts(products, product, 4) : []),
    [product]
  );

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
          <p className="text-muted-foreground mb-6">The product you're looking for doesn't exist.</p>
          <Button asChild>
            <Link to="/products">Back to Shop</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const discountPercent = product.originalPrice
    ? calculateDiscountPercentage(product.originalPrice, product.price)
    : 0;

  const handleQuantityChange = (newQuantity: number) => {
    if (isValidQuantity(newQuantity, 1, product.stockQuantity)) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = () => {
    addItem(product, quantity);
    toast({
      title: 'Added to cart',
      description: `${quantity} × ${product.name} added to your cart`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="container py-8">
          {/* Breadcrumb */}
          <nav className="mb-6">
            <Link to="/products" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Shop
            </Link>
          </nav>

          {/* Product Section */}
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {discountPercent > 0 && (
                <span className="absolute top-4 left-4 px-3 py-1.5 bg-primary text-primary-foreground text-sm font-medium rounded-full">
                  -{discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Details */}
            <div>
              <div className="mb-4">
                <p className="text-sm text-muted-foreground uppercase tracking-wide mb-2">
                  {product.category}
                </p>
                <h1 className="font-heading text-3xl md:text-4xl font-bold mb-4">
                  {product.name}
                </h1>
                <div className="flex items-center gap-4">
                  <RatingStars rating={product.rating} showValue reviewCount={product.reviewCount} />
                </div>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-3xl font-bold">{formatCurrency(product.price)}</span>
                {product.originalPrice && (
                  <span className="text-xl text-muted-foreground line-through">
                    {formatCurrency(product.originalPrice)}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-muted-foreground mb-8 leading-relaxed">
                {product.description}
              </p>

              {/* Stock Status */}
              <div className="mb-6">
                {product.inStock ? (
                  <span className="inline-flex items-center text-sm text-success font-medium">
                    <span className="w-2 h-2 rounded-full bg-success mr-2" />
                    In Stock ({product.stockQuantity} available)
                  </span>
                ) : (
                  <span className="inline-flex items-center text-sm text-destructive font-medium">
                    <span className="w-2 h-2 rounded-full bg-destructive mr-2" />
                    Out of Stock
                  </span>
                )}
              </div>

              {/* Quantity & Add to Cart */}
              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center border border-border rounded-lg">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleQuantityChange(quantity - 1)}
                    disabled={quantity <= 1}
                    className="rounded-r-none"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleQuantityChange(quantity + 1)}
                    disabled={quantity >= product.stockQuantity}
                    className="rounded-l-none"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                <Button
                  size="lg"
                  className="flex-1"
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                >
                  <ShoppingBag className="h-5 w-5 mr-2" />
                  Add to Cart
                </Button>

                <Button variant="outline" size="icon" className="h-12 w-12">
                  <Heart className="h-5 w-5" />
                </Button>

                <Button variant="outline" size="icon" className="h-12 w-12">
                  <Share2 className="h-5 w-5" />
                </Button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-4 pt-8 border-t border-border">
                <div className="text-center">
                  <Truck className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm font-medium">Free Shipping</p>
                  <p className="text-xs text-muted-foreground">Orders $100+</p>
                </div>
                <div className="text-center">
                  <Shield className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm font-medium">Secure Payment</p>
                  <p className="text-xs text-muted-foreground">100% Protected</p>
                </div>
                <div className="text-center">
                  <RefreshCw className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm font-medium">Easy Returns</p>
                  <p className="text-xs text-muted-foreground">30 Days</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="reviews" className="mt-16">
            <TabsList>
              <TabsTrigger value="reviews">Reviews ({productReviews.length})</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
            </TabsList>

            <TabsContent value="reviews" className="mt-6">
              {productReviews.length > 0 ? (
                <div className="grid lg:grid-cols-3 gap-8">
                  {/* Rating Summary */}
                  <div className="bg-card rounded-lg border border-border p-6">
                    <div className="text-center mb-6">
                      <p className="text-5xl font-bold mb-2">{averageRating}</p>
                      <RatingStars rating={averageRating} size="lg" />
                      <p className="text-sm text-muted-foreground mt-2">
                        Based on {productReviews.length} reviews
                      </p>
                    </div>
                    <div className="space-y-2">
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <div key={rating} className="flex items-center gap-2">
                          <span className="text-sm w-3">{rating}</span>
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary"
                              style={{
                                width: `${(ratingDistribution[rating] / productReviews.length) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm text-muted-foreground w-8">
                            {ratingDistribution[rating]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Reviews List */}
                  <div className="lg:col-span-2">
                    <div className="flex justify-end mb-4">
                      <Select value={reviewSort} onValueChange={(v) => setReviewSort(v as typeof reviewSort)}>
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="helpful">Most Helpful</SelectItem>
                          <SelectItem value="newest">Newest</SelectItem>
                          <SelectItem value="oldest">Oldest</SelectItem>
                          <SelectItem value="highest">Highest Rated</SelectItem>
                          <SelectItem value="lowest">Lowest Rated</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-6">
                      {sortedReviews.map((review) => (
                        <div key={review.id} className="border-b border-border pb-6 last:border-0">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium">{review.userName}</p>
                              <RatingStars rating={review.rating} size="sm" />
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {formatReviewDate(review.date)}
                            </span>
                          </div>
                          <p className="text-muted-foreground">{review.comment}</p>
                          <p className="text-sm text-muted-foreground mt-2">
                            {review.helpful} people found this helpful
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No reviews yet. Be the first to review this product!
                </p>
              )}
            </TabsContent>

            <TabsContent value="details" className="mt-6">
              <div className="prose prose-sm max-w-none">
                <h3>Product Details</h3>
                <p>{product.description}</p>
                <h4>Tags</h4>
                <div className="flex flex-wrap gap-2 not-prose">
                  {product.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 bg-secondary text-secondary-foreground text-sm rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="mt-16">
              <h2 className="font-heading text-2xl font-bold mb-8">You May Also Like</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;

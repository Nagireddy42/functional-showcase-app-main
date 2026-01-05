import { Review } from '@/types/product';

/**
 * Calculates average rating from reviews
 * @param reviews - Array of reviews
 * @returns Average rating (0-5)
 */
export function calculateAverageRating(reviews: Review[]): number {
  if (reviews.length === 0) return 0;
  
  const sum = reviews.reduce((total, review) => total + review.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}

/**
 * Gets rating distribution from reviews
 * @param reviews - Array of reviews
 * @returns Object with count for each rating (1-5)
 */
export function getRatingDistribution(reviews: Review[]): Record<number, number> {
  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  
  reviews.forEach((review) => {
    const rating = Math.round(review.rating);
    if (rating >= 1 && rating <= 5) {
      distribution[rating]++;
    }
  });

  return distribution;
}

/**
 * Calculates rating percentage for display
 * @param reviews - Array of reviews
 * @param rating - Rating to calculate percentage for
 * @returns Percentage of reviews with that rating
 */
export function getRatingPercentage(reviews: Review[], rating: number): number {
  if (reviews.length === 0) return 0;
  
  const count = reviews.filter((r) => Math.round(r.rating) === rating).length;
  return Math.round((count / reviews.length) * 100);
}

/**
 * Sorts reviews based on criteria
 * @param reviews - Array of reviews
 * @param sortBy - Sort criteria
 * @returns Sorted reviews
 */
export function sortReviews(
  reviews: Review[],
  sortBy: 'newest' | 'oldest' | 'highest' | 'lowest' | 'helpful'
): Review[] {
  const sorted = [...reviews];

  switch (sortBy) {
    case 'newest':
      return sorted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    case 'oldest':
      return sorted.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    case 'highest':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'lowest':
      return sorted.sort((a, b) => a.rating - b.rating);
    case 'helpful':
      return sorted.sort((a, b) => b.helpful - a.helpful);
    default:
      return sorted;
  }
}

/**
 * Filters reviews by rating
 * @param reviews - Array of reviews
 * @param minRating - Minimum rating to include
 * @returns Filtered reviews
 */
export function filterReviewsByRating(reviews: Review[], minRating: number): Review[] {
  return reviews.filter((review) => review.rating >= minRating);
}

/**
 * Gets reviews summary text
 * @param reviews - Array of reviews
 * @returns Summary text
 */
export function getReviewsSummary(reviews: Review[]): string {
  const count = reviews.length;
  if (count === 0) return 'No reviews yet';
  if (count === 1) return '1 review';
  return `${count} reviews`;
}

/**
 * Formats review date for display
 * @param dateString - ISO date string
 * @returns Formatted date string
 */
export function formatReviewDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

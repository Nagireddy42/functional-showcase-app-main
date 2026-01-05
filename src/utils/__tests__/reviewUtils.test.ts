import { describe, it, expect } from 'vitest';
import {
  calculateAverageRating,
  getRatingDistribution,
  getRatingPercentage,
  sortReviews,
  // Intentionally NOT importing: filterReviewsByRating, getReviewsSummary, formatReviewDate
} from '../reviewUtils';
import { Review } from '@/types/product';

describe('reviewUtils', () => {
  const mockReviews: Review[] = [
    {
      id: '1',
      productId: '1',
      userName: 'User1',
      rating: 5,
      comment: 'Great product',
      date: '2024-01-01',
      helpful: 10,
    },
    {
      id: '2',
      productId: '1',
      userName: 'User2',
      rating: 4,
      comment: 'Good product',
      date: '2024-01-02',
      helpful: 5,
    },
    {
      id: '3',
      productId: '1',
      userName: 'User3',
      rating: 3,
      comment: 'Average product',
      date: '2024-01-03',
      helpful: 2,
    },
    {
      id: '4',
      productId: '1',
      userName: 'User4',
      rating: 5,
      comment: 'Excellent',
      date: '2024-01-04',
      helpful: 15,
    },
    {
      id: '5',
      productId: '1',
      userName: 'User5',
      rating: 2,
      comment: 'Not great',
      date: '2024-01-05',
      helpful: 1,
    },
  ];

  describe('calculateAverageRating', () => {
    it('should calculate average rating correctly', () => {
      const result = calculateAverageRating(mockReviews);
      // (5 + 4 + 3 + 5 + 2) / 5 = 3.8
      expect(result).toBe(3.8);
    });

    it('should return 0 for empty array', () => {
      expect(calculateAverageRating([])).toBe(0);
    });

    it('should round to 1 decimal place', () => {
      const reviews: Review[] = [
        {
          id: '1',
          productId: '1',
          userName: 'User1',
          rating: 4.33,
          comment: 'Test',
          date: '2024-01-01',
          helpful: 0,
        },
        {
          id: '2',
          productId: '1',
          userName: 'User2',
          rating: 4.67,
          comment: 'Test',
          date: '2024-01-01',
          helpful: 0,
        },
      ];
      const result = calculateAverageRating(reviews);
      expect(result).toBe(4.5); // (4.33 + 4.67) / 2 = 4.5
    });
  });

  describe('getRatingDistribution', () => {
    it('should return correct distribution', () => {
      const result = getRatingDistribution(mockReviews);
      
      expect(result[1]).toBe(0);
      expect(result[2]).toBe(1);
      expect(result[3]).toBe(1);
      expect(result[4]).toBe(1);
      expect(result[5]).toBe(2);
    });

    it('should return zeros for empty array', () => {
      const result = getRatingDistribution([]);
      
      expect(result[1]).toBe(0);
      expect(result[2]).toBe(0);
      expect(result[3]).toBe(0);
      expect(result[4]).toBe(0);
      expect(result[5]).toBe(0);
    });

    it('should round ratings before distribution', () => {
      const reviews: Review[] = [
        {
          id: '1',
          productId: '1',
          userName: 'User1',
          rating: 4.7,
          comment: 'Test',
          date: '2024-01-01',
          helpful: 0,
        },
        {
          id: '2',
          productId: '1',
          userName: 'User2',
          rating: 4.3,
          comment: 'Test',
          date: '2024-01-01',
          helpful: 0,
        },
      ];
      const result = getRatingDistribution(reviews);
      expect(result[5]).toBe(1); // 4.7 rounds to 5
      expect(result[4]).toBe(1); // 4.3 rounds to 4
    });
  });

  describe('getRatingPercentage', () => {
    it('should calculate percentage correctly', () => {
      const result = getRatingPercentage(mockReviews, 5);
      // 2 out of 5 reviews are 5-star = 40%
      expect(result).toBe(40);
    });

    it('should return 0 for empty array', () => {
      expect(getRatingPercentage([], 5)).toBe(0);
    });

    it('should return 0 for rating not found', () => {
      const reviews: Review[] = [
        {
          id: '1',
          productId: '1',
          userName: 'User1',
          rating: 5,
          comment: 'Test',
          date: '2024-01-01',
          helpful: 0,
        },
      ];
      expect(getRatingPercentage(reviews, 1)).toBe(0);
    });

    it('should round percentages', () => {
      const reviews: Review[] = [
        {
          id: '1',
          productId: '1',
          userName: 'User1',
          rating: 5,
          comment: 'Test',
          date: '2024-01-01',
          helpful: 0,
        },
        {
          id: '2',
          productId: '1',
          userName: 'User2',
          rating: 5,
          comment: 'Test',
          date: '2024-01-01',
          helpful: 0,
        },
        {
          id: '3',
          productId: '1',
          userName: 'User3',
          rating: 4,
          comment: 'Test',
          date: '2024-01-01',
          helpful: 0,
        },
      ];
      // 2 out of 3 = 66.67% rounds to 67%
      const result = getRatingPercentage(reviews, 5);
      expect(result).toBe(67);
    });
  });

  describe('sortReviews', () => {
    it('should sort by newest', () => {
      const result = sortReviews(mockReviews, 'newest');
      expect(result[0].id).toBe('5'); // Most recent
      expect(result[result.length - 1].id).toBe('1'); // Oldest
    });

    it('should sort by oldest', () => {
      const result = sortReviews(mockReviews, 'oldest');
      expect(result[0].id).toBe('1'); // Oldest
      expect(result[result.length - 1].id).toBe('5'); // Newest
    });

    it('should sort by highest rating', () => {
      const result = sortReviews(mockReviews, 'highest');
      expect(result[0].rating).toBe(5);
      expect(result[result.length - 1].rating).toBe(2);
    });

    it('should sort by lowest rating', () => {
      const result = sortReviews(mockReviews, 'lowest');
      expect(result[0].rating).toBe(2);
      expect(result[result.length - 1].rating).toBe(5);
    });

    it('should sort by helpful count', () => {
      const result = sortReviews(mockReviews, 'helpful');
      expect(result[0].helpful).toBe(15);
      expect(result[result.length - 1].helpful).toBe(1);
    });
  });
});


import { describe, it, expect } from 'vitest';
import {
  isValidEmail,
  isValidPhone,
  isValidZipCode,
  isValidCreditCard,
  isValidExpirationDate,
  isValidCVV,
  isNotEmpty,
  // Intentionally NOT importing: hasMinLength, hasMaxLength, isValidQuantity, validateField
} from '../validationUtils';

describe('validationUtils', () => {
  describe('isValidEmail', () => {
    it('should validate correct email addresses', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
      expect(isValidEmail('user+tag@example.com')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('invalid@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('invalid@.com')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });

    it('should trim whitespace', () => {
      expect(isValidEmail('  test@example.com  ')).toBe(true);
    });
  });

  describe('isValidPhone', () => {
    it('should validate 10-digit phone numbers', () => {
      expect(isValidPhone('1234567890')).toBe(true);
      expect(isValidPhone('(123) 456-7890')).toBe(true);
      expect(isValidPhone('123-456-7890')).toBe(true);
      expect(isValidPhone('123.456.7890')).toBe(true);
    });

    it('should validate 11-digit phone numbers (with country code)', () => {
      expect(isValidPhone('11234567890')).toBe(true);
      expect(isValidPhone('1-123-456-7890')).toBe(true);
    });

    it('should reject invalid phone numbers', () => {
      expect(isValidPhone('12345')).toBe(false);
      expect(isValidPhone('123456789012')).toBe(false);
      expect(isValidPhone('')).toBe(false);
    });
  });

  describe('isValidZipCode', () => {
    it('should validate 5-digit zip codes', () => {
      expect(isValidZipCode('12345')).toBe(true);
      expect(isValidZipCode('90210')).toBe(true);
    });

    it('should validate ZIP+4 format', () => {
      expect(isValidZipCode('12345-6789')).toBe(true);
      expect(isValidZipCode('90210-1234')).toBe(true);
    });

    it('should reject invalid zip codes', () => {
      expect(isValidZipCode('1234')).toBe(false);
      expect(isValidZipCode('123456')).toBe(false);
      expect(isValidZipCode('12345-678')).toBe(false);
      expect(isValidZipCode('abcde')).toBe(false);
      expect(isValidZipCode('')).toBe(false);
    });

    it('should trim whitespace', () => {
      expect(isValidZipCode('  12345  ')).toBe(true);
    });
  });

  describe('isValidCreditCard', () => {
    it('should validate valid credit card numbers using Luhn algorithm', () => {
      // Valid test card numbers (Luhn algorithm)
      expect(isValidCreditCard('4111111111111111')).toBe(true); // Visa test card
      expect(isValidCreditCard('5555555555554444')).toBe(true); // Mastercard test card
    });

    it('should reject invalid card numbers', () => {
      expect(isValidCreditCard('123456789012')).toBe(false); // Too short
      expect(isValidCreditCard('12345678901234567890')).toBe(false); // Too long
      expect(isValidCreditCard('4111111111111112')).toBe(false); // Invalid Luhn
      expect(isValidCreditCard('')).toBe(false);
    });

    it('should handle formatted card numbers', () => {
      expect(isValidCreditCard('4111-1111-1111-1111')).toBe(true);
      expect(isValidCreditCard('4111 1111 1111 1111')).toBe(true);
    });
  });

  describe('isValidExpirationDate', () => {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;

    it('should validate future expiration dates', () => {
      expect(isValidExpirationDate(12, currentYear + 1)).toBe(true);
      expect(isValidExpirationDate(currentMonth + 1, currentYear)).toBe(true);
    });

    it('should validate current month if not expired', () => {
      expect(isValidExpirationDate(currentMonth, currentYear)).toBe(true);
    });

    it('should reject expired dates', () => {
      expect(isValidExpirationDate(currentMonth - 1, currentYear)).toBe(false);
      expect(isValidExpirationDate(12, currentYear - 1)).toBe(false);
    });

    it('should handle 2-digit years', () => {
      const twoDigitYear = (currentYear + 1) % 100;
      expect(isValidExpirationDate(12, twoDigitYear)).toBe(true);
    });

    it('should reject invalid months', () => {
      expect(isValidExpirationDate(0, currentYear + 1)).toBe(false);
      expect(isValidExpirationDate(13, currentYear + 1)).toBe(false);
    });
  });

  describe('isValidCVV', () => {
    it('should validate 3-digit CVV', () => {
      expect(isValidCVV('123')).toBe(true);
      expect(isValidCVV('000')).toBe(true);
    });

    it('should validate 4-digit CVV', () => {
      expect(isValidCVV('1234')).toBe(true);
    });

    it('should reject invalid CVV', () => {
      expect(isValidCVV('12')).toBe(false);
      expect(isValidCVV('12345')).toBe(false);
      expect(isValidCVV('abc')).toBe(false);
      expect(isValidCVV('')).toBe(false);
    });

    it('should handle formatted CVV', () => {
      expect(isValidCVV('123-')).toBe(true); // Strips non-digits
    });
  });

  describe('isNotEmpty', () => {
    it('should return true for non-empty strings', () => {
      expect(isNotEmpty('hello')).toBe(true);
      expect(isNotEmpty('  hello  ')).toBe(true);
      expect(isNotEmpty('a')).toBe(true);
    });

    it('should return false for empty strings', () => {
      expect(isNotEmpty('')).toBe(false);
      expect(isNotEmpty('   ')).toBe(false);
      expect(isNotEmpty('\t\n')).toBe(false);
    });
  });
});


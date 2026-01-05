/**
 * Validates an email address
 * @param email - Email to validate
 * @returns Boolean indicating if email is valid
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates a phone number (US format)
 * @param phone - Phone number to validate
 * @returns Boolean indicating if phone is valid
 */
export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length === 10 || cleaned.length === 11;
}

/**
 * Validates a zip code (US format)
 * @param zipCode - Zip code to validate
 * @returns Boolean indicating if zip code is valid
 */
export function isValidZipCode(zipCode: string): boolean {
  const zipRegex = /^\d{5}(-\d{4})?$/;
  return zipRegex.test(zipCode.trim());
}

/**
 * Validates a credit card number using Luhn algorithm
 * @param cardNumber - Credit card number to validate
 * @returns Boolean indicating if card number is valid
 */
export function isValidCreditCard(cardNumber: string): boolean {
  const cleaned = cardNumber.replace(/\D/g, '');
  if (cleaned.length < 13 || cleaned.length > 19) return false;

  let sum = 0;
  let isEven = false;

  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i], 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
}

/**
 * Validates credit card expiration date
 * @param month - Expiration month (1-12)
 * @param year - Expiration year (2 or 4 digits)
 * @returns Boolean indicating if card is not expired
 */
export function isValidExpirationDate(month: number, year: number): boolean {
  if (month < 1 || month > 12) return false;

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;

  // Handle 2-digit year
  const fullYear = year < 100 ? 2000 + year : year;

  if (fullYear < currentYear) return false;
  if (fullYear === currentYear && month < currentMonth) return false;

  return true;
}

/**
 * Validates CVV
 * @param cvv - CVV to validate
 * @returns Boolean indicating if CVV is valid
 */
export function isValidCVV(cvv: string): boolean {
  const cleaned = cvv.replace(/\D/g, '');
  return cleaned.length >= 3 && cleaned.length <= 4;
}

/**
 * Validates a required field is not empty
 * @param value - Value to validate
 * @returns Boolean indicating if value is not empty
 */
export function isNotEmpty(value: string): boolean {
  return value.trim().length > 0;
}

/**
 * Validates a string has minimum length
 * @param value - Value to validate
 * @param minLength - Minimum length
 * @returns Boolean indicating if value meets minimum length
 */
export function hasMinLength(value: string, minLength: number): boolean {
  return value.trim().length >= minLength;
}

/**
 * Validates a string has maximum length
 * @param value - Value to validate
 * @param maxLength - Maximum length
 * @returns Boolean indicating if value is within maximum length
 */
export function hasMaxLength(value: string, maxLength: number): boolean {
  return value.length <= maxLength;
}

/**
 * Validates quantity is within allowed range
 * @param quantity - Quantity to validate
 * @param min - Minimum allowed (default: 1)
 * @param max - Maximum allowed (default: 99)
 * @returns Boolean indicating if quantity is valid
 */
export function isValidQuantity(quantity: number, min: number = 1, max: number = 99): boolean {
  return Number.isInteger(quantity) && quantity >= min && quantity <= max;
}

/**
 * Validates a form field and returns error message
 * @param value - Value to validate
 * @param rules - Validation rules
 * @returns Error message or null if valid
 */
export function validateField(
  value: string,
  rules: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    email?: boolean;
    phone?: boolean;
    zipCode?: boolean;
  }
): string | null {
  if (rules.required && !isNotEmpty(value)) {
    return 'This field is required';
  }

  if (value && rules.minLength && !hasMinLength(value, rules.minLength)) {
    return `Must be at least ${rules.minLength} characters`;
  }

  if (value && rules.maxLength && !hasMaxLength(value, rules.maxLength)) {
    return `Must be no more than ${rules.maxLength} characters`;
  }

  if (value && rules.email && !isValidEmail(value)) {
    return 'Please enter a valid email address';
  }

  if (value && rules.phone && !isValidPhone(value)) {
    return 'Please enter a valid phone number';
  }

  if (value && rules.zipCode && !isValidZipCode(value)) {
    return 'Please enter a valid zip code';
  }

  return null;
}

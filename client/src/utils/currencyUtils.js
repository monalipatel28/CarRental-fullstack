// Currency conversion utility functions

// Current conversion rate (1 USD to INR)
const USD_TO_INR_RATE = 83.5;

/**
 * Convert USD to INR
 * @param {number} usdAmount - Amount in USD
 * @returns {number} - Amount in INR
 */
export const usdToInr = (usdAmount) => {
  if (!usdAmount && usdAmount !== 0) return 0;
  return Math.round(usdAmount * USD_TO_INR_RATE);
};

/**
 * Convert INR to USD
 * @param {number} inrAmount - Amount in INR
 * @returns {number} - Amount in USD
 */
export const inrToUsd = (inrAmount) => {
  if (!inrAmount && inrAmount !== 0) return 0;
  return Math.round((inrAmount / USD_TO_INR_RATE) * 100) / 100;
};

/**
 * Format price with currency symbol
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code ('USD' or 'INR')
 * @returns {string} - Formatted price with currency symbol
 */
export const formatPrice = (amount, currency = 'USD') => {
  if (currency === 'INR') {
    return `₹${amount}`;
  }
  return `$${amount}`;
};
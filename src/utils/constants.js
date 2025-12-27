/**
 * Application constants for the Stripe backend demo.
 * Contains product information and pricing details.
 */

// Supported currencies for payments
export const SUPPORTED_CURRENCIES = ['mxn', 'usd'];

// Hardcoded product configuration
// This demo only supports a single product: Therapy Session
export const PRODUCT = {
  id: 'therapy_session',
  name: 'Therapy Session',
  prices: {
    // Mexican Peso - 43500 centavos = $435.00 MXN
    mxn: {
      amount: 43500,
      formatted: '$435.00 MXN'
    },
    // US Dollar - 2300 cents = $23.00 USD
    usd: {
      amount: 2300,
      formatted: '$23.00 USD'
    }
  }
};

/**
 * Get the price amount for a given currency.
 * @param {string} currency - The currency code (mxn or usd)
 * @returns {number} The price in the smallest currency unit (centavos/cents)
 */
export const getPriceForCurrency = (currency) => {
  const normalizedCurrency = currency.toLowerCase();
  if (!SUPPORTED_CURRENCIES.includes(normalizedCurrency)) {
    throw new Error(`Unsupported currency: ${currency}`);
  }
  return PRODUCT.prices[normalizedCurrency].amount;
};

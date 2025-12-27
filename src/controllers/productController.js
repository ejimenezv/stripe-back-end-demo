/**
 * Product Controller
 * Handles product-related operations.
 */

import { PRODUCT } from '../utils/constants.js';

/**
 * GET /api/product
 * Returns the hardcoded product information with formatted prices.
 */
export const getProduct = (req, res) => {
  res.json({
    success: true,
    product: {
      id: PRODUCT.id,
      name: PRODUCT.name,
      prices: {
        mxn: {
          amount: PRODUCT.prices.mxn.amount,
          formatted: PRODUCT.prices.mxn.formatted
        },
        usd: {
          amount: PRODUCT.prices.usd.amount,
          formatted: PRODUCT.prices.usd.formatted
        }
      }
    }
  });
};

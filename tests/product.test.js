/**
 * Product Endpoint Tests
 */

import { jest } from '@jest/globals';
import request from 'supertest';

// Mock stripe before importing app
jest.unstable_mockModule('../src/config/stripe.js', () => ({
  default: {
    customers: { create: jest.fn(), retrieve: jest.fn() },
    paymentMethods: { create: jest.fn(), attach: jest.fn(), list: jest.fn() },
    paymentIntents: { create: jest.fn(), retrieve: jest.fn() },
    setupIntents: { create: jest.fn() },
    testHelpers: { customers: { fundCashBalance: jest.fn() } }
  }
}));

const { default: app } = await import('../src/app.js');

describe('Product Endpoint', () => {
  describe('GET /api/product', () => {
    it('should return product information with prices', async () => {
      const response = await request(app)
        .get('/api/product')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        product: {
          id: 'therapy_session',
          name: 'Therapy Session',
          prices: {
            mxn: {
              amount: 43500,
              formatted: '$435.00 MXN'
            },
            usd: {
              amount: 2300,
              formatted: '$23.00 USD'
            }
          }
        }
      });
    });
  });
});

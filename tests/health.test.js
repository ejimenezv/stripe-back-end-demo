/**
 * Health Endpoint Tests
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

describe('Health Endpoint', () => {
  describe('GET /health', () => {
    it('should return status ok', async () => {
      const response = await request(app)
        .get('/health')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toMatchObject({
        status: 'ok',
        service: 'stripe-backend-demo'
      });
      expect(response.body.timestamp).toBeDefined();
    });
  });
});

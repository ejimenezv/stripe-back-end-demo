/**
 * Payment Methods Endpoint Tests
 */

import { jest, beforeEach, describe, it, expect } from '@jest/globals';
import request from 'supertest';

// Create mock stripe instance
const mockStripe = {
  customers: {
    create: jest.fn(),
    retrieve: jest.fn()
  },
  paymentMethods: {
    create: jest.fn(),
    attach: jest.fn(),
    list: jest.fn()
  },
  paymentIntents: {
    create: jest.fn(),
    retrieve: jest.fn()
  },
  setupIntents: {
    create: jest.fn()
  },
  testHelpers: {
    customers: {
      fundCashBalance: jest.fn()
    }
  }
};

// Mock stripe before importing app
jest.unstable_mockModule('../src/config/stripe.js', () => ({
  default: mockStripe
}));

const { default: app } = await import('../src/app.js');

describe('Payment Methods Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/customers/:customerId/payment-methods', () => {
    it('should create and attach a payment method', async () => {
      const mockPaymentMethod = {
        id: 'pm_test123',
        type: 'card',
        card: {
          brand: 'visa',
          last4: '4242',
          exp_month: 12,
          exp_year: 2026
        }
      };

      mockStripe.paymentMethods.create.mockResolvedValue(mockPaymentMethod);
      mockStripe.paymentMethods.attach.mockResolvedValue(mockPaymentMethod);

      const response = await request(app)
        .post('/api/customers/cus_test123/payment-methods')
        .send({
          type: 'card',
          card: {
            number: '4242424242424242',
            exp_month: 12,
            exp_year: 2026,
            cvc: '123'
          }
        })
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toMatchObject({
        success: true,
        paymentMethod: {
          id: 'pm_test123',
          type: 'card',
          card: {
            brand: 'visa',
            last4: '4242',
            exp_month: 12,
            exp_year: 2026
          }
        }
      });

      expect(mockStripe.paymentMethods.create).toHaveBeenCalled();
      expect(mockStripe.paymentMethods.attach).toHaveBeenCalledWith('pm_test123', {
        customer: 'cus_test123'
      });
    });

    it('should return validation error for missing card details', async () => {
      const response = await request(app)
        .post('/api/customers/cus_test123/payment-methods')
        .send({
          type: 'card',
          card: {
            number: '4242424242424242'
            // Missing exp_month, exp_year, cvc
          }
        })
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Card details (number, exp_month, exp_year, cvc) are required',
          param: 'card'
        }
      });
    });

    it('should return validation error for invalid type', async () => {
      const response = await request(app)
        .post('/api/customers/cus_test123/payment-methods')
        .send({
          type: 'bank_account',
          card: {
            number: '4242424242424242',
            exp_month: 12,
            exp_year: 2026,
            cvc: '123'
          }
        })
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          type: 'validation_error',
          code: 'invalid_type',
          message: 'Only card payment methods are supported'
        }
      });
    });

    it('should return 404 for non-existent customer', async () => {
      const mockPaymentMethod = {
        id: 'pm_test123',
        type: 'card',
        card: { brand: 'visa', last4: '4242', exp_month: 12, exp_year: 2026 }
      };

      mockStripe.paymentMethods.create.mockResolvedValue(mockPaymentMethod);

      const error = new Error('No such customer');
      error.type = 'StripeInvalidRequestError';
      error.code = 'resource_missing';
      mockStripe.paymentMethods.attach.mockRejectedValue(error);

      const response = await request(app)
        .post('/api/customers/cus_nonexistent/payment-methods')
        .send({
          type: 'card',
          card: {
            number: '4242424242424242',
            exp_month: 12,
            exp_year: 2026,
            cvc: '123'
          }
        })
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          type: 'invalid_request_error',
          code: 'resource_missing',
          message: 'Customer not found'
        }
      });
    });
  });

  describe('GET /api/customers/:customerId/payment-methods', () => {
    it('should list payment methods for a customer', async () => {
      const mockPaymentMethods = {
        data: [
          {
            id: 'pm_test1',
            type: 'card',
            card: { brand: 'visa', last4: '4242' }
          },
          {
            id: 'pm_test2',
            type: 'card',
            card: { brand: 'mastercard', last4: '5555' }
          }
        ]
      };

      mockStripe.paymentMethods.list.mockResolvedValue(mockPaymentMethods);

      const response = await request(app)
        .get('/api/customers/cus_test123/payment-methods')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        paymentMethods: [
          { id: 'pm_test1', type: 'card', card: { brand: 'visa', last4: '4242' } },
          { id: 'pm_test2', type: 'card', card: { brand: 'mastercard', last4: '5555' } }
        ]
      });

      expect(mockStripe.paymentMethods.list).toHaveBeenCalledWith({
        customer: 'cus_test123',
        type: 'card'
      });
    });
  });

  describe('POST /api/payment-methods/create-setup-intent', () => {
    it('should create a SetupIntent', async () => {
      const mockSetupIntent = {
        id: 'seti_test123',
        client_secret: 'seti_test123_secret',
        status: 'requires_payment_method'
      };

      mockStripe.setupIntents.create.mockResolvedValue(mockSetupIntent);

      const response = await request(app)
        .post('/api/payment-methods/create-setup-intent')
        .send({ customerId: 'cus_test123' })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        setupIntent: {
          id: 'seti_test123',
          client_secret: 'seti_test123_secret',
          status: 'requires_payment_method'
        }
      });

      expect(mockStripe.setupIntents.create).toHaveBeenCalledWith({
        customer: 'cus_test123',
        payment_method_types: ['card']
      });
    });

    it('should return validation error when customerId is missing', async () => {
      const response = await request(app)
        .post('/api/payment-methods/create-setup-intent')
        .send({})
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'customerId is required'
        }
      });
    });
  });
});

/**
 * Customer Endpoint Tests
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

describe('Customer Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/customers', () => {
    it('should create a customer with valid email', async () => {
      const mockCustomer = {
        id: 'cus_test123',
        email: 'test@example.com',
        name: 'Test User',
        created: 1234567890
      };

      mockStripe.customers.create.mockResolvedValue(mockCustomer);

      const response = await request(app)
        .post('/api/customers')
        .send({ email: 'test@example.com', name: 'Test User' })
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toMatchObject({
        success: true,
        customer: {
          id: 'cus_test123',
          email: 'test@example.com',
          name: 'Test User',
          created: 1234567890
        }
      });

      expect(mockStripe.customers.create).toHaveBeenCalledWith({
        email: 'test@example.com',
        name: 'Test User',
        metadata: undefined
      });
    });

    it('should return validation error when email is missing', async () => {
      const response = await request(app)
        .post('/api/customers')
        .send({ name: 'Test User' })
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Email is required',
          param: 'email'
        }
      });

      expect(mockStripe.customers.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/customers/:customerId', () => {
    it('should retrieve an existing customer with payment methods', async () => {
      const mockCustomer = {
        id: 'cus_test123',
        email: 'test@example.com',
        name: 'Test User',
        deleted: false
      };

      const mockPaymentMethods = {
        data: [
          {
            id: 'pm_test123',
            type: 'card',
            card: {
              brand: 'visa',
              last4: '4242'
            }
          }
        ]
      };

      mockStripe.customers.retrieve.mockResolvedValue(mockCustomer);
      mockStripe.paymentMethods.list.mockResolvedValue(mockPaymentMethods);

      const response = await request(app)
        .get('/api/customers/cus_test123')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        customer: {
          id: 'cus_test123',
          email: 'test@example.com',
          name: 'Test User',
          payment_methods: [
            {
              id: 'pm_test123',
              type: 'card',
              card: {
                brand: 'visa',
                last4: '4242'
              }
            }
          ]
        }
      });
    });

    it('should return 404 for non-existent customer', async () => {
      const error = new Error('No such customer');
      error.type = 'StripeInvalidRequestError';
      error.code = 'resource_missing';

      mockStripe.customers.retrieve.mockRejectedValue(error);

      const response = await request(app)
        .get('/api/customers/cus_nonexistent')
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

    it('should return 404 for deleted customer', async () => {
      const mockDeletedCustomer = {
        id: 'cus_deleted123',
        deleted: true
      };

      mockStripe.customers.retrieve.mockResolvedValue(mockDeletedCustomer);

      const response = await request(app)
        .get('/api/customers/cus_deleted123')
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
});

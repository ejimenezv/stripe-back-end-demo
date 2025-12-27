/**
 * Bank Transfer Payment Tests
 * Tests for bank transfer (SPEI/ACH) payment processing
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
jest.unstable_mockModule('../../src/config/stripe.js', () => ({
  default: mockStripe
}));

const { default: app } = await import('../../src/app.js');

describe('Bank Transfer Payment Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/payments/bank-transfer', () => {
    describe('MXN Bank Transfer (SPEI)', () => {
      it('should create a MXN bank transfer with SPEI instructions', async () => {
        const mockPaymentIntent = {
          id: 'pi_mxn_bank123',
          status: 'requires_action',
          amount: 43500,
          currency: 'mxn',
          next_action: {
            type: 'display_bank_transfer_instructions',
            display_bank_transfer_instructions: {
              type: 'mx_bank_transfer',
              reference: 'STRIPE-REF-MXN-123',
              amount_remaining: 43500,
              expires_at: Math.floor(Date.now() / 1000) + 86400,
              hosted_instructions_url: 'https://stripe.com/instructions/mxn',
              financial_addresses: [{
                spei: {
                  clabe: '032180000118359719',
                  bank_name: 'STP'
                }
              }]
            }
          }
        };

        mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);

        const response = await request(app)
          .post('/api/payments/bank-transfer')
          .send({
            customerId: 'cus_test123',
            currency: 'mxn',
            description: 'MXN bank transfer test'
          })
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toMatchObject({
          success: true,
          payment: {
            id: 'pi_mxn_bank123',
            status: 'requires_action',
            amount: 43500,
            currency: 'mxn',
            nextAction: {
              type: 'display_bank_transfer_instructions',
              bankTransferInstructions: {
                type: 'mx_bank_transfer',
                reference: 'STRIPE-REF-MXN-123',
                clabe: '032180000118359719',
                bank: 'STP'
              }
            }
          }
        });

        expect(response.body.expiresAt).toBeDefined();

        expect(mockStripe.paymentIntents.create).toHaveBeenCalledWith({
          amount: 43500,
          currency: 'mxn',
          customer: 'cus_test123',
          payment_method_types: ['customer_balance'],
          payment_method_data: {
            type: 'customer_balance'
          },
          payment_method_options: {
            customer_balance: {
              funding_type: 'bank_transfer',
              bank_transfer: {
                type: 'mx_bank_transfer'
              }
            }
          },
          confirm: true,
          description: 'MXN bank transfer test'
        });
      });
    });

    describe('USD Bank Transfer (ACH)', () => {
      it('should create a USD bank transfer with ACH instructions', async () => {
        const mockPaymentIntent = {
          id: 'pi_usd_bank123',
          status: 'requires_action',
          amount: 2300,
          currency: 'usd',
          next_action: {
            type: 'display_bank_transfer_instructions',
            display_bank_transfer_instructions: {
              type: 'us_bank_transfer',
              reference: 'STRIPE-REF-USD-123',
              amount_remaining: 2300,
              expires_at: Math.floor(Date.now() / 1000) + 86400,
              hosted_instructions_url: 'https://stripe.com/instructions/usd',
              financial_addresses: [{
                aba: {
                  routing_number: '121000248',
                  account_number: '123456789',
                  bank_name: 'Bank of America'
                }
              }]
            }
          }
        };

        mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);

        const response = await request(app)
          .post('/api/payments/bank-transfer')
          .send({
            customerId: 'cus_test123',
            currency: 'usd'
          })
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toMatchObject({
          success: true,
          payment: {
            id: 'pi_usd_bank123',
            status: 'requires_action',
            amount: 2300,
            currency: 'usd',
            nextAction: {
              type: 'display_bank_transfer_instructions',
              bankTransferInstructions: {
                type: 'us_bank_transfer',
                reference: 'STRIPE-REF-USD-123',
                routingNumber: '121000248',
                accountNumber: '123456789',
                bank: 'Bank of America'
              }
            }
          }
        });

        expect(mockStripe.paymentIntents.create).toHaveBeenCalledWith(
          expect.objectContaining({
            payment_method_options: {
              customer_balance: {
                funding_type: 'bank_transfer',
                bank_transfer: {
                  type: 'us_bank_transfer'
                }
              }
            }
          })
        );
      });
    });

    describe('Validation Errors', () => {
      it('should return error when customerId is missing', async () => {
        const response = await request(app)
          .post('/api/payments/bank-transfer')
          .send({ currency: 'mxn' })
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: {
            type: 'validation_error',
            code: 'missing_required_field',
            message: 'Customer ID is required',
            param: 'customerId'
          }
        });
      });

      it('should return error when currency is missing', async () => {
        const response = await request(app)
          .post('/api/payments/bank-transfer')
          .send({ customerId: 'cus_test123' })
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: {
            type: 'validation_error',
            code: 'missing_required_field',
            message: 'Currency is required',
            param: 'currency'
          }
        });
      });

      it('should return error for unsupported currency', async () => {
        const response = await request(app)
          .post('/api/payments/bank-transfer')
          .send({
            customerId: 'cus_test123',
            currency: 'eur'
          })
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: {
            type: 'validation_error',
            code: 'invalid_currency',
            message: 'Unsupported currency: eur'
          }
        });
      });
    });
  });

  describe('POST /api/payments/bank-transfer/simulate-success', () => {
    it('should simulate a successful bank transfer', async () => {
      const mockPendingPayment = {
        id: 'pi_bank_pending',
        status: 'requires_action',
        amount: 43500,
        currency: 'mxn',
        customer: 'cus_test123'
      };

      const mockCompletedPayment = {
        id: 'pi_bank_pending',
        status: 'succeeded',
        amount: 43500,
        currency: 'mxn'
      };

      mockStripe.paymentIntents.retrieve
        .mockResolvedValueOnce(mockPendingPayment)
        .mockResolvedValueOnce(mockCompletedPayment);
      mockStripe.testHelpers.customers.fundCashBalance.mockResolvedValue({});

      const response = await request(app)
        .post('/api/payments/bank-transfer/simulate-success')
        .send({ paymentIntentId: 'pi_bank_pending' })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        payment: {
          id: 'pi_bank_pending',
          status: 'succeeded',
          amount: 43500,
          currency: 'mxn'
        }
      });

      expect(mockStripe.testHelpers.customers.fundCashBalance).toHaveBeenCalledWith(
        'cus_test123',
        {
          amount: 43500,
          currency: 'mxn'
        }
      );
    });

    it('should return error when paymentIntentId is missing', async () => {
      const response = await request(app)
        .post('/api/payments/bank-transfer/simulate-success')
        .send({})
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Payment intent ID is required'
        }
      });
    });

    it('should return error when payment intent has no customer', async () => {
      const mockPaymentWithoutCustomer = {
        id: 'pi_no_customer',
        status: 'requires_action',
        amount: 2300,
        currency: 'usd',
        customer: null
      };

      mockStripe.paymentIntents.retrieve.mockResolvedValue(mockPaymentWithoutCustomer);

      const response = await request(app)
        .post('/api/payments/bank-transfer/simulate-success')
        .send({ paymentIntentId: 'pi_no_customer' })
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          type: 'invalid_request_error',
          code: 'missing_customer',
          message: 'Payment intent does not have an associated customer'
        }
      });
    });

    it('should return 404 for non-existent payment intent', async () => {
      const error = new Error('No such payment intent');
      error.type = 'StripeInvalidRequestError';
      error.code = 'resource_missing';

      mockStripe.paymentIntents.retrieve.mockRejectedValue(error);

      const response = await request(app)
        .post('/api/payments/bank-transfer/simulate-success')
        .send({ paymentIntentId: 'pi_nonexistent' })
        .expect(404);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          type: 'invalid_request_error',
          code: 'resource_missing',
          message: 'Payment intent not found'
        }
      });
    });
  });
});

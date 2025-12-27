/**
 * Card Payment Tests
 * Tests for card payment processing including success, 3D Secure, and decline scenarios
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

describe('Card Payment Endpoints', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/payments/card', () => {
    describe('Successful Payment', () => {
      it('should process a successful card payment', async () => {
        const mockPaymentIntent = {
          id: 'pi_success123',
          status: 'succeeded',
          amount: 2300,
          currency: 'usd',
          payment_method: 'pm_test123'
        };

        mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);

        const response = await request(app)
          .post('/api/payments/card')
          .send({
            customerId: 'cus_test123',
            paymentMethodId: 'pm_test123',
            currency: 'usd',
            description: 'Test payment'
          })
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toMatchObject({
          success: true,
          payment: {
            id: 'pi_success123',
            status: 'succeeded',
            amount: 2300,
            currency: 'usd',
            paymentMethod: 'pm_test123'
          }
        });

        expect(mockStripe.paymentIntents.create).toHaveBeenCalledWith({
          amount: 2300,
          currency: 'usd',
          customer: 'cus_test123',
          payment_method: 'pm_test123',
          payment_method_types: ['card'],
          confirm: true,
          description: 'Test payment',
          return_url: 'https://example.com/return'
        });
      });

      it('should process a successful MXN payment', async () => {
        const mockPaymentIntent = {
          id: 'pi_mxn123',
          status: 'succeeded',
          amount: 43500,
          currency: 'mxn',
          payment_method: 'pm_test123'
        };

        mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);

        const response = await request(app)
          .post('/api/payments/card')
          .send({
            customerId: 'cus_test123',
            paymentMethodId: 'pm_test123',
            currency: 'mxn'
          })
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toMatchObject({
          success: true,
          payment: {
            id: 'pi_mxn123',
            status: 'succeeded',
            amount: 43500,
            currency: 'mxn'
          }
        });
      });
    });

    describe('3D Secure Required', () => {
      it('should return requires_action for 3D Secure card', async () => {
        const mockPaymentIntent = {
          id: 'pi_3ds123',
          status: 'requires_action',
          amount: 2300,
          currency: 'usd',
          client_secret: 'pi_3ds123_secret_mock',
          next_action: {
            type: 'redirect_to_url',
            redirect_to_url: {
              url: 'https://stripe.com/3ds-redirect'
            }
          }
        };

        mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);

        const response = await request(app)
          .post('/api/payments/card')
          .send({
            customerId: 'cus_test123',
            paymentMethodId: 'pm_3ds123',
            currency: 'usd'
          })
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toMatchObject({
          success: true,
          requiresAction: true,
          payment: {
            id: 'pi_3ds123',
            status: 'requires_action',
            clientSecret: 'pi_3ds123_secret_mock',
            nextAction: {
              type: 'redirect_to_url',
              redirectUrl: 'https://stripe.com/3ds-redirect'
            }
          }
        });
      });

      it('should handle use_stripe_sdk action type', async () => {
        const mockPaymentIntent = {
          id: 'pi_3ds_sdk',
          status: 'requires_action',
          amount: 2300,
          currency: 'usd',
          client_secret: 'pi_3ds_sdk_secret',
          next_action: {
            type: 'use_stripe_sdk'
          }
        };

        mockStripe.paymentIntents.create.mockResolvedValue(mockPaymentIntent);

        const response = await request(app)
          .post('/api/payments/card')
          .send({
            customerId: 'cus_test123',
            paymentMethodId: 'pm_test123',
            currency: 'usd'
          })
          .expect(200);

        expect(response.body.payment.nextAction.type).toBe('use_stripe_sdk');
      });
    });

    describe('Card Declined', () => {
      it('should handle generic card decline', async () => {
        const error = new Error('Your card was declined.');
        error.type = 'StripeCardError';
        error.code = 'card_declined';
        error.decline_code = 'generic_decline';
        error.payment_intent = {
          id: 'pi_declined',
          status: 'requires_payment_method'
        };

        mockStripe.paymentIntents.create.mockRejectedValue(error);

        const response = await request(app)
          .post('/api/payments/card')
          .send({
            customerId: 'cus_test123',
            paymentMethodId: 'pm_decline123',
            currency: 'usd'
          })
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toMatchObject({
          success: false,
          error: {
            type: 'card_error',
            code: 'card_declined',
            declineCode: 'generic_decline',
            message: 'Your card was declined.'
          },
          payment: {
            id: 'pi_declined',
            status: 'requires_payment_method'
          }
        });
      });

      it('should handle insufficient funds decline', async () => {
        const error = new Error('Your card has insufficient funds.');
        error.type = 'StripeCardError';
        error.code = 'card_declined';
        error.decline_code = 'insufficient_funds';
        error.payment_intent = {
          id: 'pi_insufficient',
          status: 'requires_payment_method'
        };

        mockStripe.paymentIntents.create.mockRejectedValue(error);

        const response = await request(app)
          .post('/api/payments/card')
          .send({
            customerId: 'cus_test123',
            paymentMethodId: 'pm_insufficient',
            currency: 'usd'
          })
          .expect(200);

        expect(response.body.error.declineCode).toBe('insufficient_funds');
      });

      it('should handle expired card decline', async () => {
        const error = new Error('Your card has expired.');
        error.type = 'StripeCardError';
        error.code = 'expired_card';
        error.decline_code = 'expired_card';

        mockStripe.paymentIntents.create.mockRejectedValue(error);

        const response = await request(app)
          .post('/api/payments/card')
          .send({
            customerId: 'cus_test123',
            paymentMethodId: 'pm_expired',
            currency: 'usd'
          })
          .expect(200);

        expect(response.body.error.code).toBe('expired_card');
      });
    });

    describe('Validation Errors', () => {
      it('should return error when customerId is missing', async () => {
        const response = await request(app)
          .post('/api/payments/card')
          .send({
            paymentMethodId: 'pm_test123',
            currency: 'usd'
          })
          .expect('Content-Type', /json/)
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

      it('should return error when paymentMethodId is missing', async () => {
        const response = await request(app)
          .post('/api/payments/card')
          .send({
            customerId: 'cus_test123',
            currency: 'usd'
          })
          .expect(400);

        expect(response.body.error.param).toBe('paymentMethodId');
      });

      it('should return error when currency is missing', async () => {
        const response = await request(app)
          .post('/api/payments/card')
          .send({
            customerId: 'cus_test123',
            paymentMethodId: 'pm_test123'
          })
          .expect(400);

        expect(response.body.error.param).toBe('currency');
      });

      it('should return error for unsupported currency', async () => {
        const response = await request(app)
          .post('/api/payments/card')
          .send({
            customerId: 'cus_test123',
            paymentMethodId: 'pm_test123',
            currency: 'eur'
          })
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          error: {
            type: 'validation_error',
            code: 'invalid_currency',
            message: 'Unsupported currency: eur',
            param: 'currency'
          }
        });
      });
    });
  });

  describe('POST /api/payments/card/confirm', () => {
    it('should confirm a payment after 3D Secure', async () => {
      const mockPaymentIntent = {
        id: 'pi_confirmed123',
        status: 'succeeded',
        amount: 2300,
        currency: 'usd'
      };

      mockStripe.paymentIntents.retrieve.mockResolvedValue(mockPaymentIntent);

      const response = await request(app)
        .post('/api/payments/card/confirm')
        .send({ paymentIntentId: 'pi_confirmed123' })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        payment: {
          id: 'pi_confirmed123',
          status: 'succeeded',
          amount: 2300,
          currency: 'usd'
        }
      });
    });

    it('should return validation error when paymentIntentId is missing', async () => {
      const response = await request(app)
        .post('/api/payments/card/confirm')
        .send({})
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Payment intent ID is required',
          param: 'paymentIntentId'
        }
      });
    });

    it('should return 404 for non-existent payment intent', async () => {
      const error = new Error('No such payment intent');
      error.type = 'StripeInvalidRequestError';
      error.code = 'resource_missing';

      mockStripe.paymentIntents.retrieve.mockRejectedValue(error);

      const response = await request(app)
        .post('/api/payments/card/confirm')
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

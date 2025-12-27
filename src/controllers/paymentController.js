/**
 * Payment Controller
 * Handles Stripe payment processing operations.
 */

import stripe from '../config/stripe.js';
import { getPriceForCurrency } from '../utils/constants.js';

/**
 * Process a card payment.
 * POST /api/payments/card
 *
 * Handles three scenarios:
 * a) Payment succeeds immediately (status: succeeded)
 * b) Payment requires 3D Secure (status: requires_action)
 * c) Payment fails (return error details with decline codes)
 */
export const processCardPayment = async (req, res, next) => {
  try {
    const { customerId, paymentMethodId, currency, description } = req.body;

    // Validate required fields
    if (!customerId) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Customer ID is required',
          param: 'customerId'
        }
      });
    }

    if (!paymentMethodId) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Payment method ID is required',
          param: 'paymentMethodId'
        }
      });
    }

    if (!currency) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Currency is required',
          param: 'currency'
        }
      });
    }

    // Get price from constants based on currency
    let amount;
    try {
      amount = getPriceForCurrency(currency);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'invalid_currency',
          message: error.message,
          param: 'currency'
        }
      });
    }

    // Create a PaymentIntent with confirm: true
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: currency.toLowerCase(),
      customer: customerId,
      payment_method: paymentMethodId,
      payment_method_types: ['card'],
      confirm: true,
      description,
      return_url: 'https://example.com/return'
    });

    // Handle payment succeeded immediately
    if (paymentIntent.status === 'succeeded') {
      return res.status(200).json({
        success: true,
        payment: {
          id: paymentIntent.id,
          status: paymentIntent.status,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
          paymentMethod: paymentIntent.payment_method
        }
      });
    }

    // Handle payment requires 3D Secure
    if (paymentIntent.status === 'requires_action') {
      return res.status(200).json({
        success: true,
        requiresAction: true,
        payment: {
          id: paymentIntent.id,
          status: paymentIntent.status,
          clientSecret: paymentIntent.client_secret,
          nextAction: {
            type: paymentIntent.next_action?.type || 'use_stripe_sdk',
            redirectUrl: paymentIntent.next_action?.redirect_to_url?.url
          }
        }
      });
    }

    // Handle other statuses (e.g., requires_payment_method)
    return res.status(200).json({
      success: true,
      payment: {
        id: paymentIntent.id,
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency
      }
    });
  } catch (error) {
    // Handle StripeCardError to extract decline codes
    if (error.type === 'StripeCardError') {
      return res.status(200).json({
        success: false,
        error: {
          type: 'card_error',
          code: error.code,
          declineCode: error.decline_code,
          message: error.message
        },
        payment: {
          id: error.payment_intent?.id,
          status: error.payment_intent?.status || 'requires_payment_method'
        }
      });
    }
    next(error);
  }
};

/**
 * Create a bank transfer payment.
 * POST /api/payments/bank-transfer
 *
 * Creates a PaymentIntent for bank transfer with appropriate payment method types:
 * - For MXN: uses 'customer_balance' with bank_transfer funding (SPEI)
 * - For USD: uses 'customer_balance' with bank_transfer funding
 */
export const createBankTransferPayment = async (req, res, next) => {
  try {
    const { customerId, currency, description } = req.body;

    // Validate required fields
    if (!customerId) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Customer ID is required',
          param: 'customerId'
        }
      });
    }

    if (!currency) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Currency is required',
          param: 'currency'
        }
      });
    }

    // Get price from constants based on currency
    let amount;
    try {
      amount = getPriceForCurrency(currency);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'invalid_currency',
          message: error.message,
          param: 'currency'
        }
      });
    }

    const currencyLower = currency.toLowerCase();

    // Build payment_method_options for bank transfer
    const paymentMethodOptions = {
      customer_balance: {
        funding_type: 'bank_transfer',
        bank_transfer: {
          type: currencyLower === 'mxn' ? 'mx_bank_transfer' : 'us_bank_transfer'
        }
      }
    };

    // Create a PaymentIntent for bank transfer
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: currencyLower,
      customer: customerId,
      payment_method_types: ['customer_balance'],
      payment_method_data: {
        type: 'customer_balance'
      },
      payment_method_options: paymentMethodOptions,
      confirm: true,
      description
    });

    // Build response with transfer instructions
    const response = {
      success: true,
      payment: {
        id: paymentIntent.id,
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency
      }
    };

    // Include next_action if present (contains bank transfer instructions)
    if (paymentIntent.next_action) {
      response.payment.nextAction = {
        type: paymentIntent.next_action.type
      };

      // Extract bank transfer instructions based on the type
      if (paymentIntent.next_action.display_bank_transfer_instructions) {
        const instructions = paymentIntent.next_action.display_bank_transfer_instructions;
        response.payment.nextAction.bankTransferInstructions = {
          type: instructions.type,
          reference: instructions.reference,
          amountRemaining: instructions.amount_remaining
        };

        // Include SPEI-specific fields for MXN
        if (instructions.financial_addresses) {
          const financialAddress = instructions.financial_addresses[0];
          if (financialAddress?.spei) {
            response.payment.nextAction.bankTransferInstructions.clabe = financialAddress.spei.clabe;
            response.payment.nextAction.bankTransferInstructions.bank = financialAddress.spei.bank_name;
          } else if (financialAddress?.aba) {
            response.payment.nextAction.bankTransferInstructions.routingNumber = financialAddress.aba.routing_number;
            response.payment.nextAction.bankTransferInstructions.accountNumber = financialAddress.aba.account_number;
            response.payment.nextAction.bankTransferInstructions.bank = financialAddress.aba.bank_name;
          }
        }

        // Include expiration time
        if (instructions.hosted_instructions_url) {
          response.payment.nextAction.hostedInstructionsUrl = instructions.hosted_instructions_url;
        }
      }

      // Include expiration
      if (paymentIntent.next_action.display_bank_transfer_instructions?.expires_at) {
        response.expiresAt = new Date(
          paymentIntent.next_action.display_bank_transfer_instructions.expires_at * 1000
        ).toISOString();
      }
    }

    return res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

/**
 * Simulate a successful bank transfer (TEST MODE ONLY).
 * POST /api/payments/bank-transfer/simulate-success
 *
 * Uses Stripe's test helpers to fund the customer balance and complete the payment.
 */
export const simulateBankTransferSuccess = async (req, res, next) => {
  try {
    const { paymentIntentId } = req.body;

    // Validate required fields
    if (!paymentIntentId) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Payment intent ID is required',
          param: 'paymentIntentId'
        }
      });
    }

    // Retrieve the payment intent to get customer and amount info
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (!paymentIntent.customer) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'invalid_request_error',
          code: 'missing_customer',
          message: 'Payment intent does not have an associated customer'
        }
      });
    }

    // Use Stripe's test helpers to fund the customer balance
    // This simulates a bank transfer arriving
    await stripe.testHelpers.customers.fundCashBalance(paymentIntent.customer, {
      amount: paymentIntent.amount,
      currency: paymentIntent.currency
    });

    // Retrieve the updated payment intent (should now be succeeded)
    const updatedPaymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    return res.status(200).json({
      success: true,
      payment: {
        id: updatedPaymentIntent.id,
        status: updatedPaymentIntent.status,
        amount: updatedPaymentIntent.amount,
        currency: updatedPaymentIntent.currency
      }
    });
  } catch (error) {
    // Handle Stripe's "resource_missing" error for non-existent payment intents
    if (error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing') {
      return res.status(404).json({
        success: false,
        error: {
          type: 'invalid_request_error',
          code: 'resource_missing',
          message: 'Payment intent not found'
        }
      });
    }
    next(error);
  }
};

/**
 * Confirm a payment after 3D Secure authentication.
 * POST /api/payments/card/confirm
 *
 * Called after frontend completes 3D Secure using stripe.handleCardAction()
 */
export const confirmCardPayment = async (req, res, next) => {
  try {
    const { paymentIntentId } = req.body;

    // Validate required fields
    if (!paymentIntentId) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Payment intent ID is required',
          param: 'paymentIntentId'
        }
      });
    }

    // Retrieve and return the current status of the PaymentIntent
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    return res.status(200).json({
      success: true,
      payment: {
        id: paymentIntent.id,
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency
      }
    });
  } catch (error) {
    // Handle Stripe's "resource_missing" error for non-existent payment intents
    if (error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing') {
      return res.status(404).json({
        success: false,
        error: {
          type: 'invalid_request_error',
          code: 'resource_missing',
          message: 'Payment intent not found'
        }
      });
    }
    next(error);
  }
};

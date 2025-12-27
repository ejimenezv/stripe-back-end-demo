/**
 * Payment Method Controller
 * Handles Stripe payment method operations.
 *
 * ⚠️  WARNING: TESTING ONLY ⚠️
 * Handling raw card numbers server-side is for TESTING purposes only.
 * In production, payment methods should ALWAYS be created client-side
 * using Stripe.js/Elements to maintain PCI compliance.
 */

import stripe from '../config/stripe.js';

/**
 * Create and attach a payment method to a customer.
 * POST /api/customers/:customerId/payment-methods
 *
 * ⚠️  WARNING: This endpoint accepts raw card details for TESTING ONLY.
 * In production, use Stripe.js to create payment methods client-side.
 */
export const createPaymentMethod = async (req, res, next) => {
  try {
    const { customerId } = req.params;
    const { type, card } = req.body;

    // Validate required fields
    if (!type || type !== 'card') {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'invalid_type',
          message: 'Only card payment methods are supported',
          param: 'type'
        }
      });
    }

    if (!card || !card.number || !card.exp_month || !card.exp_year || !card.cvc) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Card details (number, exp_month, exp_year, cvc) are required',
          param: 'card'
        }
      });
    }

    // Create the payment method via Stripe
    const paymentMethod = await stripe.paymentMethods.create({
      type: 'card',
      card: {
        number: card.number,
        exp_month: card.exp_month,
        exp_year: card.exp_year,
        cvc: card.cvc
      }
    });

    // Attach the payment method to the customer
    await stripe.paymentMethods.attach(paymentMethod.id, {
      customer: customerId
    });

    // Return response in specified format
    res.status(201).json({
      success: true,
      paymentMethod: {
        id: paymentMethod.id,
        type: paymentMethod.type,
        card: {
          brand: paymentMethod.card.brand,
          last4: paymentMethod.card.last4,
          exp_month: paymentMethod.card.exp_month,
          exp_year: paymentMethod.card.exp_year
        }
      }
    });
  } catch (error) {
    // Handle Stripe's "resource_missing" error for non-existent customers
    if (error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing') {
      return res.status(404).json({
        success: false,
        error: {
          type: 'invalid_request_error',
          code: 'resource_missing',
          message: 'Customer not found'
        }
      });
    }
    next(error);
  }
};

/**
 * List all card payment methods for a customer.
 * GET /api/customers/:customerId/payment-methods
 */
export const listPaymentMethods = async (req, res, next) => {
  try {
    const { customerId } = req.params;

    // Retrieve payment methods for this customer
    const paymentMethods = await stripe.paymentMethods.list({
      customer: customerId,
      type: 'card'
    });

    // Format payment methods
    const formattedPaymentMethods = paymentMethods.data.map(pm => ({
      id: pm.id,
      type: pm.type,
      card: {
        brand: pm.card.brand,
        last4: pm.card.last4
      }
    }));

    // Return response in specified format
    res.status(200).json({
      success: true,
      paymentMethods: formattedPaymentMethods
    });
  } catch (error) {
    // Handle Stripe's "resource_missing" error for non-existent customers
    if (error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing') {
      return res.status(404).json({
        success: false,
        error: {
          type: 'invalid_request_error',
          code: 'resource_missing',
          message: 'Customer not found'
        }
      });
    }
    next(error);
  }
};

/**
 * Create a SetupIntent for client-side payment method collection.
 * POST /api/payment-methods/create-setup-intent
 *
 * This is the RECOMMENDED approach for production:
 * Use the client_secret with Stripe.js to securely collect payment details.
 */
export const createSetupIntent = async (req, res, next) => {
  try {
    const { customerId } = req.body;

    // Validate required fields
    if (!customerId) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'customerId is required',
          param: 'customerId'
        }
      });
    }

    // Create a SetupIntent for the customer
    const setupIntent = await stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: ['card']
    });

    // Return response in specified format
    res.status(200).json({
      success: true,
      setupIntent: {
        id: setupIntent.id,
        client_secret: setupIntent.client_secret,
        status: setupIntent.status
      }
    });
  } catch (error) {
    // Handle Stripe's "resource_missing" error for non-existent customers
    if (error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing') {
      return res.status(404).json({
        success: false,
        error: {
          type: 'invalid_request_error',
          code: 'resource_missing',
          message: 'Customer not found'
        }
      });
    }
    next(error);
  }
};

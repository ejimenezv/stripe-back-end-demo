/**
 * Customer Controller
 * Handles Stripe customer management operations.
 */

import stripe from '../config/stripe.js';

/**
 * Create a new Stripe customer.
 * POST /api/customers
 */
export const createCustomer = async (req, res, next) => {
  try {
    const { email, name, metadata } = req.body;

    // Validate required fields
    if (!email) {
      return res.status(400).json({
        success: false,
        error: {
          type: 'validation_error',
          code: 'missing_required_field',
          message: 'Email is required',
          param: 'email'
        }
      });
    }

    // Create customer in Stripe
    const customer = await stripe.customers.create({
      email,
      name,
      metadata
    });

    // Return response in specified format
    res.status(201).json({
      success: true,
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        created: customer.created
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve a customer by ID, including their payment methods.
 * GET /api/customers/:customerId
 */
export const getCustomer = async (req, res, next) => {
  try {
    const { customerId } = req.params;

    // Retrieve customer from Stripe
    const customer = await stripe.customers.retrieve(customerId);

    // Check if customer was deleted
    if (customer.deleted) {
      return res.status(404).json({
        success: false,
        error: {
          type: 'invalid_request_error',
          code: 'resource_missing',
          message: 'Customer not found'
        }
      });
    }

    // Retrieve payment methods for this customer
    const paymentMethods = await stripe.paymentMethods.list({
      customer: customerId,
      type: 'card'
    });

    // Format payment methods
    const formattedPaymentMethods = paymentMethods.data.map(pm => ({
      id: pm.id,
      type: pm.type,
      card: pm.card ? {
        brand: pm.card.brand,
        last4: pm.card.last4
      } : undefined
    }));

    // Return response in specified format
    res.status(200).json({
      success: true,
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        payment_methods: formattedPaymentMethods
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

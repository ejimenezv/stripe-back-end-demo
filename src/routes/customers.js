/**
 * Customer Routes
 * Defines API endpoints for customer management.
 */

import express from 'express';
import { createCustomer, getCustomer } from '../controllers/customerController.js';
import {
  createPaymentMethod,
  listPaymentMethods
} from '../controllers/paymentMethodController.js';

const router = express.Router();

// POST /api/customers - Create a new customer
router.post('/', createCustomer);

// GET /api/customers/:customerId - Get customer by ID
router.get('/:customerId', getCustomer);

// POST /api/customers/:customerId/payment-methods - Create and attach payment method (TESTING ONLY)
router.post('/:customerId/payment-methods', createPaymentMethod);

// GET /api/customers/:customerId/payment-methods - List payment methods
router.get('/:customerId/payment-methods', listPaymentMethods);

export default router;

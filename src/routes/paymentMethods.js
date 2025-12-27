/**
 * Payment Methods Routes
 * Defines API endpoints for payment method management.
 *
 * Note: Customer-specific payment method routes are defined in customers.js
 * to provide a more intuitive URL structure: /api/customers/:customerId/payment-methods
 */

import express from 'express';
import { createSetupIntent } from '../controllers/paymentMethodController.js';

const router = express.Router();

// POST /api/payment-methods/create-setup-intent - Create a SetupIntent (RECOMMENDED for production)
router.post('/create-setup-intent', createSetupIntent);

export default router;

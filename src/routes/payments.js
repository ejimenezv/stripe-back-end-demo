/**
 * Payment Routes
 * Defines the payment-related API endpoints.
 */

import express from 'express';
import {
  processCardPayment,
  confirmCardPayment,
  createBankTransferPayment,
  simulateBankTransferSuccess
} from '../controllers/paymentController.js';

const router = express.Router();

/**
 * POST /api/payments/card
 * Process a card payment.
 */
router.post('/card', processCardPayment);

/**
 * POST /api/payments/card/confirm
 * Confirm a payment after 3D Secure authentication.
 */
router.post('/card/confirm', confirmCardPayment);

/**
 * POST /api/payments/bank-transfer
 * Create a bank transfer payment (generates transfer instructions).
 */
router.post('/bank-transfer', createBankTransferPayment);

/**
 * POST /api/payments/bank-transfer/simulate-success
 * Simulate a successful bank transfer (TEST MODE ONLY).
 */
router.post('/bank-transfer/simulate-success', simulateBankTransferSuccess);

export default router;

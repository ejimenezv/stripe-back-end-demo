/**
 * Product Routes
 * Defines API endpoints for product information.
 */

import express from 'express';
import { getProduct } from '../controllers/productController.js';

const router = express.Router();

// GET /api/product - Get product information
router.get('/product', getProduct);

export default router;

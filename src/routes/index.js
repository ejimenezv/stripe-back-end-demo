/**
 * Route Aggregator
 * Imports all route files and registers them on the Express app.
 */

import customersRoutes from './customers.js';
import paymentMethodsRoutes from './paymentMethods.js';
import paymentsRoutes from './payments.js';
import productRoutes from './product.js';

/**
 * Register all routes on the Express app.
 * @param {Express.Application} app - The Express application instance
 */
const registerRoutes = (app) => {
  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'stripe-backend-demo'
    });
  });

  // Customer routes: /api/customers
  app.use('/api/customers', customersRoutes);

  // Payment methods routes: /api/payment-methods
  app.use('/api/payment-methods', paymentMethodsRoutes);

  // Payments routes: /api/payments
  app.use('/api/payments', paymentsRoutes);

  // Product routes: /api/product
  app.use('/api', productRoutes);
};

export default registerRoutes;

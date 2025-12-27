/**
 * Stripe Backend Demo - Express App Configuration
 * Separated from index.js for testing purposes
 */

import express from 'express';
import cors from 'cors';
import registerRoutes from './routes/index.js';
import errorHandler from './middleware/errorHandler.js';

// Create Express app
const app = express();

// Configure middleware
app.use(express.json());
app.use(cors());

// Request logging middleware (disabled in test environment)
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// Register all routes
registerRoutes(app);

// Error handler (must be last)
app.use(errorHandler);

export default app;

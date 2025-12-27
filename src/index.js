/**
 * Stripe Backend Demo - Application Entry Point
 */

// Load environment variables
import 'dotenv/config';

import app from './app.js';

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`[${new Date().toISOString()}] Server running on port ${PORT}`);
  console.log(`[${new Date().toISOString()}] Health check: http://localhost:${PORT}/health`);

  if (!process.env.STRIPE_SECRET_KEY) {
    console.log('\n⚠️  Warning: STRIPE_SECRET_KEY is not set.');
    console.log('   Set it in your .env file to enable Stripe API calls.\n');
  }
});

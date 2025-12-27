/**
 * Stripe client configuration.
 * Initializes and exports the Stripe SDK instance.
 */

import 'dotenv/config';
import Stripe from 'stripe';

// Validate that the Stripe secret key is configured
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error(
    'STRIPE_SECRET_KEY is not set. Please add it to your .env file.\n' +
    'You can get your test API key from: https://dashboard.stripe.com/test/apikeys'
  );
}

// Initialize the Stripe client with the secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export default stripe;

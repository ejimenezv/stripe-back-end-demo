# Prompt 2: Core Configuration and Constants

## Objective
Set up the core configuration files for the Stripe backend demo.

## Prompt

```
Set up the core configuration files for the Stripe backend demo.

Read the SPECIFICATIONS.md file for context.

Create the following files:

1. src/utils/constants.js
   - Export PRODUCT constant with therapy session details
   - Include prices for MXN (43500 centavos) and USD (2300 cents)
   - Export supported currencies array

2. src/config/stripe.js
   - Load dotenv
   - Initialize and export Stripe client with the secret key
   - Add validation that throws error if STRIPE_SECRET_KEY is not set

3. src/middleware/errorHandler.js
   - Create an Express error handling middleware
   - Handle Stripe-specific errors (StripeCardError, StripeInvalidRequestError, etc.)
   - Format errors according to the spec (success: false, error object with type, code, message)
   - Log errors to console

Keep the code simple and well-commented.
```

## Expected Output
- src/utils/constants.js
- src/config/stripe.js
- src/middleware/errorHandler.js

## Verification
```bash
cat src/utils/constants.js
cat src/config/stripe.js
cat src/middleware/errorHandler.js
```

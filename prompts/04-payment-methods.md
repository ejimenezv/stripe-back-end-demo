# Prompt 4: Payment Methods Routes and Controller

## Objective
Implement the payment methods endpoints for the Stripe backend demo.

## Prompt

```
Implement the payment methods endpoints for the Stripe backend demo.

Read the SPECIFICATIONS.md file for the API specification.

Create:

1. src/controllers/paymentMethodController.js
   - createPaymentMethod: Create and attach a payment method to a customer
     - Accept card details (number, exp_month, exp_year, cvc)
     - Create the payment method via Stripe
     - Attach it to the customer
   - listPaymentMethods: List all card payment methods for a customer
   - createSetupIntent: Create a SetupIntent for client-side payment method collection

2. src/routes/paymentMethods.js
   - POST /customers/:customerId/payment-methods - create and attach
   - GET /customers/:customerId/payment-methods - list methods
   - POST /payment-methods/create-setup-intent - create SetupIntent

Important notes:
- Add a comment warning that handling raw card numbers is for TESTING ONLY
- In production, payment methods should be created client-side with Stripe.js
- Return responses matching the SPECIFICATIONS.md format exactly
```

## Expected Output
- src/controllers/paymentMethodController.js
- src/routes/paymentMethods.js

## Verification
```bash
cat src/controllers/paymentMethodController.js
cat src/routes/paymentMethods.js
```

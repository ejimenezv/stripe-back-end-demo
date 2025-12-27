# Prompt 5: Card Payment Routes and Controller

## Objective
Implement the card payment endpoints for the Stripe backend demo.

## Prompt

```
Implement the card payment endpoints for the Stripe backend demo.

Read the SPECIFICATIONS.md file for the API specification.

Create:

1. src/controllers/paymentController.js (partial - card payments only)
   - processCardPayment:
     - Accept customerId, paymentMethodId, currency, description
     - Get price from constants based on currency
     - Create a PaymentIntent with confirm: true
     - Handle three scenarios:
       a) Payment succeeds immediately (status: succeeded)
       b) Payment requires 3D Secure (status: requires_action)
       c) Payment fails (return error details with decline codes)

   - confirmCardPayment:
     - Accept paymentIntentId
     - Retrieve and return the current status of the PaymentIntent
     - This is called after frontend completes 3D Secure

2. src/routes/payments.js (partial - card payments only)
   - POST /payments/card - process card payment
   - POST /payments/card/confirm - confirm after 3D Secure

Key implementation details:
- Use payment_method_types: ['card']
- Set confirm: true when creating PaymentIntent
- For 3D Secure, return the client_secret so frontend can use stripe.handleCardAction()
- Handle StripeCardError to extract decline codes
```

## Expected Output
- src/controllers/paymentController.js (card payments only)
- src/routes/payments.js (card payments only)

## Verification
```bash
cat src/controllers/paymentController.js
cat src/routes/payments.js
```

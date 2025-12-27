# Prompt 12: API Reference Documentation

## Objective
Create the API reference documentation for the Stripe backend demo.

## Prompt

```
Create the API reference documentation for the Stripe backend demo.

Create docs/API_REFERENCE.md with:

1. Base URL and Headers
   - Local: http://localhost:3000
   - Content-Type: application/json

2. Complete endpoint documentation:
   For each endpoint include:
   - Method and path
   - Description
   - Request body (with example)
   - Response body (with example)
   - Error responses
   - curl example

   Cover all endpoints:
   - GET /health
   - GET /api/product
   - POST /api/customers
   - GET /api/customers/:customerId
   - POST /api/customers/:customerId/payment-methods
   - GET /api/customers/:customerId/payment-methods
   - POST /api/payment-methods/create-setup-intent
   - POST /api/payments/card
   - POST /api/payments/card/confirm
   - POST /api/payments/bank-transfer
   - POST /api/payments/bank-transfer/simulate-success

3. Error Codes Reference
   - List all possible error types and codes
   - Include Stripe decline codes

Format as clean markdown with code blocks for all examples.
```

## Expected Output
- docs/API_REFERENCE.md

## Verification
```bash
cat docs/API_REFERENCE.md
```

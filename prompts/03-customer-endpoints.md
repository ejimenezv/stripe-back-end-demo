# Prompt 3: Customer Routes and Controller

## Objective
Implement the customer management endpoints for the Stripe backend demo.

## Prompt

```
Implement the customer management endpoints for the Stripe backend demo.

Read the SPECIFICATIONS.md file for the API specification.

Create:

1. src/controllers/customerController.js
   - createCustomer: Create a Stripe customer with email, name, and optional metadata
   - getCustomer: Retrieve customer by ID, include their payment methods

2. src/routes/customers.js
   - POST /customers - calls createCustomer
   - GET /customers/:customerId - calls getCustomer

Make sure to:
- Validate required fields (email is required for create)
- Return responses in the exact format specified in SPECIFICATIONS.md
- Handle errors properly (pass to next() for the error handler)
- Use async/await with try/catch
```

## Expected Output
- src/controllers/customerController.js
- src/routes/customers.js

## Verification
```bash
cat src/controllers/customerController.js
cat src/routes/customers.js
```

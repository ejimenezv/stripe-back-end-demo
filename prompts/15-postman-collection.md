# Prompt 15: Postman Collection

## Objective
Create a Postman collection file that can be imported to test all API endpoints.

## Prompt

```
Create a Postman collection for the Stripe backend demo API.

Read the SPECIFICATIONS.md file for all endpoint details.

Create docs/postman/stripe-backend-demo.postman_collection.json with:

1. Collection Info
   - Name: Stripe Backend Demo API
   - Description: Collection for testing Stripe payment integration
   - Schema: https://schema.getpostman.com/json/collection/v2.1.0/collection.json

2. Variables (collection level)
   - baseUrl: http://localhost:3000
   - customerId: (empty, to be filled after creating customer)
   - paymentMethodId: (empty, to be filled after creating payment method)
   - paymentIntentId: (empty, to be filled after creating payment)

3. Folders organized by feature:

   a) Health & Product
      - GET Health Check
      - GET Product Info

   b) Customers
      - POST Create Customer
      - GET Get Customer

   c) Payment Methods
      - POST Create Payment Method (Success Card)
      - POST Create Payment Method (3D Secure Card)
      - POST Create Payment Method (Declined Card)
      - GET List Payment Methods
      - POST Create Setup Intent

   d) Card Payments
      - POST Process Card Payment
      - POST Confirm Card Payment (after 3D Secure)

   e) Bank Transfer
      - POST Create Bank Transfer Payment
      - POST Simulate Bank Transfer Success

4. For each request include:
   - Name and description
   - Method and URL using {{baseUrl}}
   - Headers (Content-Type: application/json)
   - Request body with example data
   - Tests to extract IDs into variables (for Create Customer, Create Payment Method, etc.)

5. Test scripts for chaining requests:
   - After Create Customer: save customerId to collection variable
   - After Create Payment Method: save paymentMethodId to collection variable
   - After Process Card Payment: save paymentIntentId to collection variable

6. Include multiple payment method requests with different test cards:
   - 4242424242424242 (success)
   - 4000002500003155 (3D Secure required)
   - 4000000000000002 (declined)
   - 4000000000009995 (insufficient funds)
   - 4000000000000069 (expired card)

Also create docs/postman/README.md with:
- Import instructions for Postman
- How to set up environment variables
- Recommended request execution order
- Tips for testing different scenarios
```

## Expected Output
- docs/postman/stripe-backend-demo.postman_collection.json
- docs/postman/README.md

## Verification
```bash
cat docs/postman/stripe-backend-demo.postman_collection.json | head -100
cat docs/postman/README.md
# Then import the collection into Postman and verify it works
```

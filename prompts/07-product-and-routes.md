# Prompt 7: Product Route and Route Aggregation

## Objective
Complete the routes setup for the Stripe backend demo.

## Prompt

```
Complete the routes setup for the Stripe backend demo.

Read the SPECIFICATIONS.md file for the API specification.

Create:

1. src/controllers/productController.js
   - getProduct: Return the hardcoded product from constants
   - Format prices with currency symbols

2. src/routes/product.js
   - GET /product - returns product info

3. src/routes/index.js
   - Import all route files
   - Export a function that registers all routes on the Express app:
     - /api/customers -> customers routes
     - /api/payment-methods -> payment methods routes
     - /api -> payments routes (so endpoints are /api/payments/...)
     - /api -> product routes (so endpoint is /api/product)
   - Add /health endpoint that returns status, timestamp, service name

Make sure all routes use the /api prefix as specified.
```

## Expected Output
- src/controllers/productController.js
- src/routes/product.js
- src/routes/index.js

## Verification
```bash
cat src/controllers/productController.js
cat src/routes/product.js
cat src/routes/index.js
```

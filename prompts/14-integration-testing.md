# Prompt 14: Integration Testing

## Objective
Test the complete Stripe backend demo implementation.

## Prompt

```
Test the complete Stripe backend demo implementation.

Perform the following tests:

1. Start the server (npm run dev)

2. Test health endpoint:
   curl http://localhost:3000/health

3. Test product endpoint:
   curl http://localhost:3000/api/product

4. Test complete card payment flow:
   - Create a customer
   - Add a payment method
   - Process a payment

5. Test error handling:
   - Try creating customer without email
   - Try getting non-existent customer

Report any issues found and fix them.

Note: You'll need a valid STRIPE_SECRET_KEY in .env to run actual Stripe tests.
If no key is available, verify the code structure and syntax is correct.
```

## Expected Output
- All tests passing
- Any bugs fixed
- Confirmation that the API is working correctly

## Verification Commands

```bash
# Health check
curl http://localhost:3000/health

# Get product
curl http://localhost:3000/api/product

# Create customer
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "name": "Test User"}'

# The response will include a customer ID (cus_xxx) to use in subsequent calls
```

## Success Criteria
- Server starts without errors
- All endpoints respond correctly
- Error handling works as expected
- Stripe integration functions properly with test keys

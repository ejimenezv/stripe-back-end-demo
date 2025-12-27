# Stripe Backend Demo - Postman Collection

This directory contains a Postman collection for testing the Stripe Backend Demo API.

## Files

- `stripe-backend-demo.postman_collection.json` - The Postman collection file

## Import Instructions

1. Open Postman
2. Click **Import** button (top left)
3. Drag and drop `stripe-backend-demo.postman_collection.json` or click **Upload Files**
4. The collection "Stripe Backend Demo API" will appear in your Collections sidebar

## Collection Variables

The collection includes the following variables that are automatically managed:

| Variable | Description | Auto-populated |
|----------|-------------|----------------|
| `baseUrl` | API base URL (default: `http://localhost:3000`) | No - set manually if needed |
| `customerId` | Stripe customer ID | Yes - after Create Customer |
| `paymentMethodId` | Payment method ID | Yes - after Create Payment Method |
| `paymentIntentId` | Payment intent ID | Yes - after Process Payment |

### Changing the Base URL

If your API is running on a different port or host:

1. Click on the collection name in Postman
2. Go to **Variables** tab
3. Update the `baseUrl` value
4. Click **Save**

## Recommended Request Execution Order

### Happy Path - Card Payment

1. **Health & Product**
   - `GET Health Check` - Verify API is running
   - `GET Product Info` - Check product pricing

2. **Create Customer**
   - `POST Create Customer` - Creates a Stripe customer (saves `customerId`)

3. **Add Payment Method**
   - `POST Create Payment Method (Success Card)` - Adds the 4242 test card (saves `paymentMethodId`)

4. **Process Payment**
   - `POST Process Card Payment (MXN)` - Processes the payment (saves `paymentIntentId`)

### 3D Secure Flow

1. Create customer (as above)
2. `POST Create Payment Method (3D Secure Card)` - Use 4000002500003155
3. `POST Process Card Payment` - Will return `requires_action` status
4. Handle 3D Secure on frontend
5. `POST Confirm Card Payment` - Complete the payment

### Bank Transfer Flow

1. Create customer (as above)
2. `POST Create Bank Transfer Payment` - Get transfer instructions
3. `POST Simulate Bank Transfer Success` - Simulate receiving the transfer

### Testing Declined Cards

1. Create customer
2. `POST Create Payment Method (Declined Card)` - Add declined test card
3. Attempt payment - Will receive decline error

## Test Cards Reference

### Successful Payments
| Card Number | Description |
|-------------|-------------|
| `4242424242424242` | Succeeds immediately |
| `5555555555554444` | Mastercard - Succeeds immediately |

### 3D Secure Required
| Card Number | Description |
|-------------|-------------|
| `4000002500003155` | Requires authentication on all transactions |
| `4000002760003184` | Requires authentication, will succeed after |

### Declined Cards
| Card Number | Error Code | Description |
|-------------|------------|-------------|
| `4000000000000002` | `card_declined` | Generic decline |
| `4000000000009995` | `insufficient_funds` | Insufficient funds |
| `4000000000000069` | `expired_card` | Expired card |
| `4000000000000127` | `incorrect_cvc` | Incorrect CVC |

### Test Card Details
For all test cards, use:
- **Expiry**: Any future date (e.g., 12/2026)
- **CVC**: Any 3 digits (e.g., 123)

## Testing Tips

### Running the Full Test Suite

Use Postman's **Collection Runner** to run all requests in sequence:

1. Click the **Run** button on the collection
2. Select the requests to run
3. Click **Run Stripe Backend Demo API**

### Testing Different Scenarios

1. **Successful Payment**: Use the default execution order with the 4242 card
2. **Declined Payment**: Create a new customer, add declined card, attempt payment
3. **3D Secure**: Create a new customer, add 3DS card, follow the 3D Secure flow
4. **Different Currencies**: Modify the currency in payment requests (mxn or usd)

### Automated Tests

Each request includes test scripts that:
- Verify response status codes
- Validate response structure
- Auto-save IDs to collection variables for chaining requests

View test results in the **Test Results** tab after running requests.

### Console Logging

The collection logs saved variable values to the Postman console. View the console:
1. Click **View** > **Show Postman Console**
2. Run requests to see logged values

## Troubleshooting

### "customerId is not defined" Error
Run `POST Create Customer` first to populate the `customerId` variable.

### "paymentMethodId is not defined" Error
Run `POST Create Payment Method` after creating a customer.

### Connection Refused
Ensure the API is running at the configured `baseUrl`:
```bash
docker-compose up
# or
npm start
```

### 404 Not Found
Check that:
1. The API is running
2. The `baseUrl` is correct
3. The endpoint path matches the API routes

## Environment Setup

For team collaboration, you can create a Postman Environment:

1. Click **Environments** in the sidebar
2. Click **+** to create new environment
3. Add variable `baseUrl` with your API URL
4. Select the environment before running requests

This allows different team members to use different API URLs (local, staging, etc.) without modifying the collection.

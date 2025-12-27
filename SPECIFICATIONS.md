# Stripe Backend Demo - Technical Specifications

## 1. Project Overview

### 1.1 Purpose
Create a lightweight, containerized backend API that integrates with Stripe's payment processing system. This API serves as a development mock for frontend teams to test payment flows while the production backend is under development.

### 1.2 Scope
- Credit/Debit card payments (server-side integration)
- Bank transfer payments (ACH/SPEI via Stripe)
- Customer management
- Payment method management
- 3D Secure authentication flow support

### 1.3 Out of Scope
- Database persistence (all data is transient)
- Production deployment
- User authentication/authorization
- Multiple products/pricing

---

## 2. Technical Stack

| Component | Technology | Version |
|-----------|------------|---------|
| Runtime | Node.js | 20.x LTS |
| Framework | Express.js | 4.x |
| Payment Provider | Stripe API | Latest |
| Containerization | Docker | 24.x |
| Orchestration | Docker Compose | 2.x |
| Language | JavaScript (ES6+) | - |

---

## 3. Product Configuration

### 3.1 Hardcoded Product
```
Name: Therapy Session
Price MXN: $435.00 MXN (43500 centavos)
Price USD: $23.00 USD (2300 cents)
Currency Support: MXN, USD
```

---

## 4. API Endpoints Specification

### 4.1 Health Check

#### `GET /health`
**Description:** Verify API is running

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "stripe-backend-demo"
}
```

---

### 4.2 Customer Management

#### `POST /api/customers`
**Description:** Create a new Stripe customer

**Request Body:**
```json
{
  "email": "customer@example.com",
  "name": "John Doe",
  "metadata": {
    "source": "frontend-test"
  }
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "customer": {
    "id": "cus_xxxxxxxxxxxxx",
    "email": "customer@example.com",
    "name": "John Doe",
    "created": 1705312200
  }
}
```

**Errors:**
- `400` - Missing required fields (email)
- `500` - Stripe API error

---

#### `GET /api/customers/:customerId`
**Description:** Retrieve customer details

**Response (200 OK):**
```json
{
  "success": true,
  "customer": {
    "id": "cus_xxxxxxxxxxxxx",
    "email": "customer@example.com",
    "name": "John Doe",
    "payment_methods": []
  }
}
```

**Errors:**
- `404` - Customer not found
- `500` - Stripe API error

---

### 4.3 Payment Methods

#### `POST /api/customers/:customerId/payment-methods`
**Description:** Attach a payment method to a customer

**Request Body:**
```json
{
  "type": "card",
  "card": {
    "number": "4242424242424242",
    "exp_month": 12,
    "exp_year": 2025,
    "cvc": "123"
  }
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "paymentMethod": {
    "id": "pm_xxxxxxxxxxxxx",
    "type": "card",
    "card": {
      "brand": "visa",
      "last4": "4242",
      "exp_month": 12,
      "exp_year": 2025
    }
  }
}
```

**Note:** In production, card details should NEVER be sent to your server. Use Stripe.js/Elements to create payment methods client-side. This endpoint is for testing purposes only.

---

#### `POST /api/payment-methods/create-setup-intent`
**Description:** Create a SetupIntent for secure client-side payment method collection (RECOMMENDED APPROACH)

**Request Body:**
```json
{
  "customerId": "cus_xxxxxxxxxxxxx"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "setupIntent": {
    "id": "seti_xxxxxxxxxxxxx",
    "client_secret": "seti_xxxxxxxxxxxxx_secret_xxxxxxxxxxxxx",
    "status": "requires_payment_method"
  }
}
```

---

#### `GET /api/customers/:customerId/payment-methods`
**Description:** List all payment methods for a customer

**Response (200 OK):**
```json
{
  "success": true,
  "paymentMethods": [
    {
      "id": "pm_xxxxxxxxxxxxx",
      "type": "card",
      "card": {
        "brand": "visa",
        "last4": "4242"
      }
    }
  ]
}
```

---

### 4.4 Card Payments

#### `POST /api/payments/card`
**Description:** Process a card payment

**Request Body:**
```json
{
  "customerId": "cus_xxxxxxxxxxxxx",
  "paymentMethodId": "pm_xxxxxxxxxxxxx",
  "currency": "mxn",
  "description": "Therapy Session Payment"
}
```

**Response - Success (200 OK):**
```json
{
  "success": true,
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "succeeded",
    "amount": 43500,
    "currency": "mxn",
    "paymentMethod": "pm_xxxxxxxxxxxxx"
  }
}
```

**Response - Requires 3D Secure (200 OK):**
```json
{
  "success": true,
  "requiresAction": true,
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "requires_action",
    "clientSecret": "pi_xxxxxxxxxxxxx_secret_xxxxxxxxxxxxx",
    "nextAction": {
      "type": "use_stripe_sdk",
      "redirectUrl": "https://hooks.stripe.com/..."
    }
  }
}
```

**Response - Payment Failed (200 OK with error details):**
```json
{
  "success": false,
  "error": {
    "type": "card_error",
    "code": "card_declined",
    "declineCode": "insufficient_funds",
    "message": "Your card has insufficient funds."
  },
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "requires_payment_method"
  }
}
```

---

#### `POST /api/payments/card/confirm`
**Description:** Confirm a payment after 3D Secure authentication

**Request Body:**
```json
{
  "paymentIntentId": "pi_xxxxxxxxxxxxx"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "succeeded",
    "amount": 43500,
    "currency": "mxn"
  }
}
```

---

### 4.5 Bank Transfer Payments

#### `POST /api/payments/bank-transfer`
**Description:** Create a bank transfer payment (generates transfer instructions)

**Request Body:**
```json
{
  "customerId": "cus_xxxxxxxxxxxxx",
  "currency": "mxn",
  "description": "Therapy Session Payment"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "requires_action",
    "amount": 43500,
    "currency": "mxn",
    "nextAction": {
      "type": "display_bank_transfer_instructions",
      "bankTransferInstructions": {
        "type": "spei",
        "reference": "STRIPE-PI-XXXXX",
        "clabe": "646180111812345678",
        "bank": "STP"
      }
    }
  },
  "expiresAt": "2024-01-22T10:30:00.000Z"
}
```

---

#### `POST /api/payments/bank-transfer/simulate-success`
**Description:** Simulate a successful bank transfer (TEST MODE ONLY)

**Request Body:**
```json
{
  "paymentIntentId": "pi_xxxxxxxxxxxxx"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "succeeded",
    "amount": 43500,
    "currency": "mxn"
  }
}
```

---

### 4.6 Product Information

#### `GET /api/product`
**Description:** Get the hardcoded product information

**Response (200 OK):**
```json
{
  "success": true,
  "product": {
    "id": "therapy_session",
    "name": "Therapy Session",
    "prices": {
      "mxn": {
        "amount": 43500,
        "formatted": "$435.00 MXN"
      },
      "usd": {
        "amount": 2300,
        "formatted": "$23.00 USD"
      }
    }
  }
}
```

---

## 5. Stripe Test Cards Reference

### 5.1 Successful Payments
| Card Number | Brand | Description |
|-------------|-------|-------------|
| `4242424242424242` | Visa | Succeeds immediately |
| `5555555555554444` | Mastercard | Succeeds immediately |
| `378282246310005` | American Express | Succeeds immediately |

### 5.2 3D Secure Required
| Card Number | Description |
|-------------|-------------|
| `4000002500003155` | Requires authentication on all transactions |
| `4000002760003184` | Requires authentication, will succeed after |
| `4000008260003178` | Requires authentication, will fail after |

### 5.3 Declined Cards
| Card Number | Error Code | Description |
|-------------|------------|-------------|
| `4000000000000002` | `card_declined` | Generic decline |
| `4000000000009995` | `insufficient_funds` | Insufficient funds |
| `4000000000009987` | `lost_card` | Lost card |
| `4000000000009979` | `stolen_card` | Stolen card |
| `4000000000000069` | `expired_card` | Expired card |
| `4000000000000127` | `incorrect_cvc` | Incorrect CVC |
| `4000000000000119` | `processing_error` | Processing error |
| `4100000000000019` | `fraudulent` | Fraudulent (blocked) |

### 5.4 Bank Transfer Testing
- Use Stripe CLI or Dashboard to simulate incoming bank transfers
- Test mode allows simulating fund arrival via API

---

## 6. Error Handling

### 6.1 Error Response Format
```json
{
  "success": false,
  "error": {
    "type": "string",
    "code": "string",
    "message": "string",
    "param": "string (optional)",
    "declineCode": "string (optional, for card errors)"
  }
}
```

### 6.2 Error Types
| Type | Description |
|------|-------------|
| `api_error` | Internal API error |
| `card_error` | Card was declined |
| `invalid_request_error` | Invalid parameters |
| `validation_error` | Request validation failed |

### 6.3 HTTP Status Codes
| Code | Usage |
|------|-------|
| `200` | Success (including handled payment failures) |
| `201` | Resource created |
| `400` | Validation error |
| `404` | Resource not found |
| `500` | Server/Stripe API error |

---

## 7. Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `STRIPE_SECRET_KEY` | Stripe secret API key (test mode) | Yes |
| `PORT` | Server port (default: 3000) | No |
| `NODE_ENV` | Environment (development/production) | No |

---

## 8. Project Structure

```
stripe-backend-demo/
├── src/
│   ├── index.js              # Application entry point
│   ├── config/
│   │   └── stripe.js         # Stripe configuration
│   ├── routes/
│   │   ├── index.js          # Route aggregator
│   │   ├── customers.js      # Customer endpoints
│   │   ├── paymentMethods.js # Payment method endpoints
│   │   ├── payments.js       # Payment endpoints
│   │   └── product.js        # Product endpoint
│   ├── controllers/
│   │   ├── customerController.js
│   │   ├── paymentMethodController.js
│   │   ├── paymentController.js
│   │   └── productController.js
│   ├── middleware/
│   │   └── errorHandler.js   # Global error handling
│   └── utils/
│       └── constants.js      # Product and price constants
├── docs/
│   ├── SETUP_GUIDE.md        # How to get Stripe API keys
│   ├── API_REFERENCE.md      # API documentation
│   └── TESTING_GUIDE.md      # Testing instructions
├── Dockerfile
├── docker-compose.yml
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## 9. Docker Configuration

### 9.1 Dockerfile
- Base image: `node:20-alpine`
- Working directory: `/app`
- Exposed port: `3000`
- Production dependencies only

### 9.2 Docker Compose
- Service name: `stripe-api`
- Port mapping: `3000:3000`
- Environment file: `.env`
- Health check endpoint: `/health`

---

## 10. Testing Scenarios

### 10.1 Happy Path - Card Payment
1. Create customer
2. Attach payment method (4242424242424242)
3. Process payment
4. Verify success response

### 10.2 3D Secure Flow
1. Create customer
2. Attach payment method (4000002500003155)
3. Process payment
4. Receive `requires_action` response
5. Frontend handles 3D Secure
6. Call confirm endpoint
7. Verify success response

### 10.3 Declined Card
1. Create customer
2. Attach payment method (4000000000000002)
3. Process payment
4. Verify decline response with error details

### 10.4 Bank Transfer
1. Create customer
2. Create bank transfer payment
3. Receive transfer instructions
4. Simulate successful transfer
5. Verify success response

---

## 11. Security Considerations

### 11.1 Development Only
- This API is for development/testing purposes only
- Never use in production
- Never use production API keys

### 11.2 Best Practices (for reference)
- In production, never handle raw card numbers on your server
- Use Stripe.js/Elements for PCI compliance
- Implement proper authentication
- Use HTTPS only
- Validate webhook signatures

---

## 12. Rate Limiting

Stripe test mode has the following limits:
- 25 requests per second per API key
- No additional rate limiting implemented in this demo

---

## 13. Logging

Basic console logging for:
- Incoming requests
- Stripe API calls
- Errors

Format: `[TIMESTAMP] [LEVEL] Message`

---

## 14. Version

| Item | Version |
|------|---------|
| Specification Version | 1.0.0 |
| API Version | v1 |
| Last Updated | 2024-01-15 |

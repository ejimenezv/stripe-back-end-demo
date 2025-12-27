# API Reference

Complete API documentation for the Stripe Backend Demo.

## Base URL

| Environment | URL |
|-------------|-----|
| Local | `http://localhost:3000` |

## Headers

All requests must include:

```
Content-Type: application/json
```

---

## Endpoints

### Health Check

#### GET /health

Check if the service is running.

**Response**

```json
{
  "status": "ok",
  "timestamp": "2025-12-27T10:30:00.000Z",
  "service": "stripe-backend-demo"
}
```

**curl Example**

```bash
curl http://localhost:3000/health
```

---

### Product

#### GET /api/product

Get the therapy session product with pricing in supported currencies.

**Response**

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

**curl Example**

```bash
curl http://localhost:3000/api/product
```

---

### Customers

#### POST /api/customers

Create a new Stripe customer.

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| email | string | Yes | Customer email address |
| name | string | No | Customer full name |
| metadata | object | No | Additional metadata |

**Request Example**

```json
{
  "email": "customer@example.com",
  "name": "John Doe",
  "metadata": {
    "source": "mobile_app"
  }
}
```

**Response (201)**

```json
{
  "success": true,
  "customer": {
    "id": "cus_RaBC123xyz",
    "email": "customer@example.com",
    "name": "John Doe",
    "created": 1735296600
  }
}
```

**Error Response (400)**

```json
{
  "success": false,
  "error": {
    "type": "validation_error",
    "code": "missing_required_field",
    "message": "Email is required",
    "param": "email"
  }
}
```

**curl Example**

```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"email": "customer@example.com", "name": "John Doe"}'
```

---

#### GET /api/customers/:customerId

Retrieve a customer with their attached payment methods.

**Path Parameters**

| Parameter | Description |
|-----------|-------------|
| customerId | Stripe customer ID (e.g., `cus_RaBC123xyz`) |

**Response (200)**

```json
{
  "success": true,
  "customer": {
    "id": "cus_RaBC123xyz",
    "email": "customer@example.com",
    "name": "John Doe",
    "payment_methods": [
      {
        "id": "pm_1ABC123xyz",
        "type": "card",
        "card": {
          "brand": "visa",
          "last4": "4242"
        }
      }
    ]
  }
}
```

**Error Response (404)**

```json
{
  "success": false,
  "error": {
    "type": "invalid_request_error",
    "code": "resource_missing",
    "message": "Customer not found"
  }
}
```

**curl Example**

```bash
curl http://localhost:3000/api/customers/cus_RaBC123xyz
```

---

### Payment Methods

#### POST /api/customers/:customerId/payment-methods

Create and attach a payment method to a customer.

> **Warning**: This endpoint accepts raw card details for **testing only**. In production, use Stripe.js with a Setup Intent for PCI compliance.

**Path Parameters**

| Parameter | Description |
|-----------|-------------|
| customerId | Stripe customer ID |

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| type | string | Yes | Must be `"card"` |
| card | object | Yes | Card details |
| card.number | string | Yes | Card number |
| card.exp_month | number | Yes | Expiration month (1-12) |
| card.exp_year | number | Yes | Expiration year (e.g., 2026) |
| card.cvc | string | Yes | Card security code |

**Request Example**

```json
{
  "type": "card",
  "card": {
    "number": "4242424242424242",
    "exp_month": 12,
    "exp_year": 2026,
    "cvc": "123"
  }
}
```

**Response (201)**

```json
{
  "success": true,
  "paymentMethod": {
    "id": "pm_1ABC123xyz",
    "type": "card",
    "card": {
      "brand": "visa",
      "last4": "4242",
      "exp_month": 12,
      "exp_year": 2026
    }
  }
}
```

**Error Response (400)**

```json
{
  "success": false,
  "error": {
    "type": "validation_error",
    "code": "missing_required_field",
    "message": "Card details (number, exp_month, exp_year, cvc) are required",
    "param": "card"
  }
}
```

**curl Example**

```bash
curl -X POST http://localhost:3000/api/customers/cus_RaBC123xyz/payment-methods \
  -H "Content-Type: application/json" \
  -d '{
    "type": "card",
    "card": {
      "number": "4242424242424242",
      "exp_month": 12,
      "exp_year": 2026,
      "cvc": "123"
    }
  }'
```

---

#### GET /api/customers/:customerId/payment-methods

List all payment methods attached to a customer.

**Path Parameters**

| Parameter | Description |
|-----------|-------------|
| customerId | Stripe customer ID |

**Response (200)**

```json
{
  "success": true,
  "paymentMethods": [
    {
      "id": "pm_1ABC123xyz",
      "type": "card",
      "card": {
        "brand": "visa",
        "last4": "4242"
      }
    },
    {
      "id": "pm_2DEF456abc",
      "type": "card",
      "card": {
        "brand": "mastercard",
        "last4": "5555"
      }
    }
  ]
}
```

**Error Response (404)**

```json
{
  "success": false,
  "error": {
    "type": "invalid_request_error",
    "code": "resource_missing",
    "message": "Customer not found"
  }
}
```

**curl Example**

```bash
curl http://localhost:3000/api/customers/cus_RaBC123xyz/payment-methods
```

---

#### POST /api/payment-methods/create-setup-intent

Create a Setup Intent for securely collecting payment details client-side.

> **Recommended**: Use this endpoint in production with Stripe.js for PCI-compliant card collection.

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| customerId | string | Yes | Stripe customer ID |

**Request Example**

```json
{
  "customerId": "cus_RaBC123xyz"
}
```

**Response (200)**

```json
{
  "success": true,
  "setupIntent": {
    "id": "seti_1ABC123xyz",
    "client_secret": "seti_1ABC123xyz_secret_abc123",
    "status": "requires_payment_method"
  }
}
```

**Error Response (400)**

```json
{
  "success": false,
  "error": {
    "type": "validation_error",
    "code": "missing_required_field",
    "message": "customerId is required",
    "param": "customerId"
  }
}
```

**curl Example**

```bash
curl -X POST http://localhost:3000/api/payment-methods/create-setup-intent \
  -H "Content-Type: application/json" \
  -d '{"customerId": "cus_RaBC123xyz"}'
```

---

### Payments

#### POST /api/payments/card

Process a card payment for the therapy session product.

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| customerId | string | Yes | Stripe customer ID |
| paymentMethodId | string | Yes | Stripe payment method ID |
| currency | string | Yes | `USD` or `MXN` |
| description | string | No | Payment description |

**Request Example**

```json
{
  "customerId": "cus_RaBC123xyz",
  "paymentMethodId": "pm_1ABC123xyz",
  "currency": "USD",
  "description": "Therapy Session"
}
```

**Response - Payment Succeeded (200)**

```json
{
  "success": true,
  "payment": {
    "id": "pi_1ABC123xyz",
    "status": "succeeded",
    "amount": 2300,
    "currency": "usd",
    "paymentMethod": "pm_1ABC123xyz"
  }
}
```

**Response - Requires 3D Secure (200)**

```json
{
  "success": true,
  "requiresAction": true,
  "payment": {
    "id": "pi_1ABC123xyz",
    "status": "requires_action",
    "clientSecret": "pi_1ABC123xyz_secret_abc123",
    "nextAction": {
      "type": "use_stripe_sdk",
      "redirectUrl": "https://hooks.stripe.com/..."
    }
  }
}
```

**Response - Card Declined (200)**

```json
{
  "success": false,
  "error": {
    "type": "card_error",
    "code": "card_declined",
    "declineCode": "generic_decline",
    "message": "Your card was declined"
  },
  "payment": {
    "id": "pi_1ABC123xyz",
    "status": "requires_payment_method"
  }
}
```

**Error Response (400)**

```json
{
  "success": false,
  "error": {
    "type": "validation_error",
    "code": "invalid_currency",
    "message": "Unsupported currency: EUR",
    "param": "currency"
  }
}
```

**curl Example**

```bash
curl -X POST http://localhost:3000/api/payments/card \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cus_RaBC123xyz",
    "paymentMethodId": "pm_1ABC123xyz",
    "currency": "USD",
    "description": "Therapy Session"
  }'
```

---

#### POST /api/payments/card/confirm

Confirm a payment intent after 3D Secure authentication.

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| paymentIntentId | string | Yes | Stripe payment intent ID |

**Request Example**

```json
{
  "paymentIntentId": "pi_1ABC123xyz"
}
```

**Response (200)**

```json
{
  "success": true,
  "payment": {
    "id": "pi_1ABC123xyz",
    "status": "succeeded",
    "amount": 2300,
    "currency": "usd"
  }
}
```

**Error Response (404)**

```json
{
  "success": false,
  "error": {
    "type": "invalid_request_error",
    "code": "resource_missing",
    "message": "Payment intent not found"
  }
}
```

**curl Example**

```bash
curl -X POST http://localhost:3000/api/payments/card/confirm \
  -H "Content-Type: application/json" \
  -d '{"paymentIntentId": "pi_1ABC123xyz"}'
```

---

#### POST /api/payments/bank-transfer

Create a bank transfer payment for the therapy session product.

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| customerId | string | Yes | Stripe customer ID |
| currency | string | Yes | `USD` or `MXN` |
| description | string | No | Payment description |

**Request Example**

```json
{
  "customerId": "cus_RaBC123xyz",
  "currency": "MXN",
  "description": "Therapy Session"
}
```

**Response - MXN/SPEI Transfer (200)**

```json
{
  "success": true,
  "payment": {
    "id": "pi_1ABC123xyz",
    "status": "requires_action",
    "amount": 43500,
    "currency": "mxn",
    "nextAction": {
      "type": "display_bank_transfer_instructions",
      "bankTransferInstructions": {
        "type": "mx_bank_transfer",
        "reference": "CUENTAME-ABC123",
        "amountRemaining": 43500,
        "clabe": "002910000000ABC123",
        "bank": "BANCO AZTECA"
      },
      "hostedInstructionsUrl": "https://payments.stripe.com/..."
    }
  },
  "expiresAt": "2025-12-28T10:30:00.000Z"
}
```

**Response - USD/ACH Transfer (200)**

```json
{
  "success": true,
  "payment": {
    "id": "pi_1ABC123xyz",
    "status": "requires_action",
    "amount": 2300,
    "currency": "usd",
    "nextAction": {
      "type": "display_bank_transfer_instructions",
      "bankTransferInstructions": {
        "type": "us_bank_transfer",
        "routingNumber": "110000000",
        "accountNumber": "000123456789",
        "bank": "STRIPE TEST BANK"
      },
      "hostedInstructionsUrl": "https://payments.stripe.com/..."
    }
  },
  "expiresAt": "2025-12-28T10:30:00.000Z"
}
```

**Error Response (400)**

```json
{
  "success": false,
  "error": {
    "type": "validation_error",
    "code": "missing_required_field",
    "message": "Customer ID is required",
    "param": "customerId"
  }
}
```

**curl Example**

```bash
curl -X POST http://localhost:3000/api/payments/bank-transfer \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cus_RaBC123xyz",
    "currency": "MXN",
    "description": "Therapy Session"
  }'
```

---

#### POST /api/payments/bank-transfer/simulate-success

Simulate a successful bank transfer for testing purposes.

> **Note**: This endpoint only works in Stripe test mode. It uses Stripe's test helpers to fund the customer balance and complete the payment.

**Request Body**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| paymentIntentId | string | Yes | Stripe payment intent ID |

**Request Example**

```json
{
  "paymentIntentId": "pi_1ABC123xyz"
}
```

**Response (200)**

```json
{
  "success": true,
  "payment": {
    "id": "pi_1ABC123xyz",
    "status": "succeeded",
    "amount": 43500,
    "currency": "mxn"
  }
}
```

**Error Response (400)**

```json
{
  "success": false,
  "error": {
    "type": "invalid_request_error",
    "code": "missing_customer",
    "message": "Payment intent does not have an associated customer"
  }
}
```

**Error Response (404)**

```json
{
  "success": false,
  "error": {
    "type": "invalid_request_error",
    "code": "resource_missing",
    "message": "Payment intent not found"
  }
}
```

**curl Example**

```bash
curl -X POST http://localhost:3000/api/payments/bank-transfer/simulate-success \
  -H "Content-Type: application/json" \
  -d '{"paymentIntentId": "pi_1ABC123xyz"}'
```

---

## Error Codes Reference

### Error Response Format

All errors follow this structure:

```json
{
  "success": false,
  "error": {
    "type": "error_type",
    "code": "error_code",
    "message": "Human-readable message",
    "param": "field_name",
    "declineCode": "decline_code"
  }
}
```

### Error Types

| Type | HTTP Status | Description |
|------|-------------|-------------|
| `validation_error` | 400 | Invalid request parameters |
| `invalid_request_error` | 400/404 | Invalid Stripe request |
| `card_error` | 200 | Card payment failure |
| `api_error` | 500 | Stripe API error |
| `authentication_error` | 500 | Stripe authentication error |
| `rate_limit_error` | 429 | Too many requests |

### Validation Error Codes

| Code | Description |
|------|-------------|
| `missing_required_field` | A required field is missing |
| `invalid_currency` | Currency not supported (use USD or MXN) |
| `invalid_type` | Invalid payment method type |

### Stripe Error Codes

| Code | Description |
|------|-------------|
| `resource_missing` | Customer, payment method, or payment intent not found |
| `missing_customer` | Payment intent has no associated customer |

### Card Decline Codes

| Decline Code | Description |
|--------------|-------------|
| `generic_decline` | General decline |
| `insufficient_funds` | Insufficient funds |
| `lost_card` | Card reported lost |
| `stolen_card` | Card reported stolen |
| `expired_card` | Card has expired |
| `incorrect_cvc` | Incorrect CVC |
| `processing_error` | Processing error |
| `incorrect_number` | Incorrect card number |
| `card_velocity_exceeded` | Too many transactions |
| `do_not_honor` | Bank declined |
| `fraudulent` | Suspected fraud |

### Test Card Numbers

Use these cards in test mode:

| Card Number | Behavior |
|-------------|----------|
| `4242424242424242` | Succeeds |
| `4000002500003155` | Requires 3D Secure |
| `4000000000009995` | Declines (insufficient funds) |
| `4000000000000002` | Declines (generic) |

---

## Supported Currencies

| Currency | Transfer Type | Price |
|----------|---------------|-------|
| USD | ACH Bank Transfer | $23.00 |
| MXN | SPEI Bank Transfer | $435.00 |

---

## HTTP Status Codes

| Status | Description |
|--------|-------------|
| 200 | Success |
| 201 | Resource created |
| 400 | Bad request / validation error |
| 404 | Resource not found |
| 429 | Rate limit exceeded |
| 500 | Server error |

# Testing Guide - Stripe Backend Demo

This guide provides comprehensive testing instructions for the Stripe Backend Demo API.

---

## Table of Contents

1. [Overview of Testing Scenarios](#1-overview-of-testing-scenarios)
2. [Test Cards Reference](#2-test-cards-reference)
3. [Complete Testing Walkthrough](#3-complete-testing-walkthrough)
4. [Using with Postman/Insomnia](#4-using-with-postmaninsomnia)

---

## 1. Overview of Testing Scenarios

### 1.1 Happy Path - Card Payment
Test a successful card payment from start to finish:
1. Create customer
2. Attach payment method (successful card)
3. Process payment
4. Verify success response

### 1.2 3D Secure Flow
Test payments requiring additional authentication:
1. Create customer
2. Attach payment method (3D Secure required card)
3. Process payment
4. Receive `requires_action` response
5. Frontend handles 3D Secure authentication
6. Call confirm endpoint
7. Verify success response

### 1.3 Declined Card
Test payment failure scenarios:
1. Create customer
2. Attach payment method (declined card)
3. Process payment
4. Verify decline response with error details

### 1.4 Bank Transfer
Test SPEI bank transfer payments:
1. Create customer
2. Create bank transfer payment
3. Receive transfer instructions
4. Simulate successful transfer
5. Verify success response

---

## 2. Test Cards Reference

### 2.1 Successful Payments

| Card Number | Brand | Description |
|-------------|-------|-------------|
| `4242424242424242` | Visa | Succeeds immediately |
| `5555555555554444` | Mastercard | Succeeds immediately |
| `378282246310005` | American Express | Succeeds immediately |

**Common test values for all cards:**
- **Expiry Date:** Any future date (e.g., `12/2025`)
- **CVC:** Any 3 digits (e.g., `123`) or 4 digits for Amex

### 2.2 3D Secure Required

| Card Number | Description |
|-------------|-------------|
| `4000002500003155` | Requires authentication on all transactions |
| `4000002760003184` | Requires authentication, will succeed after |
| `4000008260003178` | Requires authentication, will fail after |

### 2.3 Declined Cards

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

---

## 3. Complete Testing Walkthrough

**Prerequisites:**
- API running at `http://localhost:3000`
- Valid Stripe test mode API key configured

### Test 1: Successful Card Payment

#### Step 1: Create Customer

```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "Test User",
    "metadata": {
      "source": "testing-guide"
    }
  }'
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "customer": {
    "id": "cus_xxxxxxxxxxxxx",
    "email": "test@example.com",
    "name": "Test User",
    "created": 1705312200
  }
}
```

> **Note:** Save the `customer.id` value for the next steps.

#### Step 2: Add Payment Method

Replace `cus_xxxxxxxxxxxxx` with your customer ID:

```bash
curl -X POST http://localhost:3000/api/customers/cus_xxxxxxxxxxxxx/payment-methods \
  -H "Content-Type: application/json" \
  -d '{
    "type": "card",
    "card": {
      "number": "4242424242424242",
      "exp_month": 12,
      "exp_year": 2025,
      "cvc": "123"
    }
  }'
```

**Expected Response (201 Created):**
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

> **Note:** Save the `paymentMethod.id` value for the next step.

#### Step 3: Process Payment

Replace the IDs with your actual values:

```bash
curl -X POST http://localhost:3000/api/payments/card \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cus_xxxxxxxxxxxxx",
    "paymentMethodId": "pm_xxxxxxxxxxxxx",
    "currency": "mxn",
    "description": "Therapy Session Payment"
  }'
```

**Expected Response (200 OK):**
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

**Payment successful!** The amount `43500` represents $435.00 MXN (in centavos).

---

### Test 2: 3D Secure Required

This test demonstrates the flow when a card requires 3D Secure authentication.

#### Step 1: Create Customer

```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "email": "3dsecure@example.com",
    "name": "3D Secure Test User"
  }'
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "customer": {
    "id": "cus_3dsecurexxxxx",
    "email": "3dsecure@example.com",
    "name": "3D Secure Test User",
    "created": 1705312200
  }
}
```

#### Step 2: Add 3D Secure Payment Method

```bash
curl -X POST http://localhost:3000/api/customers/cus_3dsecurexxxxx/payment-methods \
  -H "Content-Type: application/json" \
  -d '{
    "type": "card",
    "card": {
      "number": "4000002500003155",
      "exp_month": 12,
      "exp_year": 2025,
      "cvc": "123"
    }
  }'
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "paymentMethod": {
    "id": "pm_3dsecurexxxxx",
    "type": "card",
    "card": {
      "brand": "visa",
      "last4": "3155",
      "exp_month": 12,
      "exp_year": 2025
    }
  }
}
```

#### Step 3: Process Payment (Requires Action)

```bash
curl -X POST http://localhost:3000/api/payments/card \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cus_3dsecurexxxxx",
    "paymentMethodId": "pm_3dsecurexxxxx",
    "currency": "mxn",
    "description": "Therapy Session - 3D Secure Test"
  }'
```

**Expected Response (200 OK - Requires Action):**
```json
{
  "success": true,
  "requiresAction": true,
  "payment": {
    "id": "pi_3dsecurexxxxx",
    "status": "requires_action",
    "clientSecret": "pi_3dsecurexxxxx_secret_xxxxxxxxxxxxx",
    "nextAction": {
      "type": "use_stripe_sdk",
      "redirectUrl": "https://hooks.stripe.com/..."
    }
  }
}
```

#### Step 4: Frontend 3D Secure Flow

In a real frontend implementation, you would use Stripe.js to handle the 3D Secure authentication:

```javascript
// Frontend code example (not part of curl testing)
const stripe = Stripe('pk_test_xxxxx');

const { error, paymentIntent } = await stripe.confirmCardPayment(
  'pi_3dsecurexxxxx_secret_xxxxxxxxxxxxx'
);

if (error) {
  console.error('3D Secure failed:', error.message);
} else if (paymentIntent.status === 'succeeded') {
  console.log('Payment successful!');
} else if (paymentIntent.status === 'requires_confirmation') {
  // Call the confirm endpoint
}
```

#### Step 5: Confirm Payment

After successful 3D Secure authentication, confirm the payment:

```bash
curl -X POST http://localhost:3000/api/payments/card/confirm \
  -H "Content-Type: application/json" \
  -d '{
    "paymentIntentId": "pi_3dsecurexxxxx"
  }'
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "payment": {
    "id": "pi_3dsecurexxxxx",
    "status": "succeeded",
    "amount": 43500,
    "currency": "mxn"
  }
}
```

---

### Test 3: Declined Card

Test different decline scenarios to verify error handling.

#### Step 1: Create Customer

```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "email": "declined@example.com",
    "name": "Declined Test User"
  }'
```

#### Step 2a: Generic Decline

```bash
curl -X POST http://localhost:3000/api/customers/cus_declinedxxxxx/payment-methods \
  -H "Content-Type: application/json" \
  -d '{
    "type": "card",
    "card": {
      "number": "4000000000000002",
      "exp_month": 12,
      "exp_year": 2025,
      "cvc": "123"
    }
  }'
```

Process the payment:

```bash
curl -X POST http://localhost:3000/api/payments/card \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cus_declinedxxxxx",
    "paymentMethodId": "pm_declinedxxxxx",
    "currency": "mxn",
    "description": "Therapy Session - Decline Test"
  }'
```

**Expected Response (200 OK with error):**
```json
{
  "success": false,
  "error": {
    "type": "card_error",
    "code": "card_declined",
    "declineCode": "generic_decline",
    "message": "Your card was declined."
  },
  "payment": {
    "id": "pi_declinedxxxxx",
    "status": "requires_payment_method"
  }
}
```

#### Step 2b: Insufficient Funds

```bash
curl -X POST http://localhost:3000/api/customers/cus_declinedxxxxx/payment-methods \
  -H "Content-Type: application/json" \
  -d '{
    "type": "card",
    "card": {
      "number": "4000000000009995",
      "exp_month": 12,
      "exp_year": 2025,
      "cvc": "123"
    }
  }'
```

**Expected Error Response:**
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

#### Step 2c: Expired Card

```bash
curl -X POST http://localhost:3000/api/customers/cus_declinedxxxxx/payment-methods \
  -H "Content-Type: application/json" \
  -d '{
    "type": "card",
    "card": {
      "number": "4000000000000069",
      "exp_month": 12,
      "exp_year": 2025,
      "cvc": "123"
    }
  }'
```

**Expected Error Response:**
```json
{
  "success": false,
  "error": {
    "type": "card_error",
    "code": "expired_card",
    "message": "Your card has expired."
  },
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "requires_payment_method"
  }
}
```

#### Step 2d: Fraudulent Card

```bash
curl -X POST http://localhost:3000/api/customers/cus_declinedxxxxx/payment-methods \
  -H "Content-Type: application/json" \
  -d '{
    "type": "card",
    "card": {
      "number": "4100000000000019",
      "exp_month": 12,
      "exp_year": 2025,
      "cvc": "123"
    }
  }'
```

**Expected Error Response:**
```json
{
  "success": false,
  "error": {
    "type": "card_error",
    "code": "card_declined",
    "declineCode": "fraudulent",
    "message": "Your card was declined."
  },
  "payment": {
    "id": "pi_xxxxxxxxxxxxx",
    "status": "requires_payment_method"
  }
}
```

---

### Test 4: Bank Transfer

Test SPEI bank transfer payment flow.

#### Step 1: Create Customer

```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "email": "banktransfer@example.com",
    "name": "Bank Transfer Test User"
  }'
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "customer": {
    "id": "cus_bankxxxxx",
    "email": "banktransfer@example.com",
    "name": "Bank Transfer Test User",
    "created": 1705312200
  }
}
```

#### Step 2: Create Bank Transfer Payment

```bash
curl -X POST http://localhost:3000/api/payments/bank-transfer \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "cus_bankxxxxx",
    "currency": "mxn",
    "description": "Therapy Session - Bank Transfer"
  }'
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "payment": {
    "id": "pi_bankxxxxx",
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

> **Note:** The customer would see these bank transfer instructions and initiate a SPEI transfer from their bank.

#### Step 3: Simulate Successful Transfer (Test Mode Only)

```bash
curl -X POST http://localhost:3000/api/payments/bank-transfer/simulate-success \
  -H "Content-Type: application/json" \
  -d '{
    "paymentIntentId": "pi_bankxxxxx"
  }'
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "payment": {
    "id": "pi_bankxxxxx",
    "status": "succeeded",
    "amount": 43500,
    "currency": "mxn"
  }
}
```

**Bank transfer successful!**

---

## 4. Using with Postman/Insomnia

### 4.1 Postman Setup

#### Import Collection

1. Open Postman
2. Click **Import** in the top left
3. Select **Raw text** and paste the collection JSON below
4. Click **Import**

#### Postman Collection JSON

```json
{
  "info": {
    "name": "Stripe Backend Demo",
    "description": "Collection for testing the Stripe Backend Demo API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000"
    },
    {
      "key": "customerId",
      "value": ""
    },
    {
      "key": "paymentMethodId",
      "value": ""
    },
    {
      "key": "paymentIntentId",
      "value": ""
    }
  ],
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/health"
      }
    },
    {
      "name": "Get Product",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/product"
      }
    },
    {
      "name": "Create Customer",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/customers",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"email\": \"test@example.com\",\n  \"name\": \"Test User\"\n}"
        }
      }
    },
    {
      "name": "Get Customer",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/customers/{{customerId}}"
      }
    },
    {
      "name": "Add Payment Method",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/customers/{{customerId}}/payment-methods",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"type\": \"card\",\n  \"card\": {\n    \"number\": \"4242424242424242\",\n    \"exp_month\": 12,\n    \"exp_year\": 2025,\n    \"cvc\": \"123\"\n  }\n}"
        }
      }
    },
    {
      "name": "List Payment Methods",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/customers/{{customerId}}/payment-methods"
      }
    },
    {
      "name": "Create Setup Intent",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/payment-methods/create-setup-intent",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"customerId\": \"{{customerId}}\"\n}"
        }
      }
    },
    {
      "name": "Process Card Payment",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/payments/card",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"customerId\": \"{{customerId}}\",\n  \"paymentMethodId\": \"{{paymentMethodId}}\",\n  \"currency\": \"mxn\",\n  \"description\": \"Therapy Session Payment\"\n}"
        }
      }
    },
    {
      "name": "Confirm Card Payment",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/payments/card/confirm",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"paymentIntentId\": \"{{paymentIntentId}}\"\n}"
        }
      }
    },
    {
      "name": "Create Bank Transfer",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/payments/bank-transfer",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"customerId\": \"{{customerId}}\",\n  \"currency\": \"mxn\",\n  \"description\": \"Therapy Session - Bank Transfer\"\n}"
        }
      }
    },
    {
      "name": "Simulate Bank Transfer Success",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/payments/bank-transfer/simulate-success",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"paymentIntentId\": \"{{paymentIntentId}}\"\n}"
        }
      }
    }
  ]
}
```

#### Environment Variables Setup

1. Click the **Environments** tab in Postman
2. Click **Create Environment**
3. Name it "Stripe Backend Demo - Local"
4. Add the following variables:

| Variable | Initial Value | Current Value |
|----------|---------------|---------------|
| `baseUrl` | `http://localhost:3000` | `http://localhost:3000` |
| `customerId` | (leave empty) | (leave empty) |
| `paymentMethodId` | (leave empty) | (leave empty) |
| `paymentIntentId` | (leave empty) | (leave empty) |

5. Click **Save**
6. Select this environment from the dropdown in the top right

#### Using Variables

After running requests, update the variables:

1. **After Create Customer:** Copy the `id` from the response and update `customerId`
2. **After Add Payment Method:** Copy the `id` from the response and update `paymentMethodId`
3. **After Process Card Payment:** Copy the `id` from the response and update `paymentIntentId`

---

### 4.2 Insomnia Setup

#### Import Collection

1. Open Insomnia
2. Click **Application** > **Preferences** > **Data** > **Import Data**
3. Select **From File** and import the JSON below (save as `stripe-backend-demo.json`)

#### Insomnia Collection JSON

```json
{
  "_type": "export",
  "__export_format": 4,
  "resources": [
    {
      "_id": "wrk_stripe_demo",
      "_type": "workspace",
      "name": "Stripe Backend Demo"
    },
    {
      "_id": "env_base",
      "_type": "environment",
      "parentId": "wrk_stripe_demo",
      "name": "Base Environment",
      "data": {
        "baseUrl": "http://localhost:3000",
        "customerId": "",
        "paymentMethodId": "",
        "paymentIntentId": ""
      }
    },
    {
      "_id": "req_health",
      "_type": "request",
      "parentId": "wrk_stripe_demo",
      "name": "Health Check",
      "method": "GET",
      "url": "{{ _.baseUrl }}/health"
    },
    {
      "_id": "req_product",
      "_type": "request",
      "parentId": "wrk_stripe_demo",
      "name": "Get Product",
      "method": "GET",
      "url": "{{ _.baseUrl }}/api/product"
    },
    {
      "_id": "req_create_customer",
      "_type": "request",
      "parentId": "wrk_stripe_demo",
      "name": "Create Customer",
      "method": "POST",
      "url": "{{ _.baseUrl }}/api/customers",
      "headers": [{"name": "Content-Type", "value": "application/json"}],
      "body": {
        "mimeType": "application/json",
        "text": "{\n  \"email\": \"test@example.com\",\n  \"name\": \"Test User\"\n}"
      }
    },
    {
      "_id": "req_add_payment_method",
      "_type": "request",
      "parentId": "wrk_stripe_demo",
      "name": "Add Payment Method",
      "method": "POST",
      "url": "{{ _.baseUrl }}/api/customers/{{ _.customerId }}/payment-methods",
      "headers": [{"name": "Content-Type", "value": "application/json"}],
      "body": {
        "mimeType": "application/json",
        "text": "{\n  \"type\": \"card\",\n  \"card\": {\n    \"number\": \"4242424242424242\",\n    \"exp_month\": 12,\n    \"exp_year\": 2025,\n    \"cvc\": \"123\"\n  }\n}"
      }
    },
    {
      "_id": "req_process_payment",
      "_type": "request",
      "parentId": "wrk_stripe_demo",
      "name": "Process Card Payment",
      "method": "POST",
      "url": "{{ _.baseUrl }}/api/payments/card",
      "headers": [{"name": "Content-Type", "value": "application/json"}],
      "body": {
        "mimeType": "application/json",
        "text": "{\n  \"customerId\": \"{{ _.customerId }}\",\n  \"paymentMethodId\": \"{{ _.paymentMethodId }}\",\n  \"currency\": \"mxn\",\n  \"description\": \"Therapy Session Payment\"\n}"
      }
    },
    {
      "_id": "req_bank_transfer",
      "_type": "request",
      "parentId": "wrk_stripe_demo",
      "name": "Create Bank Transfer",
      "method": "POST",
      "url": "{{ _.baseUrl }}/api/payments/bank-transfer",
      "headers": [{"name": "Content-Type", "value": "application/json"}],
      "body": {
        "mimeType": "application/json",
        "text": "{\n  \"customerId\": \"{{ _.customerId }}\",\n  \"currency\": \"mxn\",\n  \"description\": \"Therapy Session - Bank Transfer\"\n}"
      }
    },
    {
      "_id": "req_simulate_transfer",
      "_type": "request",
      "parentId": "wrk_stripe_demo",
      "name": "Simulate Bank Transfer Success",
      "method": "POST",
      "url": "{{ _.baseUrl }}/api/payments/bank-transfer/simulate-success",
      "headers": [{"name": "Content-Type", "value": "application/json"}],
      "body": {
        "mimeType": "application/json",
        "text": "{\n  \"paymentIntentId\": \"{{ _.paymentIntentId }}\"\n}"
      }
    }
  ]
}
```

#### Environment Variables in Insomnia

1. Click **Manage Environments** (gear icon next to "No Environment")
2. Click **Base Environment**
3. Add/update the following variables:
   - `baseUrl`: `http://localhost:3000`
   - `customerId`: (empty initially)
   - `paymentMethodId`: (empty initially)
   - `paymentIntentId`: (empty initially)

4. After running requests, update these variables with actual IDs from responses

---

## Quick Reference: Complete Payment Flow

```bash
# 1. Health check
curl http://localhost:3000/health

# 2. Create customer
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "name": "Test User"}'

# 3. Add payment method (replace CUSTOMER_ID)
curl -X POST http://localhost:3000/api/customers/CUSTOMER_ID/payment-methods \
  -H "Content-Type: application/json" \
  -d '{"type": "card", "card": {"number": "4242424242424242", "exp_month": 12, "exp_year": 2025, "cvc": "123"}}'

# 4. Process payment (replace CUSTOMER_ID and PAYMENT_METHOD_ID)
curl -X POST http://localhost:3000/api/payments/card \
  -H "Content-Type: application/json" \
  -d '{"customerId": "CUSTOMER_ID", "paymentMethodId": "PAYMENT_METHOD_ID", "currency": "mxn"}'
```

---

## Troubleshooting

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| `ECONNREFUSED` | API not running | Start the API with `docker-compose up` |
| `Invalid API Key` | Missing/wrong Stripe key | Check `.env` file has valid `STRIPE_SECRET_KEY` |
| `Customer not found` | Invalid customer ID | Create a new customer first |
| `PaymentMethod not found` | Invalid payment method ID | Attach a new payment method |

### Verify API is Running

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "stripe-backend-demo"
}
```

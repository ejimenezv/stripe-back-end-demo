# Prompt 6: Bank Transfer Payment Endpoints

## Objective
Add bank transfer payment endpoints to the Stripe backend demo.

## Prompt

```
Add bank transfer payment endpoints to the Stripe backend demo.

Read the SPECIFICATIONS.md file for the API specification.

Update:

1. src/controllers/paymentController.js - Add:
   - createBankTransferPayment:
     - Accept customerId, currency, description
     - Create PaymentIntent with payment_method_types appropriate for the currency:
       - For MXN: use 'customer_balance' with bank_transfer funding
       - For USD: use 'us_bank_account' or 'customer_balance'
     - Set payment_method_options for bank transfer
     - Return the transfer instructions from next_action

   - simulateBankTransferSuccess:
     - Accept paymentIntentId
     - Use Stripe's test helpers to fund the customer balance
     - Confirm the payment intent
     - This only works in test mode

2. src/routes/payments.js - Add:
   - POST /payments/bank-transfer - create bank transfer payment
   - POST /payments/bank-transfer/simulate-success - simulate transfer completion

Note: Bank transfer behavior varies by country. For MXN, Stripe uses SPEI.
The simulate endpoint uses Stripe's test mode features to fund customer balance.
```

## Expected Output
- src/controllers/paymentController.js (updated with bank transfer methods)
- src/routes/payments.js (updated with bank transfer routes)

## Verification
```bash
cat src/controllers/paymentController.js
cat src/routes/payments.js
```

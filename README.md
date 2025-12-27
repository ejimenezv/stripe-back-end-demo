# Stripe Backend Demo

A lightweight, containerized backend API for testing Stripe payment integrations. Built for frontend developers who need a working Stripe backend while the production API is under development.

## What This Project Supports

- **Card Payments** - Process credit/debit card payments with full 3D Secure support
- **Bank Transfers** - SPEI (Mexico) and ACH (US) bank transfer payments
- **Customer Management** - Create and manage Stripe customers
- **Payment Methods** - Attach and list payment methods for customers
- **Test Mode** - All features work with Stripe test mode for safe development

## Quick Start

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- A [Stripe account](https://dashboard.stripe.com/register) with test API keys

### Setup (3 Steps)

**1. Clone and configure:**

```bash
git clone <repository-url>
cd stripe-backend-demo
cp .env.example .env
```

**2. Add your Stripe secret key to `.env`:**

```env
STRIPE_SECRET_KEY=sk_test_your_key_here
PORT=3000
NODE_ENV=development
```

> Get your test secret key from [Stripe Dashboard > Developers > API Keys](https://dashboard.stripe.com/test/apikeys)

**3. Start the server:**

```bash
docker-compose up --build
```

### Verify It Works

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2025-12-27T10:30:00.000Z",
  "service": "stripe-backend-demo"
}
```

## Features

### Supported Payment Methods

| Method | Currencies | Description |
|--------|------------|-------------|
| Card | USD, MXN | Credit/debit cards with 3D Secure |
| Bank Transfer | MXN | SPEI transfers |
| Bank Transfer | USD | ACH transfers |

### Supported Currencies

| Currency | Product Price |
|----------|---------------|
| MXN | $435.00 (43500 centavos) |
| USD | $23.00 (2300 cents) |

### Test Scenarios Supported

- Successful card payments
- 3D Secure authentication flow
- Declined cards (various decline codes)
- Bank transfer with payment instructions
- Simulated bank transfer completion

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/api/product` | GET | Get product info |
| `/api/customers` | POST | Create customer |
| `/api/customers/:id` | GET | Get customer |
| `/api/customers/:id/payment-methods` | GET/POST | List/attach payment methods |
| `/api/payment-methods/create-setup-intent` | POST | Create SetupIntent |
| `/api/payments/card` | POST | Process card payment |
| `/api/payments/card/confirm` | POST | Confirm 3D Secure payment |
| `/api/payments/bank-transfer` | POST | Create bank transfer |
| `/api/payments/bank-transfer/simulate-success` | POST | Simulate transfer (test mode) |

## Documentation

- [SPECIFICATIONS.md](SPECIFICATIONS.md) - Complete technical specifications
- [docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md) - Detailed setup instructions
- [docs/TESTING_GUIDE.md](docs/TESTING_GUIDE.md) - Testing walkthrough with examples
- [docs/API_REFERENCE.md](docs/API_REFERENCE.md) - Full API documentation

## Important Notes

### Development Only

This API is designed for **development and testing purposes only**:

- No authentication/authorization is implemented
- No database persistence (all data is transient in Stripe)
- Not suitable for production use

### Security Warnings

- **Never use production API keys** - Always use test keys (`sk_test_...`)
- **Raw card handling** - This API accepts raw card numbers for testing convenience. In production, always use Stripe.js/Elements for PCI compliance
- **Never commit secrets** - Keep your `.env` file out of version control

### Stripe Test Cards

| Card Number | Behavior |
|-------------|----------|
| `4242424242424242` | Succeeds |
| `4000002500003155` | Requires 3D Secure |
| `4000000000000002` | Declines (generic) |
| `4000000000009995` | Declines (insufficient funds) |

Use any future expiry date and any 3-digit CVC.

## Project Structure

```
stripe-backend-demo/
├── src/
│   ├── index.js           # Entry point
│   ├── config/            # Stripe configuration
│   ├── controllers/       # Request handlers
│   ├── routes/            # API routes
│   ├── middleware/        # Error handling
│   └── utils/             # Constants
├── docs/                  # Documentation
├── Dockerfile
├── docker-compose.yml
├── package.json
└── .env.example
```

## Running Without Docker

```bash
npm install
npm run dev
```

The server runs at `http://localhost:3000`.

## License

MIT

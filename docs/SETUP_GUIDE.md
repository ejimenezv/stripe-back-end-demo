# Setup Guide

This guide will walk you through setting up the Stripe Backend Demo from scratch.

## 1. Getting Your Stripe API Keys

Before you can run this project, you need to get your Stripe API keys.

### Step 1: Create a Stripe Account

1. Go to [https://dashboard.stripe.com/register](https://dashboard.stripe.com/register)
2. Sign up for a free account
3. Verify your email address

### Step 2: Find Your Test API Keys

1. Log in to your [Stripe Dashboard](https://dashboard.stripe.com)
2. Make sure **Test mode** is enabled (toggle in the top-right corner)
3. Go to **Developers** > **API keys** or visit [https://dashboard.stripe.com/test/apikeys](https://dashboard.stripe.com/test/apikeys)
4. You'll see two keys:
   - **Publishable key**: Starts with `pk_test_` (used in frontend code)
   - **Secret key**: Starts with `sk_test_` (used in backend code - this is what we need)

### Understanding the Keys

| Key Type | Prefix | Usage | Security |
|----------|--------|-------|----------|
| Publishable | `pk_test_` | Frontend/client-side | Safe to expose |
| Secret | `sk_test_` | Backend/server-side | **NEVER expose publicly** |

> **Warning**: Never commit your secret key to version control. Never share it publicly. Treat it like a password.

---

## 2. Project Setup (without Docker)

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm (comes with Node.js)

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd stripe-backend-demo
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env
```

### Step 4: Add Your Stripe Secret Key

Open `.env` in your text editor and replace the placeholder with your actual test secret key:

```env
STRIPE_SECRET_KEY=sk_test_your_actual_key_here
PORT=3000
NODE_ENV=development
```

### Step 5: Start the Development Server

```bash
npm run dev
```

You should see output indicating the server is running on port 3000.

---

## 3. Project Setup (with Docker)

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/) (included with Docker Desktop)

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd stripe-backend-demo
```

### Step 2: Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env
```

### Step 3: Add Your Stripe Secret Key

Open `.env` and add your test secret key:

```env
STRIPE_SECRET_KEY=sk_test_your_actual_key_here
PORT=3000
NODE_ENV=development
```

### Step 4: Build and Run with Docker Compose

```bash
docker-compose up --build
```

This command will:
1. Build the Docker image
2. Start the container
3. Map port 3000 to your local machine

To run in the background (detached mode):

```bash
docker-compose up --build -d
```

### Step 5: Stop the Container

```bash
# If running in foreground, press Ctrl+C

# If running in background
docker-compose down
```

---

## 4. Verifying the Setup

Once your server is running, verify everything works correctly.

### Test the Health Endpoint

```bash
curl http://localhost:3000/health
```

**Expected response:**

```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "stripe-backend-demo"
}
```

### Test the Product Endpoint

```bash
curl http://localhost:3000/api/product
```

**Expected response:**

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

### Using PowerShell (Windows)

If you're on Windows and using PowerShell:

```powershell
# Health check
Invoke-RestMethod -Uri http://localhost:3000/health

# Product endpoint
Invoke-RestMethod -Uri http://localhost:3000/api/product
```

---

## Troubleshooting

### "STRIPE_SECRET_KEY is not configured"

Make sure your `.env` file exists and contains a valid Stripe secret key starting with `sk_test_`.

### Port 3000 is already in use

Either stop the other process using port 3000, or change the `PORT` value in your `.env` file:

```env
PORT=3001
```

### Docker container fails to start

1. Check if Docker is running
2. Check the logs: `docker-compose logs`
3. Ensure your `.env` file is in the project root

### Cannot connect to localhost:3000

1. Make sure the server is running
2. Check firewall settings
3. Try `127.0.0.1:3000` instead of `localhost:3000`

---

## Next Steps

Now that your server is running, you can:

1. Explore the API endpoints
2. Integrate with a frontend application
3. Test payment flows using [Stripe test cards](https://stripe.com/docs/testing#cards)

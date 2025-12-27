# Prompt 10: Setup Guide Documentation

## Objective
Create the setup guide documentation for the Stripe backend demo.

## Prompt

```
Create the setup guide documentation for the Stripe backend demo.

Create docs/SETUP_GUIDE.md with:

1. Getting Your Stripe API Keys
   - Step-by-step instructions with Stripe Dashboard URLs
   - How to find test mode keys
   - Difference between publishable and secret keys
   - Warning about never committing keys

2. Project Setup (without Docker)
   - Clone repository
   - npm install
   - Copy .env.example to .env
   - Add your Stripe test secret key
   - npm run dev

3. Project Setup (with Docker)
   - Prerequisites
   - Copy .env.example to .env
   - Add your Stripe test secret key
   - docker-compose up --build
   - Verify with health check

4. Verifying the Setup
   - curl commands to test /health
   - curl command to test /api/product
   - Expected responses

Keep instructions clear and beginner-friendly.
```

## Expected Output
- docs/SETUP_GUIDE.md

## Verification
```bash
cat docs/SETUP_GUIDE.md
```

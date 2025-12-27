# Prompt 1: Project Initialization

## Objective
Initialize a Node.js project for a Stripe backend demo API.

## Prompt

```
Initialize a Node.js project for a Stripe backend demo API.

Requirements:
1. Create package.json with the following:
   - Name: stripe-backend-demo
   - Version: 1.0.0
   - Type: module (ES modules)
   - Main entry: src/index.js
   - Scripts:
     - start: node src/index.js
     - dev: node --watch src/index.js

2. Install these dependencies:
   - express (^4.18.2)
   - stripe (latest)
   - cors (^2.8.5)
   - dotenv (^16.3.1)

3. Create the following files:
   - .gitignore (node_modules, .env, logs, etc.)
   - .env.example with:
     - STRIPE_SECRET_KEY=sk_test_your_key_here
     - PORT=3000
     - NODE_ENV=development

4. Create empty folder structure:
   - src/
   - src/config/
   - src/routes/
   - src/controllers/
   - src/middleware/
   - src/utils/
   - docs/

Do not create any source files yet, just the project setup.
```

## Expected Output
- package.json with dependencies
- .gitignore file
- .env.example file
- Empty folder structure created

## Verification
```bash
ls -la
cat package.json
```

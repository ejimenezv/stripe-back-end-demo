# Prompt 8: Application Entry Point

## Objective
Create the main application entry point for the Stripe backend demo.

## Prompt

```
Create the main application entry point for the Stripe backend demo.

Read the SPECIFICATIONS.md file for context.

Create src/index.js:

1. Load environment variables (dotenv)

2. Import Express and create app

3. Configure middleware:
   - JSON body parser
   - CORS (allow all origins for development)
   - Request logging middleware (log method, path, timestamp)

4. Register all routes using the route aggregator

5. Add the error handler middleware (must be last)

6. Start the server:
   - Use PORT from env or default to 3000
   - Log startup message with port number
   - Log a reminder to set STRIPE_SECRET_KEY if in development

Keep it simple and clean. Add helpful console messages for developers.
```

## Expected Output
- src/index.js

## Verification
```bash
cat src/index.js
# If you have a Stripe key configured:
npm run dev
# Then in another terminal:
curl http://localhost:3000/health
```

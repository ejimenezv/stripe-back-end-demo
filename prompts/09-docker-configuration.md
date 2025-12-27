# Prompt 9: Docker Configuration

## Objective
Create Docker configuration for the Stripe backend demo.

## Prompt

```
Create Docker configuration for the Stripe backend demo.

Create:

1. Dockerfile
   - Use node:20-alpine as base
   - Set working directory to /app
   - Copy package*.json first (for layer caching)
   - Run npm ci --only=production
   - Copy src folder
   - Expose port 3000
   - Set NODE_ENV=production
   - Use non-root user for security
   - CMD to run the application

2. docker-compose.yml
   - Service: stripe-api
   - Build from Dockerfile
   - Port mapping: 3000:3000
   - Environment file: .env
   - Restart policy: unless-stopped
   - Health check using /health endpoint
   - Add development override comments

3. .dockerignore
   - node_modules
   - .env
   - .git
   - docs
   - *.md (except keep package.json)
   - logs
   - coverage
```

## Expected Output
- Dockerfile
- docker-compose.yml
- .dockerignore

## Verification
```bash
cat Dockerfile
cat docker-compose.yml
cat .dockerignore
# Test build:
docker-compose build
```

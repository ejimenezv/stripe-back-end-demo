# Development Prompts

This folder contains sequential prompts to be executed in separate Claude Code sessions. Each prompt builds incrementally on the previous work.

## Pre-requisites

Before starting, ensure you have:
- Node.js 20.x installed
- Docker and Docker Compose installed
- A Stripe account (free to create)
- The SPECIFICATIONS.md file in the project root

## Execution Order

| Prompt | File | Description |
|--------|------|-------------|
| 1 | [01-project-initialization.md](01-project-initialization.md) | Initialize Node.js project with dependencies |
| 2 | [02-core-configuration.md](02-core-configuration.md) | Core configuration (Stripe client, constants, error handler) |
| 3 | [03-customer-endpoints.md](03-customer-endpoints.md) | Customer management endpoints |
| 4 | [04-payment-methods.md](04-payment-methods.md) | Payment methods endpoints |
| 5 | [05-card-payments.md](05-card-payments.md) | Card payment endpoints |
| 6 | [06-bank-transfer.md](06-bank-transfer.md) | Bank transfer endpoints |
| 7 | [07-product-and-routes.md](07-product-and-routes.md) | Product route and route aggregation |
| 8 | [08-application-entry.md](08-application-entry.md) | Application entry point (Express server) |
| 9 | [09-docker-configuration.md](09-docker-configuration.md) | Docker and docker-compose files |
| 10 | [10-setup-guide.md](10-setup-guide.md) | Setup guide documentation |
| 11 | [11-testing-guide.md](11-testing-guide.md) | Testing guide documentation |
| 12 | [12-api-reference.md](12-api-reference.md) | API reference documentation |
| 13 | [13-readme-polish.md](13-readme-polish.md) | README and final polish |
| 14 | [14-integration-testing.md](14-integration-testing.md) | Integration testing |
| 15 | [15-postman-collection.md](15-postman-collection.md) | Postman collection for API testing |
| 16 | [16-frontend-integration-guide-spanish.md](16-frontend-integration-guide-spanish.md) | Frontend integration guide (Spanish) |

## Tips for Execution

1. **Execute prompts in order** - Each prompt builds on previous work
2. **Verify after each prompt** - Check that files were created correctly
3. **Keep SPECIFICATIONS.md handy** - It's the source of truth
4. **Test incrementally** - After prompt 8, you can start testing the API
5. **Use the same working directory** - All prompts assume the same project root
6. **Have your Stripe test key ready** - You'll need it from prompt 14 onwards

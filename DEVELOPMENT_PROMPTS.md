# Stripe Backend Demo - Development Prompts

The development prompts have been organized into individual files for easier execution in separate Claude Code sessions.

## Prompts Location

All prompts are located in the [prompts/](prompts/) folder.

See [prompts/00-README.md](prompts/00-README.md) for the complete index and execution instructions.

## Quick Reference

| # | File | Description |
|---|------|-------------|
| 1 | [01-project-initialization.md](prompts/01-project-initialization.md) | Initialize Node.js project |
| 2 | [02-core-configuration.md](prompts/02-core-configuration.md) | Stripe config, constants, error handler |
| 3 | [03-customer-endpoints.md](prompts/03-customer-endpoints.md) | Customer management endpoints |
| 4 | [04-payment-methods.md](prompts/04-payment-methods.md) | Payment methods endpoints |
| 5 | [05-card-payments.md](prompts/05-card-payments.md) | Card payment endpoints |
| 6 | [06-bank-transfer.md](prompts/06-bank-transfer.md) | Bank transfer endpoints |
| 7 | [07-product-and-routes.md](prompts/07-product-and-routes.md) | Product route & aggregation |
| 8 | [08-application-entry.md](prompts/08-application-entry.md) | Express server entry point |
| 9 | [09-docker-configuration.md](prompts/09-docker-configuration.md) | Docker & docker-compose |
| 10 | [10-setup-guide.md](prompts/10-setup-guide.md) | Setup documentation |
| 11 | [11-testing-guide.md](prompts/11-testing-guide.md) | Testing documentation |
| 12 | [12-api-reference.md](prompts/12-api-reference.md) | API reference documentation |
| 13 | [13-readme-polish.md](prompts/13-readme-polish.md) | README & final polish |
| 14 | [14-integration-testing.md](prompts/14-integration-testing.md) | Integration testing |
| 15 | [15-postman-collection.md](prompts/15-postman-collection.md) | Postman collection |
| 16 | [16-frontend-integration-guide-spanish.md](prompts/16-frontend-integration-guide-spanish.md) | Frontend guide (Spanish) |

## Execution Order Summary

| Prompt | Description | Depends On |
|--------|-------------|------------|
| 1 | Project initialization | - |
| 2 | Core configuration | 1 |
| 3 | Customer endpoints | 2 |
| 4 | Payment methods endpoints | 2, 3 |
| 5 | Card payment endpoints | 2, 4 |
| 6 | Bank transfer endpoints | 5 |
| 7 | Product route & aggregation | 2-6 |
| 8 | Application entry point | 7 |
| 9 | Docker configuration | 8 |
| 10 | Setup guide | 9 |
| 11 | Testing guide | 9 |
| 12 | API reference | 9 |
| 13 | README & polish | 10-12 |
| 14 | Integration testing | 13 |
| 15 | Postman collection | 12 |
| 16 | Frontend guide (Spanish) | 12 |

## Tips for Execution

1. **Execute prompts in order** - Each prompt builds on previous work
2. **Verify after each prompt** - Check that files were created correctly
3. **Keep SPECIFICATIONS.md handy** - It's the source of truth
4. **Test incrementally** - After prompt 8, you can start testing the API
5. **Use the same working directory** - All prompts assume the same project root
6. **Have your Stripe test key ready** - You'll need it from prompt 14 onwards

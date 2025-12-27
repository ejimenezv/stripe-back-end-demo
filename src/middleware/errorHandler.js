/**
 * Global error handling middleware for Express.
 * Handles Stripe-specific errors and formats responses consistently.
 */

/**
 * Error handling middleware.
 * @param {Error} err - The error object
 * @param {import('express').Request} req - Express request object
 * @param {import('express').Response} res - Express response object
 * @param {import('express').NextFunction} next - Express next function
 */
const errorHandler = (err, req, res, next) => {
  // Log the error for debugging
  console.error(`[${new Date().toISOString()}] [ERROR] ${err.message}`);
  console.error(err.stack);

  // Default error response structure
  const errorResponse = {
    success: false,
    error: {
      type: 'api_error',
      code: 'internal_error',
      message: 'An unexpected error occurred'
    }
  };

  let statusCode = 500;

  // Handle Stripe-specific errors
  if (err.type) {
    switch (err.type) {
      case 'StripeCardError':
        // Card was declined
        statusCode = 200; // Per spec, handled payment failures return 200
        errorResponse.error = {
          type: 'card_error',
          code: err.code || 'card_declined',
          message: err.message,
          declineCode: err.decline_code
        };
        break;

      case 'StripeInvalidRequestError':
        // Invalid parameters were supplied to Stripe's API
        statusCode = 400;
        errorResponse.error = {
          type: 'invalid_request_error',
          code: err.code || 'invalid_request',
          message: err.message,
          param: err.param
        };
        break;

      case 'StripeAPIError':
        // An error occurred internally with Stripe's API
        statusCode = 500;
        errorResponse.error = {
          type: 'api_error',
          code: 'stripe_api_error',
          message: 'An error occurred with the payment processor'
        };
        break;

      case 'StripeConnectionError':
        // Network communication with Stripe failed
        statusCode = 500;
        errorResponse.error = {
          type: 'api_error',
          code: 'connection_error',
          message: 'Unable to connect to the payment processor'
        };
        break;

      case 'StripeAuthenticationError':
        // Authentication with Stripe's API failed
        statusCode = 500;
        errorResponse.error = {
          type: 'api_error',
          code: 'authentication_error',
          message: 'Payment processor authentication failed'
        };
        break;

      case 'StripeRateLimitError':
        // Too many requests made to the API too quickly
        statusCode = 429;
        errorResponse.error = {
          type: 'api_error',
          code: 'rate_limit_error',
          message: 'Too many requests. Please try again later.'
        };
        break;

      default:
        // Handle other Stripe errors
        if (err.type.startsWith('Stripe')) {
          errorResponse.error = {
            type: 'api_error',
            code: err.code || 'stripe_error',
            message: err.message
          };
        }
    }
  }

  // Handle validation errors (custom application errors)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errorResponse.error = {
      type: 'validation_error',
      code: 'validation_failed',
      message: err.message
    };
  }

  // Handle not found errors
  if (err.statusCode === 404 || err.code === 'resource_missing') {
    statusCode = 404;
    errorResponse.error = {
      type: 'invalid_request_error',
      code: 'resource_not_found',
      message: err.message || 'The requested resource was not found'
    };
  }

  res.status(statusCode).json(errorResponse);
};

export default errorHandler;

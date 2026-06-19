/**
 * Authentication Middleware
 * Protects routes that require a valid Salesforce session.
 */
export const requireAuth = (req, res, next) => {
  if (!req.session?.salesforce?.accessToken) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'No active Salesforce session. Please log in.',
    });
  }
  next();
};

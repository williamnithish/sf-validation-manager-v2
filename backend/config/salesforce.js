/**
 * Salesforce Configuration
 * Centralizes all Salesforce connection settings loaded from environment variables.
 */
export const sfConfig = {
  clientId: process.env.SF_CLIENT_ID,
  clientSecret: process.env.SF_CLIENT_SECRET,
  callbackUrl: process.env.SF_CALLBACK_URL || 'http://localhost:3001/api/auth/oauth/callback',
  loginUrl: process.env.SF_LOGIN_URL || 'https://login.salesforce.com',

  // OAuth 2.0 Authorization URL
  get authorizationUrl() {
    return `${this.loginUrl}/services/oauth2/authorize`;
  },

  // OAuth 2.0 Token URL
  get tokenUrl() {
    return `${this.loginUrl}/services/oauth2/token`;
  },

  // Scopes required for Metadata API and Tooling API access
  scopes: ['api', 'refresh_token', 'offline_access'],
};

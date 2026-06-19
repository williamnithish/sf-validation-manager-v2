/**
 * Auth Controller
 * Handles Salesforce OAuth 2.0 Authorization Code Flow exclusively.
 *
 * SOAP login (username + password + security token) is not supported and is
 * not used anywhere in this controller — Agentforce Developer Edition orgs
 * disable SOAP login, so the Connected App's OAuth endpoints are the only
 * way to authenticate.
 *
 * Flow:
 * 1. GET /api/auth/oauth/login   → redirected to Salesforce's authorization page
 * 2. User logs in and approves   → Salesforce redirects to GET /api/auth/oauth/callback?code=...
 * 3. Backend exchanges code for an access token, stores it in the session
 * 4. User is redirected to the frontend dashboard
 */

import crypto from 'crypto';
import {
  getAuthorizationUrl,
  exchangeCodeForToken,
} from '../services/salesforceService.js';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

/**
 * Step 1: Initiate OAuth login.
 * Generates a CSRF state token, stores it in the session, and redirects
 * the browser to the Salesforce authorization URL.
 */
export const initiateOAuthLogin = (req, res) => {
  const state = crypto.randomBytes(16).toString('hex');
  req.session.oauthState = state;

  const authUrl = getAuthorizationUrl(state);
  res.redirect(authUrl);
};

/**
 * Step 2: Handle OAuth callback from Salesforce.
 * Exchanges the one-time authorization code for an access token and saves
 * the resulting session data — accessToken, instanceUrl, userId, orgId.
 *
 * This is the only place the Salesforce session object is created. Every
 * other controller (validation rules, deployment) reads from
 * req.session.salesforce, so the shape here must stay stable.
 */
export const handleOAuthCallback = async (req, res) => {
  const { code, state, error, error_description } = req.query;

  // Salesforce may return an error (e.g., user denied access)
  if (error) {
    console.error(`OAuth error: ${error} - ${error_description}`);
    return res.redirect(`${FRONTEND_URL}/?error=${encodeURIComponent(error_description || error)}`);
  }

  if (!code) {
    return res.redirect(`${FRONTEND_URL}/?error=missing_code`);
  }

  // CSRF check — state must match what we generated in initiateOAuthLogin
  if (!state || state !== req.session.oauthState) {
    console.error('OAuth state mismatch — possible CSRF attempt');
    return res.redirect(`${FRONTEND_URL}/?error=invalid_state`);
  }
  delete req.session.oauthState;

  try {
    const { accessToken, refreshToken, instanceUrl, userId, orgId, issuedAt } =
      await exchangeCodeForToken(code);

    // Store tokens in server-side session (never exposed to the client).
    // This shape is consumed unchanged by validationRulesController.js.
    req.session.salesforce = {
      accessToken,
      refreshToken,
      instanceUrl,
      userId,
      orgId,
      issuedAt,
    };

    res.redirect(`${FRONTEND_URL}/dashboard`);
  } catch (err) {
    console.error('Token exchange failed:', err.response?.data || err.message);
    const msg = err.response?.data?.error_description || 'Authentication failed';
    res.redirect(`${FRONTEND_URL}/?error=${encodeURIComponent(msg)}`);
  }
};

/**
 * Returns the current user's session info (non-sensitive).
 * Used by the frontend to check if the user is authenticated.
 */
export const getSessionInfo = (req, res) => {
  if (!req.session?.salesforce) {
    return res.status(401).json({ authenticated: false });
  }

  const { instanceUrl, userId, orgId } = req.session.salesforce;
  res.json({ authenticated: true, instanceUrl, userId, orgId });
};

/**
 * Clears the session, effectively logging out the user.
 */
export const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Session destroy error:', err);
    }
    res.json({ success: true, message: 'Logged out successfully' });
  });
};

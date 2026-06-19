/**
 * Salesforce Service
 *
 * Handles all direct communication with Salesforce APIs:
 * - OAuth 2.0 token exchange
 * - Tooling API queries (fetch validation rules)
 * - Metadata API operations (retrieve + deploy rule changes)
 */

import axios from 'axios';
import { sfConfig } from '../config/salesforce.js';

// ─── OAuth 2.0 Authorization Code Flow ────────────────────────────────────────
// SOAP login (username + password + security token) is not used anywhere in
// this service. Agentforce Developer Edition orgs disable SOAP login, so all
// authentication goes through the Connected App's OAuth endpoints below.

/**
 * Builds the Salesforce OAuth 2.0 authorization URL the user is redirected to
 * in order to approve the Connected App and obtain an authorization code.
 *
 * @param {string} [state] - Optional opaque value echoed back on callback,
 *                            useful for CSRF protection.
 */
export const getAuthorizationUrl = (state) => {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: sfConfig.clientId,
    redirect_uri: sfConfig.callbackUrl,
    scope: sfConfig.scopes.join(' '),
    prompt: 'login consent',
  });

  if (state) {
    params.set('state', state);
  }

  return `${sfConfig.authorizationUrl}?${params.toString()}`;
};

/**
 * Exchanges the OAuth authorization code for an access token + refresh token.
 * Called once after the user approves the Connected App in Salesforce.
 *
 * Returns { accessToken, refreshToken, instanceUrl, userId, orgId, issuedAt }.
 * userId and orgId are parsed out of the token response's `id` field, which
 * has the shape: https://<host>/id/<orgId>/<userId>
 */
export const exchangeCodeForToken = async (code) => {
  const params = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: sfConfig.clientId,
    client_secret: sfConfig.clientSecret,
    redirect_uri: sfConfig.callbackUrl,
    code,
  });

  const response = await axios.post(sfConfig.tokenUrl, params.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

  const data = response.data; // { access_token, refresh_token, instance_url, id, issued_at, ... }

  const { orgId, userId } = parseIdUrl(data.id);

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    instanceUrl: data.instance_url,
    orgId,
    userId,
    issuedAt: data.issued_at,
  };
};

/**
 * Refreshes an expired access token using the stored refresh token.
 * Returns the same normalized shape as exchangeCodeForToken (minus refreshToken,
 * which Salesforce does not re-issue on refresh).
 */
export const refreshAccessToken = async (refreshToken) => {
  const params = new URLSearchParams({
    grant_type: 'refresh_token',
    client_id: sfConfig.clientId,
    client_secret: sfConfig.clientSecret,
    refresh_token: refreshToken,
  });

  const response = await axios.post(sfConfig.tokenUrl, params.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

  const data = response.data;
  const { orgId, userId } = parseIdUrl(data.id);

  return {
    accessToken: data.access_token,
    instanceUrl: data.instance_url,
    orgId,
    userId,
    issuedAt: data.issued_at,
  };
};

/**
 * Parses Salesforce's identity URL (the `id` field on token responses) into
 * its orgId and userId components.
 * Shape: https://login.salesforce.com/id/00Dxx0000001gPLEAY/005xx000001Sw9bEAC
 */
const parseIdUrl = (idUrl) => {
  if (!idUrl) return { orgId: null, userId: null };
  const parts = idUrl.split('/');
  return {
    orgId: parts[parts.length - 2] || null,
    userId: parts[parts.length - 1] || null,
  };
};

// ─── Tooling API ──────────────────────────────────────────────────────────────

/**
 * Fetches all Validation Rules for the Account object via the Tooling API.
 *
 * The Tooling API exposes internal metadata objects (like ValidationRule) that
 * aren't accessible via the standard REST API. We query it like SOQL.
 */
export const fetchValidationRules = async (accessToken, instanceUrl) => {
  const query = encodeURIComponent(
    `SELECT Id, DeveloperName, Active, Description, ErrorMessage, ErrorDisplayField, NamespacePrefix, EntityDefinition.QualifiedApiName
     FROM ValidationRule
     WHERE EntityDefinition.QualifiedApiName = 'Account'
     ORDER BY DeveloperName ASC`
  );

  const url = `${instanceUrl}/services/data/v59.0/tooling/query?q=${query}`;

  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  return response.data.records || [];
};

// ─── Metadata API ─────────────────────────────────────────────────────────────

/**
 * Retrieves the full Metadata definition of a specific validation rule.
 * This gives us the XML body needed to deploy changes back.
 *
 * We use the Tooling API's /sobjects/ValidationRule/:id endpoint because
 * it returns the rule's Metadata field (Active flag, ErrorConditionFormula, etc.)
 */
export const getValidationRuleMetadata = async (accessToken, instanceUrl, ruleId) => {
  const url = `${instanceUrl}/services/data/v59.0/tooling/sobjects/ValidationRule/${ruleId}`;

  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  return response.data;
};

/**
 * Updates a single Validation Rule's Active status via the Tooling API PATCH.
 *
 * This is a direct in-place update — faster than a full Metadata deployment
 * for single-rule toggling. The Metadata field wrapper is required by Salesforce.
 */
export const updateValidationRuleActive = async (accessToken, instanceUrl, ruleId, active) => {
  const url = `${instanceUrl}/services/data/v59.0/tooling/sobjects/ValidationRule/${ruleId}`;

  // Salesforce requires wrapping changes in a "Metadata" envelope
  const body = {
    Metadata: {
      active,
    },
  };

  await axios.patch(url, body, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  return { success: true, ruleId, active };
};

/**
 * Deploys multiple validation rule changes in a batch.
 * Iterates through rules and applies each PATCH sequentially.
 * Returns a summary of successes and failures.
 */
export const deployValidationRules = async (accessToken, instanceUrl, rules) => {
  const results = [];

  for (const rule of rules) {
    try {
      await updateValidationRuleActive(accessToken, instanceUrl, rule.id, rule.active);
      results.push({ id: rule.id, name: rule.name, status: 'success', active: rule.active });
    } catch (err) {
      const errorMsg = err.response?.data?.[0]?.message || err.message;
      results.push({ id: rule.id, name: rule.name, status: 'error', error: errorMsg });
    }
  }

  const successCount = results.filter((r) => r.status === 'success').length;
  const errorCount = results.filter((r) => r.status === 'error').length;

  return {
    totalProcessed: rules.length,
    successCount,
    errorCount,
    results,
  };
};

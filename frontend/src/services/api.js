/**
 * API Service
 * Centralizes all HTTP communication with the backend.
 * Uses Axios with credentials (cookies) enabled for session auth.
 *
 * Authentication is OAuth 2.0 Authorization Code Flow only — there is no
 * username/password/security-token login anywhere in this app.
 */

import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // Required to send the session cookie cross-origin
  headers: { 'Content-Type': 'application/json' },
});

// ─── Response interceptor — normalize errors ──────────────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      'An unexpected error occurred';
    err.displayMessage = message;
    return Promise.reject(err);
  }
);

// ─── Auth ─────────────────────────────────────────────────────
export const authService = {
  /** Returns { authenticated, instanceUrl, userId, orgId } */
  getSession: () => api.get('/api/auth/status').then((r) => r.data),

  /**
   * Starts the Salesforce OAuth 2.0 Authorization Code Flow.
   * Navigates the browser away — there is nothing to await here.
   */
  connectSalesforce: () => {
    window.location.href = `${BASE_URL}/api/auth/oauth/login`;
  },

  logout: () => api.post('/api/auth/logout').then((r) => r.data),
};

// ─── Validation Rules ─────────────────────────────────────────
export const rulesService = {
  /** Fetches all Account validation rules */
  getAll: () => api.get('/api/validation-rules').then((r) => r.data),

  /**
   * Toggles a single rule
   * @param {string} ruleId — Salesforce record Id
   * @param {string} ruleName — developer name (for display)
   * @param {boolean} active — new state
   */
  toggle: (ruleId, ruleName, active) =>
    api.post('/api/validation-rules/toggle', { ruleId, ruleName, active }).then((r) => r.data),

  /**
   * Enables all rules
   * @param {Array<{id, name}>} rules
   */
  enableAll: (rules) =>
    api.post('/api/validation-rules/enable-all', { rules }).then((r) => r.data),

  /**
   * Disables all rules
   * @param {Array<{id, name}>} rules
   */
  disableAll: (rules) =>
    api.post('/api/validation-rules/disable-all', { rules }).then((r) => r.data),

  /**
   * Deploys a set of pending changes
   * @param {Array<{id, name, active}>} rules
   */
  deploy: (rules) =>
    api.post('/api/validation-rules/deploy', { rules }).then((r) => r.data),
};

export default api;

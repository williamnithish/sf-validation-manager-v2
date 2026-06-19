/**
 * LoginPage
 *
 * There is no username, password, security-token, or login-URL field here —
 * none of that exists in this app. The only way to authenticate is the
 * Salesforce OAuth 2.0 Authorization Code Flow, triggered by the single
 * "Connect Salesforce" button below.
 *
 * Reads ?error= query param to show auth errors from the backend redirect.
 */

import { useEffect, useState } from 'react';
import { authService } from '../services/api.js';

const SalesforceCloudIcon = () => (
  <svg width="32" height="32" viewBox="0 0 100 100" fill="white">
    <path d="M41.5 20c5.5 0 10.5 2.2 14.1 5.8C57.9 23.3 61.6 22 65.5 22c9.7 0 17.5 7.8 17.5 17.5 0 1-.1 2-.3 2.9C86.5 44.5 90 49.8 90 56c0 8.8-7.2 16-16 16H28c-9.9 0-18-8.1-18-18 0-8.5 5.9-15.7 13.9-17.5C23.9 28 23.5 26.5 23.5 25c0-5.5 8-5 18 -5z"/>
  </svg>
);

export const LoginPage = () => {
  const [connecting, setConnecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    // Check for error param in URL (redirected from backend after OAuth failure)
    const params = new URLSearchParams(window.location.search);
    const err = params.get('error');
    if (err) {
      setErrorMsg(decodeURIComponent(err));
      // Clean the URL without reloading
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const handleConnect = () => {
    setConnecting(true);
    setErrorMsg('');
    authService.connectSalesforce(); // Redirects to Salesforce — page navigates away
  };

  return (
    <div className="login-page">
      {/* Left illustration panel */}
      <div className="login-illustration">
        <div className="login-illustration-content">
          <h2>Manage Salesforce Validation Rules — visually.</h2>
          <p>
            Connect your Salesforce org and take full control of Account
            validation rules without ever writing code or opening Setup.
          </p>
          <div className="login-feature-list">
            {[
              'View all Account validation rules at a glance',
              'Toggle rules on/off with a single click',
              'Bulk enable or disable all rules instantly',
              'Deploy changes back to Salesforce via the Tooling API',
              'Real-time deployment status and error reporting',
            ].map((f) => (
              <div key={f} className="login-feature">
                <span className="login-feature-dot" />
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right login panel */}
      <div className="login-panel">
        <div className="login-logo-box">
          <SalesforceCloudIcon />
        </div>

        <h1>VRule Manager</h1>
        <p className="login-sub">
          Connect your Salesforce org to manage
          <br />Account Validation Rules.
        </p>

        {errorMsg && (
          <div className="error-banner">
            <strong>Authentication error:</strong> {errorMsg}
          </div>
        )}

        {/*
          Single "Connect Salesforce" button — this is the entire login
          surface. There are no credential fields. Clicking it navigates
          to GET /api/auth/oauth/login on the backend, which redirects
          to Salesforce's OAuth 2.0 authorization page.
        */}
        <button
          className="login-sf-btn"
          onClick={handleConnect}
          disabled={connecting}
        >
          {connecting ? (
            <>
              <span className="spinner" style={{ color: 'white' }} />
              Redirecting to Salesforce…
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 100 100" fill="white">
                <path d="M41.5 20c5.5 0 10.5 2.2 14.1 5.8C57.9 23.3 61.6 22 65.5 22c9.7 0 17.5 7.8 17.5 17.5 0 1-.1 2-.3 2.9C86.5 44.5 90 49.8 90 56c0 8.8-7.2 16-16 16H28c-9.9 0-18-8.1-18-18 0-8.5 5.9-15.7 13.9-17.5C23.9 28 23.5 26.5 23.5 25c0-5.5 8-5 18-5z"/>
              </svg>
              Connect Salesforce
            </>
          )}
        </button>

        <div className="login-divider">or</div>

        <div style={{
          width: '100%',
          background: 'var(--color-surface-2)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          padding: '16px',
          fontSize: '0.82rem',
          color: 'var(--color-text-secondary)',
          lineHeight: 1.6,
        }}>
          <strong style={{ color: 'var(--color-text-primary)', display: 'block', marginBottom: 6 }}>
            First time? You'll need:
          </strong>
          <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <li>A Salesforce org (Developer or Agentforce Developer Edition)</li>
            <li>A Connected App with OAuth enabled</li>
            <li>This app's callback URL registered in the Connected App</li>
          </ol>
          <a
            href="https://developer.salesforce.com/signup"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--color-primary)', fontWeight: 600, marginTop: 8, display: 'inline-block' }}
          >
            Get a free Developer Org →
          </a>
        </div>

        <p className="login-note">
          Your Salesforce credentials are entered only on Salesforce's own
          login page — this app never sees them. OAuth tokens are kept in a
          secure server-side session and used only to communicate with your
          Salesforce org.
        </p>
      </div>
    </div>
  );
};

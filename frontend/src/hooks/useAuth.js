/**
 * useAuth Hook
 * Manages authentication state and session checks.
 *
 * Auth is OAuth 2.0 Authorization Code Flow only. Session shape returned by
 * the backend is { authenticated, instanceUrl, userId, orgId }.
 */

import { useState, useEffect } from 'react';
import { authService } from '../services/api.js';

export const useAuth = () => {
  const [session, setSession] = useState(null);     // { authenticated, instanceUrl, userId }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkSession = async () => {
    try {
      setLoading(true);
      const data = await authService.getSession();
      setSession(data);
    } catch (err) {
      // 401 means no session — that's normal on the login page
      if (err.response?.status === 401) {
        setSession({ authenticated: false });
      } else {
        setError(err.displayMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setSession({ authenticated: false });
    } catch (err) {
      console.error('Logout error:', err);
      setSession({ authenticated: false }); // Clear locally even if request fails
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  return { session, loading, error, logout, refetchSession: checkSession };
};

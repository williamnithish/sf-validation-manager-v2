import { Router } from 'express';
import {
  initiateOAuthLogin,
  handleOAuthCallback,
  getSessionInfo,
  logout,
} from '../controllers/authController.js';

const router = Router();

// This router is mounted at /api/auth in server.js, so the full paths are:
//   GET  /api/auth/oauth/login
//   GET  /api/auth/oauth/callback
//   GET  /api/auth/status
//   POST /api/auth/logout

// GET /api/auth/oauth/login — redirects to Salesforce's OAuth authorization page
router.get('/oauth/login', initiateOAuthLogin);

// GET /api/auth/oauth/callback — Salesforce redirects here after user approves
router.get('/oauth/callback', handleOAuthCallback);

// GET /api/auth/status — returns current session info (used by frontend)
router.get('/status', getSessionInfo);

// POST /api/auth/logout — clears the session
router.post('/logout', logout);

export default router;

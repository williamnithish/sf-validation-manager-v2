# Salesforce Validation Rule Manager

A full-stack web application to manage Salesforce Account Validation Rules via OAuth 2.0, the Tooling API, and the Metadata API — no code or Setup navigation required.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Tech Stack](#tech-stack)
3. [Salesforce Setup](#salesforce-setup)
4. [Local Development](#local-development)
5. [Environment Variables](#environment-variables)
6. [API Reference](#api-reference)
7. [Sample Validation Rules](#sample-validation-rules)
8. [Deployment Guide](#deployment-guide)
9. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

```
Browser (React/Vite)
       │
       │  HTTP + session cookie
       ▼
Express Backend (Node.js)
       │
       │  OAuth 2.0 + REST/Tooling/Metadata API
       ▼
Salesforce Org
```

**Auth flow:**
1. User clicks "Login with Salesforce" → backend redirects to Salesforce OAuth page
2. User approves → Salesforce redirects to `/api/auth/oauth/callback?code=…`
3. Backend exchanges code for `access_token` + `refresh_token`, stores in server-side session
4. All subsequent API calls use the stored token — the token never touches the browser

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18, Vite, React Router v6     |
| Styling     | Custom CSS (design tokens)          |
| HTTP client | Axios                               |
| Backend     | Node.js 18+, Express 4              |
| Auth        | express-session + Salesforce OAuth  |
| SF APIs     | Tooling API v59, Metadata API v59   |
| Toasts      | react-hot-toast                     |

---

## Salesforce Setup

### Step 1 — Get a Developer Org

Sign up free at: https://developer.salesforce.com/signup

### Step 2 — Create a Connected App

1. In Salesforce, go to **Setup → App Manager → New Connected App**
2. Fill in basic info:
   - **Connected App Name:** `VRule Manager`
   - **API Name:** `VRule_Manager`
   - **Contact Email:** your email
3. Under **API (Enable OAuth Settings)**:
   - ✅ Enable OAuth Settings
   - **Callback URL:**
     - Development: `http://localhost:3001/api/auth/oauth/callback`
     - Production: `https://your-backend.onrender.com/api/auth/oauth/callback`
   - **Selected OAuth Scopes:**
     - `Access and manage your data (api)`
     - `Perform requests at any time (refresh_token, offline_access)`
4. Click **Save** → wait 2–10 minutes for the app to propagate

### Step 3 — Get Your Credentials

1. Go to **Setup → App Manager** → find your app → **View**
2. Copy **Consumer Key** → this is your `SF_CLIENT_ID`
3. Click **Click to reveal** under Consumer Secret → this is your `SF_CLIENT_SECRET`

### Step 4 — Relax IP Restrictions (Development)

1. **Setup → Connected Apps OAuth Usage** → find your app → **Install/Uninstall**
2. Or: **Setup → OAuth and OpenID Connect Settings** → enable "Allow OAuth Username-Password Flows" if needed

### Step 5 — Create Sample Validation Rules

Go to **Setup → Object Manager → Account → Validation Rules → New**

#### 1. Annual_Revenue_Required
```
Rule Name: Annual_Revenue_Required
Description: Annual Revenue must be filled in
Error Condition Formula:
  AND(
    ISPICKVAL(Type, 'Customer - Direct'),
    AnnualRevenue = null
  )
Error Message: Annual Revenue is required for direct customers.
Error Location: AnnualRevenue
```

#### 2. Phone_Required
```
Rule Name: Phone_Required
Description: Phone is required for all accounts
Error Condition Formula:
  ISBLANK(Phone)
Error Message: A phone number is required.
Error Location: Phone
```

#### 3. Website_Required
```
Rule Name: Website_Required
Description: Website required for Technology accounts
Error Condition Formula:
  AND(
    ISPICKVAL(Industry, 'Technology'),
    ISBLANK(Website)
  )
Error Message: Website is required for Technology accounts.
Error Location: Website
```

#### 4. Rating_Validation
```
Rule Name: Rating_Validation
Description: Cold accounts cannot have high revenue
Error Condition Formula:
  AND(
    ISPICKVAL(Rating, 'Cold'),
    AnnualRevenue > 10000000
  )
Error Message: Cold-rated accounts cannot have revenue above $10M.
Error Location: Rating
```

#### 5. Minimum_Account_Name_Length
```
Rule Name: Minimum_Account_Name_Length
Description: Account name must be at least 3 characters
Error Condition Formula:
  LEN(Name) < 3
Error Message: Account name must be at least 3 characters long.
Error Location: Name
```

---

## Local Development

### Prerequisites

- Node.js 18+
- npm 9+
- A Salesforce Developer Org with a Connected App (see above)

### Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Configure Environment

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your SF credentials

# Frontend
cp frontend/.env.example frontend/.env
# Usually no changes needed for local dev
```

### Start Development Servers

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Starts on http://localhost:3001
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# Starts on http://localhost:5173
```

Open http://localhost:5173 in your browser.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable          | Description                                         | Example                                      |
|-------------------|-----------------------------------------------------|----------------------------------------------|
| `SF_CLIENT_ID`    | Connected App Consumer Key                          | `3MVG9...`                                   |
| `SF_CLIENT_SECRET`| Connected App Consumer Secret                       | `ABC123...`                                  |
| `SF_CALLBACK_URL` | OAuth callback (must match Connected App setting)   | `http://localhost:3001/api/auth/oauth/callback`         |
| `SF_LOGIN_URL`    | Salesforce login URL                                | `https://login.salesforce.com`               |
| `SESSION_SECRET`  | Random string for signing session cookies           | `my-super-secret-32-char-string`             |
| `PORT`            | Express server port                                 | `3001`                                        |
| `FRONTEND_URL`    | Frontend URL for CORS and OAuth redirect            | `http://localhost:5173`                      |

### Frontend (`frontend/.env`)

| Variable           | Description               | Example                       |
|--------------------|---------------------------|-------------------------------|
| `VITE_API_BASE_URL`| Backend URL (prod only)   | `https://your-api.onrender.com` |

> In development, Vite's proxy forwards API calls to `localhost:3001` automatically.

---

## API Reference

### Authentication

| Method | Path              | Description                              |
|--------|-------------------|------------------------------------------|
| GET    | `/api/auth/oauth/login`| Initiate OAuth — redirects to Salesforce |
| GET    | `/api/auth/oauth/callback`  | OAuth callback — exchanges code for token|
| GET    | `/api/auth/status`   | Returns current session info             |
| POST   | `/api/auth/logout`    | Destroys the session                     |

### Validation Rules

All endpoints require an active session (HTTP 401 otherwise).

| Method | Path                              | Description                          |
|--------|-----------------------------------|--------------------------------------|
| GET    | `/api/validation-rules`               | Fetch all Account validation rules   |
| POST   | `/api/validation-rules/toggle`        | Toggle a single rule's active state  |
| POST   | `/api/validation-rules/enable-all`    | Enable all rules (batch)             |
| POST   | `/api/validation-rules/disable-all`   | Disable all rules (batch)            |
| POST   | `/api/validation-rules/deploy`        | Deploy a set of changes              |

#### POST `/api/validation-rules/toggle`
```json
{
  "ruleId": "03d000000000001AAA",
  "ruleName": "Phone_Required",
  "active": false
}
```

#### POST `/api/validation-rules/enable-all` or `/disable-all`
```json
{
  "rules": [
    { "id": "03d000000000001AAA", "name": "Phone_Required" },
    { "id": "03d000000000002AAA", "name": "Website_Required" }
  ]
}
```

#### POST `/api/validation-rules/deploy`
```json
{
  "rules": [
    { "id": "03d000000000001AAA", "name": "Phone_Required", "active": true },
    { "id": "03d000000000002AAA", "name": "Website_Required", "active": false }
  ]
}
```

---

## Deployment Guide

### Backend → Render

1. Push your code to GitHub
2. Go to https://render.com → **New Web Service**
3. Connect your repository → select the `backend/` directory as root
4. Settings:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add Environment Variables (all from `backend/.env`):
   - `SF_CLIENT_ID`, `SF_CLIENT_SECRET`
   - `SF_CALLBACK_URL` → `https://your-service.onrender.com/api/auth/oauth/callback`
   - `SF_LOGIN_URL` → `https://login.salesforce.com`
   - `SESSION_SECRET` → generate with `openssl rand -hex 32`
   - `FRONTEND_URL` → `https://your-frontend.vercel.app`
   - `NODE_ENV` → `production`
6. Deploy → copy the service URL
7. **Update your Salesforce Connected App** callback URL to match

### Frontend → Vercel

1. Go to https://vercel.com → **New Project**
2. Import your repository → set root to `frontend/`
3. Framework: **Vite**
4. Add Environment Variable:
   - `VITE_API_BASE_URL` → `https://your-backend.onrender.com`
5. Deploy

### Post-Deployment Checklist

- [ ] Salesforce Connected App callback URL updated to production backend URL
- [ ] `FRONTEND_URL` in backend env set to Vercel URL
- [ ] `SESSION_SECRET` is a strong random string (not the dev default)
- [ ] `NODE_ENV=production` set on Render
- [ ] Test full OAuth flow end-to-end
- [ ] Test fetch, toggle, and deploy on a sandbox org before using on production

---

## Troubleshooting

### "redirect_uri_mismatch" error
The callback URL in your Connected App doesn't match `SF_CALLBACK_URL` in `.env`. They must be identical — check for trailing slashes.

### "invalid_client_id" error
Your `SF_CLIENT_ID` is wrong or the Connected App hasn't finished propagating (wait up to 10 minutes after saving).

### Rules not appearing
- Make sure you have validation rules on the **Account** object (not a custom object)
- Check that the OAuth scopes include `api`
- Check backend logs for Tooling API errors

### Session lost after backend restart
Sessions are stored in memory by default. On Render free tier, the server sleeps and memory is cleared. For persistence, integrate `connect-redis` or `connect-mongo` for the session store.

### CORS errors in development
Make sure both servers are running and the Vite proxy is active. Don't add `VITE_API_BASE_URL` in development — let Vite proxy handle it.

---

## Project Structure

```
sf-validation-manager/
├── backend/
│   ├── config/
│   │   └── salesforce.js          # SF connection settings
│   ├── controllers/
│   │   ├── authController.js      # OAuth flow handlers
│   │   └── validationRulesController.js
│   ├── middleware/
│   │   └── auth.js                # Session guard
│   ├── routes/
│   │   ├── auth.js
│   │   └── validationRules.js
│   ├── services/
│   │   └── salesforceService.js   # Tooling + Metadata API calls
│   ├── server.js                  # Express entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ConfirmModal.jsx
    │   │   ├── DeployResultPanel.jsx
    │   │   ├── Sidebar.jsx
    │   │   └── ValidationRulesTable.jsx
    │   ├── hooks/
    │   │   ├── useAuth.js
    │   │   └── useValidationRules.js
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   └── DashboardPage.jsx
    │   ├── services/
    │   │   └── api.js             # Axios instance + all API calls
    │   ├── styles/
    │   │   └── global.css
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── package.json
```

---

## License

MIT

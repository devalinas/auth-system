# Auth System — Backend

A production-ready authentication backend built with **NestJS**, **PostgreSQL**, and **Redis**. Supports credential-based auth, email verification, password recovery, two-factor authentication (2FA), and OAuth via Google and GitHub.

---

## Features

| Feature | Details |
|---|---|
| Credential auth | Register / login / logout with Argon2-hashed passwords |
| Email verification | UUID token sent on register; must be verified before first login |
| Password recovery | Secure token link via email, 1-hour TTL |
| Two-factor auth (2FA) | 6-digit OTP sent via email, 5-minute TTL, per-user opt-in |
| Social login | OAuth 2.0 with Google and GitHub |
| Session management | `express-session` stored in Redis; cookie-based |
| Role-based access | `REGULAR` and `ADMIN` roles enforced via guards and decorators |
| Bot protection | Google reCAPTCHA v3 on registration, login, and password recovery (skipped in `development`) |

---

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** NestJS 11
- **Database:** PostgreSQL 18 via Prisma ORM
- **Cache / Session store:** Redis 8 via `connect-redis` + `ioredis`
- **Password hashing:** Argon2
- **Email:** `@nestjs-modules/mailer` with React Email templates (Resend SMTP by default)
- **Validation:** `class-validator` + `class-transformer`
- **Testing:** Jest + Supertest (unit + e2e)
- **Infrastructure:** Docker Compose

---

## Project Structure

```
src/
├── app.module.ts                   # Root module
├── main.ts                         # Bootstrap (session, CORS, pipes)
├── auth/
│   ├── auth.controller.ts          # /api/auth routes
│   ├── auth.service.ts             # Core auth logic
│   ├── decorators/                 # @Authorization(), @Authorized(), @Roles()
│   ├── dto/                        # LoginDto, RegisterDto
│   ├── guards/                     # AuthGuard, RolesGuard, AuthProviderGuard
│   ├── email-confirmation/         # Email verification flow
│   ├── password-recovery/          # Password reset flow
│   ├── two-factor-auth/            # 2FA OTP flow
│   └── provider/                   # OAuth abstraction
│       └── services/
│           ├── base-oauth.service.ts
│           ├── google.provider.ts
│           └── github.provider.ts
├── user/
│   ├── user.controller.ts          # /api/users routes
│   ├── user.service.ts             # User CRUD
│   └── dto/                        # UpdateUserDto
├── config/
│   ├── mailer.config.ts
│   ├── providers.config.ts
│   └── recaptcha.config.ts
├── libs/
│   ├── mail/                       # MailService + React Email templates
│   └── token/                      # Token generation helpers (UUID & numeric OTP)
└── prisma/                         # PrismaService + PrismaModule
```

---

## Database Schema

```
User
  id            UUID (PK)
  email         String (unique)
  password      String (argon2 hash; empty for OAuth-only users)
  displayName   String
  picture       String?
  role          UserRole (REGULAR | ADMIN)
  isEmailVerified         Boolean
  isTwoFactorAuthEnabled  Boolean
  method        AuthMethod (CREDENTIALS | GOOGLE | GITHUB | FACEBOOK)
  accounts      Account[]

Account                          — linked OAuth provider accounts
  provider          String       (google | github | ...)
  providerAccountId String
  accessToken / refreshToken / expiresAt

Token                            — short-lived tokens for verification / reset / 2FA
  email     String
  token     String (unique)
  type      TokenType (EMAIL_VERIFICATION | PASSWORD_RESET | TWO_FACTOR_AUTH)
  expiresAt DateTime
```

---

## API Reference

All routes are prefixed with `/api`.

### Auth — `/api/auth`

| Method | Path | Auth | reCAPTCHA | Description |
|---|---|---|---|---|
| `POST` | `/register` | — | Yes | Create account; sends verification email |
| `POST` | `/login` | — | Yes | Login; triggers 2FA flow if enabled |
| `POST` | `/logout` | Session | — | Destroy session and clear cookie |
| `GET` | `/oauth/connect/:provider` | — | — | Returns OAuth redirect URL (`google` \| `github`) |
| `GET` | `/oauth/callback/:provider` | — | — | Handles OAuth code exchange and session creation |

**Register** `POST /api/auth/register`
```json
{ "name": "string", "email": "string", "password": "string", "passwordConfirmation": "string" }
```

**Login** `POST /api/auth/login`
```json
{ "email": "string", "password": "string", "code": "string (optional, 2FA)" }
```
- If 2FA is enabled and `code` is omitted, a 6-digit OTP is sent to the user's email and the endpoint returns a `200` with a prompt message (no session created yet).
- Resends a verification email automatically if the email has not been verified yet.

---

### Email Confirmation — `/api/auth/email-confirmation`

| Method | Path | Description |
|---|---|---|
| `POST` | `/` | Verify email using the token from the confirmation email |

```json
{ "token": "string (UUID)" }
```
Token TTL: **1 hour**. On success, creates and returns a session.

---

### Password Recovery — `/api/auth/password-recovery`

| Method | Path | reCAPTCHA | Description |
|---|---|---|---|
| `POST` | `/reset` | Yes | Send password-reset email |
| `POST` | `/new/:token` | Yes | Set a new password using the reset token |

**Reset** `POST /api/auth/password-recovery/reset`
```json
{ "email": "string" }
```

**New password** `POST /api/auth/password-recovery/new/:token`
```json
{ "password": "string", "passwordConfirmation": "string" }
```
Token TTL: **1 hour**.

---

### Users — `/api/users`

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/profile` | Session | Get current user's profile (password excluded) |
| `PATCH` | `/profile` | Session | Update display name, email, or 2FA toggle |
| `GET` | `/by-id/:id` | Session + ADMIN | Look up any user by ID |

**Update profile** `PATCH /api/users/profile`
```json
{ "displayName": "string", "email": "string", "isTwoFactorAuthEnabled": true }
```
Changing `email` resets `isEmailVerified` to `false` and triggers a new verification email.

---

## Environment Variables

Copy `.env` and fill in the values. Required variables are marked with `*`.

```env
# App
NODE_ENV=development
APP_PORT=4000          *
APP_URL=http://localhost:4000          *
ALLOWED_ORIGIN=http://localhost:3000   *  (frontend origin for CORS + email links)

# PostgreSQL
POSTGRES_USER=*
POSTGRES_PASSWORD=*
POSTGRES_DB=*
POSTGRES_URL=postgresql://user:password@host:5432/db   *

# Redis
REDIS_PASSWORD=*
REDIS_URL=redis://default:password@host:6379   *

# Session / Cookie
COOKIES_SECRET=*
SESSION_SECRET=*
SESSION_NAME=session
SESSION_DOMAIN=localhost
SESSION_MAX_AGE=30d
SESSION_HTTP_ONLY=true
SESSION_SECURE=false    # set to true when using HTTPS
SESSION_FOLDER=sessions:

# Mailer (Resend SMTP example)
MAIL_HOST=smtp.resend.com
MAIL_PORT=587
MAIL_FROM=noreply@yourdomain.com   *
MAIL_LOGIN=resend
MAIL_PASSWORD=*

# Google reCAPTCHA v3
GOOGLE_RECAPTCHA_SECRET_KEY=*
GOOGLE_RECAPTCHA_SITE_KEY=*

# OAuth — Google
GOOGLE_CLIENT_ID=*
GOOGLE_CLIENT_SECRET=*

# OAuth — GitHub
GITHUB_CLIENT_ID=*
GITHUB_CLIENT_SECRET=*
```

> **Note:** reCAPTCHA validation is automatically **skipped** when `NODE_ENV=development`.

---

## Getting Started

### Prerequisites

- Node.js 20+
- Docker and Docker Compose

### 1. Start infrastructure

```bash
cd auth-system-backend
docker compose up -d
```

This starts:
- `auth-system-db` — PostgreSQL on port `5432`
- `auth-system-redis` — Redis on port `6379`

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
# Edit .env with your values
```

### 4. Run database migrations

```bash
npx prisma migrate dev
```

### 5. Start the server

```bash
# Development (watch mode)
npm run start:dev

# Production
npm run build && npm run start:prod
```

The API will be available at `http://localhost:4000/api`.

---

## OAuth Setup

### Google

1. Create a project in [Google Cloud Console](https://console.cloud.google.com/).
2. Enable the **Google+ API** (or **People API**).
3. Create OAuth 2.0 credentials. Add the redirect URI:
   ```
   http://localhost:4000/api/auth/oauth/callback/google
   ```
4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`.

### GitHub

1. Go to **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Set the callback URL:
   ```
   http://localhost:4000/api/auth/oauth/callback/github
   ```
3. Set `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` in `.env`.

---

## Scripts

```bash
npm run start:dev      # Start in watch mode
npm run start:prod     # Start compiled build
npm run build          # Compile TypeScript
npm run lint           # Lint and auto-fix
npm run format         # Format with Prettier
npm run test           # Unit tests
npm run test:e2e       # End-to-end tests (requires running DB)
npm run test:cov       # Unit tests with coverage report
```

---

## Testing

E2E tests are in `test/`.

The e2e suite mocks `MailService` to avoid sending real emails and cleans up test users before and after each suite. A real PostgreSQL connection is required for e2e tests.

```bash
# Run e2e tests
npm run test:e2e
```

---

## Session & Security Notes

- Sessions are stored in Redis with a configurable key prefix (`SESSION_FOLDER`).
- On login, the session is **regenerated** (new session ID) to prevent session fixation.
- Passwords are hashed with **Argon2** (default params).
- OAuth users are created with an empty password; credential login is blocked for them.
- All tokens (email verification, password reset, 2FA) are **single-use** and deleted on consumption.
- The `password` field is **always omitted** from API responses via Prisma `omit`.

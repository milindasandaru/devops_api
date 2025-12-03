# devops_api

## 1. Project Overview

devops_api is a small, modular Node.js REST API that demonstrates best-practice patterns for user authentication, secure configuration, database-backed persistence (Drizzle ORM with PostgreSQL/Neon), and observability (structured logging and request logs). The project is implemented using modern ES modules and includes input validation, password hashing, JWT-based authentication, and cookie-based token delivery.

Problem solved and motivation
- Provide a minimal, production-oriented authentication API that can be used as a base for SaaS backends, developer tools, or internal DevOps services.
- Demonstrate how to structure an Express app for maintainability: controllers, services, validations, models, and middleware separated and testable.

Simple example
- A client sends a POST to `/api/auth/sign-up` with `{name,email,password,role}`. The server validates the payload, hashes the password, stores the user in the database, issues a JWT, sets an `httpOnly` cookie, and returns the created user metadata.

## 2. Full Architecture Description

### Overall architecture summary

The application is a single Node.js service exposing a REST API built on Express. It uses Drizzle ORM to interact with a PostgreSQL-compatible database (Neon). Requests pass through middleware (CORS, Helmet, body parsing, cookie parsing, morgan logging) into route handlers. Business logic sits in services which perform DB operations, while controllers orchestrate validation, service calls, and response/cookie setting.

### Technology stack
- Backend: Node.js (ESM), Express
- ORM: Drizzle ORM (drizzle-orm) with Drizzle Kit for migrations
- Database: PostgreSQL-compatible (Neon recommended for serverless)
- Auth: JWT (`jsonwebtoken`) stored in an `httpOnly` cookie
- Hashing: `bcrypt` for password hashing
- Validation: `zod` schemas for request validation
- Logging: `winston` for structured logs, `morgan` to capture HTTP access logs
- Security: `helmet`, `cors`, `cookie-parser`
- Linting & formatting: `eslint`, `prettier`
- Development tooling: `npm` scripts (see `package.json`) and Drizzle Kit (`drizzle-kit`)

### Detailed data flow (step-by-step)

1. Client sends HTTP request (e.g., `POST /api/auth/sign-up`).
2. Request enters Express; global middleware runs in order:
	 - `cors()` enforces allowed origins.
	 - `helmet()` sets secure headers.
	 - `express.json()` parses JSON body.
	 - `cookie-parser()` parses request cookies.
	 - `morgan()` logs the incoming request and pipes to Winston.
3. Router dispatch: `app.use('/api/auth', authRoutes)` forwards request to auth route handlers.
4. Controller (`signup`) validates the payload using Zod (`registerSchema.safeParse`).
5. Controller calls service (`createUser`) to hash the password and persist the user using Drizzle ORM.
6. On success, the controller issues a JWT and sets it as an `httpOnly` cookie (`res.cookie('token', token, { httpOnly, maxAge })`).
7. Controller returns HTTP response with user metadata (id, name, email, role).

### Explanation of each component
- `src/app.js`: central Express setup and registration of middleware and routes.
- `src/routes/*`: route definitions mapping paths to controllers.
- `src/controllers/*`: controllers handle request validation and orchestrate service calls.
- `src/services/*`: business logic and DB interactions; `auth.service.js` implements `createUser` and hashing helper.
- `src/models/*`: Drizzle table definitions (e.g., `users` table) used by services.
- `src/validations/*`: Zod schemas to validate input.
- `src/config/*`: configuration for DB, logger, and other environment-aware settings.
- `src/utils/*`: helper utilities such as error formatting.

This layout keeps controllers thin and testable while allowing services to be reused by other parts of the application.

### Database schema explanation

Primary table: `users`
- `id` (serial / UUID) — primary key
- `name` (varchar 255) — user display name
- `email` (varchar 255) — unique, user email
- `password_hash` (varchar/text) — bcrypt hash
- `role` (varchar) — 'user' or 'admin'
- `created_at` (timestamp)
- `updated_at` (timestamp)

Relations: single table for authentication. Extend with related tables (profiles, organizations, sessions, refresh tokens) as needed.

### Security architecture
- Passwords hashed with `bcrypt` before storage.
- JWTs signed with `JWT_SECRET` environment variable.
- JWT returned in an `httpOnly` cookie to protect against XSS-based token theft.
- `Helmet` sets secure HTTP headers (CSP, X-Frame-Options, etc.).
- `CORS` configured to restrict origins.
- Input validated with Zod to prevent malformed inputs.

### Logging & monitoring
- `winston` used for structured JSON logs and file transports; includes timestamps and service name.
- `morgan` integrated to log HTTP access entries; piped into `winston` so all logs are centralized.
- Optionally add monitoring (Sentry) or Log aggregation (Papertrail, Datadog) for production.

## 3. How the System Works (Step-by-Step Workflow)

### Request lifecycle

1. Client → HTTP request to Express server.
2. Request passes through middleware (CORS, Helmet, body parser, cookie-parser, morgan).
3. Route matching forwards to the appropriate route handler.
4. Controller validates input with Zod: if invalid, returns `400` with formatted validation errors.
5. Controller calls service functions for business logic (hashing, DB insert/search).
6. Service interacts with DB via Drizzle ORM and returns results or throws errors.
7. Controller handles service response, issues tokens/cookies as needed, and returns final HTTP response.

### Authentication flow (Sign-up)

1. `POST /api/auth/sign-up` with `{name,email,password,role}`.
2. Zod `registerSchema` validates the request and normalizes casing.
3. `auth.service.hashPassword` uses `bcrypt.hash(password, 10)` to produce `password_hash`.
4. `auth.service.createUser` inserts user into DB and returns the DB record.
5. Controller creates a JWT (signed with `JWT_SECRET`) containing user id/email/role.
6. Controller sets `res.cookie('token', token, { httpOnly: true, maxAge: ... })` and returns user metadata.

### Error handling flow
- Controllers catch errors and return appropriate status codes.
- Validation errors return `400` with details.
- Unhandled errors return `500` and are logged using `winston`.

### Logging flow
- `morgan` records an access log per request which is handed to `winston`.
- Application-level events (info/warn/error) written via `winston`.

### Background workers / Cron jobs
- None shipped by default. Add a worker or cron-based service for async jobs (email, cleanup, refresh token rotation).

## 4. Technologies Used (Explain Why)

- `express`: Minimal web framework widely used in Node.js ecosystems; simple middleware pattern and routing.
- `drizzle-orm`: Lightweight type-safe ORM for SQL with modern developer ergonomics and compatibility with Drizzle Kit migrations.
- `postgres / neon`: Reliable relational store with strong consistency; Neon provides a serverless managed Postgres.
- `dotenv`: Load environment variables from `.env` during local development.
- `cors`: Controls which origins can access the API; prevents cross-origin misuse.
- `cookie-parser`: Parses cookies on incoming requests; used for reading authentication cookies.
- `helmet`: Sets HTTP security headers to improve security posture.
- `morgan`: HTTP request logger that captures access logs.
- `winston`: Structured logging with multiple transports (console, files).
- `jsonwebtoken` (JWT): Stateles token format to sign and verify user sessions.
- `bcrypt`: Secure password hashing algorithm with configurable work factor.
- `zod`: Runtime schema validation with TypeScript-friendly ergonomics.
- `prettier` / `eslint`: Code quality and style enforcement tools.

Each tool is selected to balance security, performance, and developer ergonomics.

## 5. Features List

Current features
- Sign-up route with payload validation, hashed password storage, JWT issuance, and cookie delivery.
- DB integration using Drizzle ORM and a migrations workflow.
- Structured logging (`winston`) and HTTP access logs (`morgan`).
- Security defaults: `helmet`, `cors`, `httpOnly` cookies, input validation.
- ESLint/Prettier setup for consistent code style.

Planned / future improvements
- Sign-in, sign-out, refresh token rotation.
- Revocable refresh tokens persisted in DB.
- Password reset and email verification.
- Rate limiting and brute-force protection.
- Integration tests and CI pipeline with GitHub Actions.
- Dockerization for local development and deployment.

## 6. API Endpoints

All endpoints accept JSON and return JSON unless otherwise noted.

### Reference

| Route | Method | Description | Auth required? | Example request | Example response |
|---|---:|---|:---:|---|---|
| `/` | GET | Root/landing (smoke test) | No | N/A | `200 Hello, DevOps API is running!` |
| `/health` | GET | Health check with uptime | No | N/A | `{ "status":"OK", "timestamp": "...", "uptime": 123.45 }` |
| `/api/auth/sign-up` | POST | Register new user; returns created user and token cookie | No | `{ "name":"Admin", "email":"admin@...","password":"...","role":"user" }` | `201 { message: 'User created successfully', user: { id, name, email, role }, token }` |
| `/api/auth/sign-in` | POST | (Planned) Authenticate and issue token | No | `{ "email":"...", "password":"..." }` | `200 { user, token }` |
| `/api/auth/sign-out` | POST | (Planned) Clear cookie / end session | Yes | N/A | `200 { message: 'Signed out' }` |

Example `sign-up` request (curl):

```bash
curl -X POST http://localhost:3000/api/auth/sign-up \
	-H "Content-Type: application/json" \
	-d '{"name":"Admin","email":"admin@devlead.com","password":"admin123","role":"admin"}'
```

Example success response (201):

```json
{
	"message": "User created successfully",
	"user": {
		"id": "b1a2c3d4",
		"name": "Admin",
		"email": "admin@devlead.com",
		"role": "admin"
	},
	"token": "<jwt-token>"
}
```

The `Set-Cookie` header will include `token=<jwt>` with `HttpOnly` and `Max-Age` attributes.

## 7. Installation Guide

Follow these steps to run the project locally.

1. Clone the repository

```bash
git clone https://github.com/milindasandaru/devops_api.git
cd devops_api/devops_api
```

2. Install dependencies

```bash
npm install
```

3. Setup environment variables

Create a `.env` file (see Section 8) and populate the values.

4. Run migrations (Drizzle Kit)

```bash
npm run db:generate
# then review generated SQL and migrate using your migration workflow (drizzle-kit migrate)
npm run db:migrate
```

5. Start development server

```bash
npm run dev
```

6. Test endpoints with Thunder Client, curl or Postman.

Build / run production

```bash
npm run build # if you add a build step
npm start
```

## 8. Environment Variables (`.env`)

List of environment variables used by the project (placeholders):

- `DATABASE_URL` — Postgres connection URL (e.g., `postgres://user:pass@host:5432/dbname`)
- `JWT_SECRET` — Secret used to sign JWT tokens (keep this secret!)
- `NODE_ENV` — `development` or `production`
- `PORT` — Server port (default `3000`)

Create a `.env` locally with:

```
DATABASE_URL=postgres://user:password@localhost:5432/devops_api
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
PORT=3000
```

Do not commit `.env` to the repository. The project `.gitignore` is preconfigured to ignore `.env`.

## 9. Database Schema

`users` table (concise representation):

| Column | Type | Notes |
|---|---|---|
| id | serial / UUID | PK |
| name | varchar(255) | not null |
| email | varchar(255) | unique, not null |
| password_hash | text | bcrypt hash |
| role | varchar | default 'user' |
| created_at | timestamp | default now |
| updated_at | timestamp | default now |

Drizzle migration SQL files are generated under the `drizzle/` folder.

## 10. Folder Structure Tree

```
devops_api/
	devops_api/
	├─ .gitignore
	├─ package.json
	├─ drizzle.config.js
	├─ drizzle/                 # generated migrations
	├─ src/
	│  ├─ app.js                # Express app and middleware registration
	│  ├─ index.js              # dev/prod start script
	│  ├─ server.js             # HTTP server bootstrap
	│  ├─ config/
	│  │  ├─ logger.js         # Winston config
	│  │  └─ database.js       # Drizzle/DB config
	│  ├─ controllers/         # Request handlers
	│  ├─ services/            # Business logic + DB interactions
	│  ├─ models/              # Drizzle table definitions
	│  ├─ routes/              # Route definitions
	│  ├─ validations/         # Zod schemas
	│  ├─ utils/               # small helpers
	│  └─ middleware/          # middleware (auth, error handling)
	└─ README.md
```

Rationale: keep controllers thin and delegate DB and domain logic to services; validations are centralized.

## 11. Running Tests

No unit or integration test harness is included by default. Recommended test plan:

- Add `vitest` or `jest` for unit tests.
- Add `supertest` for integration tests against an in-memory or test DB.

Example (coming soon):

```bash
npm run test
```

## 12. CI/CD & Deployment

Currently the project does not include a GitHub Actions workflow in the repository. The `package.json` description contains a CI badge but the workflow files are not present locally.

Planned CI/CD steps:
- `lint` and `format:check`
- `db:generate` (migration generation) and `db:migrate` on protected branches
- Run unit and integration tests
- Build and deploy to cloud (Docker + image registry → Kubernetes or a container service)

If you want, I can add a recommended GitHub Actions workflow and a `Dockerfile` + `docker-compose.yml` for local development.

## 13. License

This project is provided under the MIT License.

---


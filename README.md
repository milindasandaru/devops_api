# devops_api

1. Project Overview

- A minimal Node.js REST API for user authentication and simple CRUD.
- Purpose: provide a secure, production-oriented starter for auth-backed services.
- Main features:
  - Sign-up (validation, bcrypt hashing, JWT cookie)
  - Basic user CRUD hooks and Drizzle migrations
  - Structured logging and HTTP access logs

2. Architecture Summary

- Backend: Node.js (ESM) + Express
- Database: PostgreSQL (Neon or managed Postgres)
- ORM: Drizzle ORM with Drizzle Kit for migrations
- Auth: JWT stored in an HttpOnly cookie; password hashing with bcrypt
- Key libraries: Express, Drizzle, jsonwebtoken, bcrypt, Helmet, Morgan, Winston
- Request flow (high-level): request → middleware (security, parsing, logging) → route → controller → service → DB → response

3. Features

- Authentication (sign-up, planned sign-in/sign-out)
- CRUD endpoints for user data (extendable)
- Validation with Zod
- Centralized error handling (responses + logs)
- Request and application logging (morgan → winston)
- Security headers via Helmet and CORS

4. Tech Stack

- Backend: Node.js 18+
- Database: PostgreSQL (Neon / managed)
- ORM: Drizzle ORM
- Logger: Winston + Morgan
- Deployment: Docker, Kubernetes (optional)

5. API Endpoints

| Method | Route              | Description                                            | Auth |
| ------ | ------------------ | ------------------------------------------------------ | ---: |
| GET    | /                  | Health / root smoke test                               |   No |
| GET    | /health            | Health check (uptime)                                  |   No |
| POST   | /api/auth/sign-up  | Create user; returns user metadata and sets JWT cookie |   No |
| POST   | /api/auth/sign-in  | (Planned) Authenticate and set JWT cookie              |   No |
| POST   | /api/auth/sign-out | (Planned) Clear authentication cookie                  |  Yes |

6. Installation & Setup

1. Clone repo:

```bash
git clone <repo_url>
cd devops_api/devops_api
```

2. Install deps:

```bash
npm ci
```

3. Configure `.env` (see Environment Variables)

4. Run migrations:

```bash
npm run db:generate
npm run db:migrate
```

5. Start server:

```bash
npm run dev
```

7. Environment Variables

- `DATABASE_URL` — Postgres connection string
- `JWT_SECRET` — JWT signing secret
- `NODE_ENV` — environment (development|production)
- `PORT` — server port (default 3000)
- `DOCKER_USER` / `DOCKER_PASS` — registry creds used by CI/CD

8. Folder Structure

```
src/
  app.js         # express app + middleware
  server.js      # http bootstrap
  routes/        # route definitions
  controllers/   # request handlers
  services/      # business logic + DB access
  models/        # Drizzle table defs
  validations/   # zod schemas
  config/        # logger, db config
```

9. Deployment (short)

- Build: `docker build -t <repo>:<tag> .`
- Run: `docker run -d -p 3000:3000 --env-file .env <repo>:<tag>`
- CI/CD: push to `main` triggers GitHub Actions to test, build, push image, and deploy (depending on configured target)
 
10. Docker & CI (summary)

This project includes helper scripts and CI automation to build and publish Docker images for development and production. Key points:

- Dev/prod helper scripts are available in `scripts/` and package.json (see `npm run` scripts) to start `docker-compose` setups.
- Example environment files are provided (`.env.development.example`, `.env.production.example`) — do not commit real secrets. Use CI secrets or a secret manager for production values.
- The CI workflow (`.github/workflows/docker-publish.yml`) builds and pushes images to GitHub Container Registry (`ghcr.io`). The workflow can be run manually and includes a safety check to ensure no `.env` files are baked into the final image.

For full details and commands see the `Docker & CI` section in the project docs or consult the workflow and scripts under `.github/workflows` and `scripts/`.


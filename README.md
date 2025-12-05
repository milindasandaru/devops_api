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
 
10. Docker & CI (what was added)

- Dev and Prod helper scripts:
  - `scripts/start-dev.sh` / `scripts/start-dev.ps1` — start development `docker-compose.dev.yml` (Neon local / Postgres + app).
  - `scripts/start-prod.sh` / `scripts/start-prod.ps1` — start production `docker-compose.prod.yml` in detached mode.

- Package.json scripts:
  - `npm run dev:docker` (Unix) / `npm run dev:docker:win` (PowerShell) — start local dev compose.
  - `npm run prod:docker` / `npm run prod:docker:win` — start production compose.

- Example env files (safe placeholders added):
  - `.env.development.example` — development placeholders (copy to `.env.development` for local use).
  - `.env.production.example` — production placeholders (DO NOT store real secrets in the repo).

- Git & secrets changes:
  - `logs/` and `*.log` are ignored in `.gitignore`. Existing log files were removed from the repo to avoid leaking runtime logs.
  - **Important:** Do NOT commit `.env.production` or any file that contains real secrets. Use a secrets manager or GitHub Actions secrets instead.

- Image publish workflow:
  - `.github/workflows/docker-publish.yml` builds and pushes Docker images to GitHub Container Registry (`ghcr.io`) on push to `main`/`development` or when tagging `v*`.
  - The workflow was extended with `workflow_dispatch` so you can manually run it from the Actions UI.
  - After pushing the image the workflow pulls it back and inspects the image for `.env` files; the job fails if any `.env` files are found inside the image (safety check).

11. How images & secrets work (short)

- The Docker image contains anything copied into it at build-time. Your `Dockerfile` runs `npm ci` during build so the final image contains your app code and production dependencies; target machines do not need to install packages.
- `.dockerignore` excludes `.env*` (present in this repo) so env files are not sent to Docker at build time — they won't be in the image unless explicitly copied.
- When CI builds and pushes an image to GHCR, the image does not include your git repo secrets if `.dockerignore` and Dockerfile are configured correctly. The CI workflow also checks images for `.env` to be safe.

12. Quick commands

- Build & run locally (optional):
```
docker build -t ghcr.io/<owner>/<repo>:localtest .
docker run --rm -e NODE_ENV=production -e DATABASE_URL="$DATABASE_URL" -p 3000:3000 ghcr.io/<owner>/<repo>:localtest
```

- Use CI to build & push (trigger via git):
```
git add .
git commit -m "build: trigger image build"
git push origin development
# or push a tag
git tag v1.0.0
git push origin v1.0.0
```

- Pull & run pushed image:
```
docker pull ghcr.io/<owner>/<repo>:latest
docker run --rm -e DATABASE_URL="$DATABASE_URL" -p 3000:3000 ghcr.io/<owner>/<repo>:latest
```

13. Security & next steps

- Rotate any secrets that were previously committed to the repo.
- Use GitHub Actions secrets, cloud secret managers, or your orchestrator's secret mechanism to inject production secrets at deploy/runtime.
- Consider adding an image vulnerability scan (Trivy) in the CI workflow — I can add this if you want.

If you'd like, I can also update `docker-compose.prod.yml` to reference the GHCR image instead of building locally, and add a README snippet showing how to make the image public or authenticate to pull it.

---

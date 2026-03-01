# SabkoNaukri - Job Portal

SabkoNaukri is a full-stack job marketplace built with Spring Boot and Next.js for multi-sector hiring (technology, operations, services, support, and more).

## Tech Stack

- Backend: Spring Boot 3.2, Java 21, MySQL, JWT, OAuth2, Flyway
- Frontend: Next.js 13.5, TypeScript, Tailwind CSS, shadcn/ui

## Prerequisites

- Java 21+
- Maven
- Node.js 18+
- MySQL 8+
- Docker + Docker Compose (for production deployment)

## Clone And Run Locally

### 1. Clone

```bash
git clone <your-repo-url>
cd sabkonaukri
```

### 2. Run Backend

```bash
cd backend
cp .env.example .env
```

Update `.env` with your local MySQL credentials and a JWT secret, then run:

```bash
mvn spring-boot:run
```

Backend URL: `http://localhost:8081`

### 3. Run Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:3000`

## Local Development

### Backend

1. Go to backend:
   ```bash
   cd backend
   ```
2. Copy env template:
   ```bash
   cp .env.example .env
   ```
3. Fill `.env` with local values (DB, JWT secret, OAuth, etc.).
4. Start backend:
   ```bash
   mvn spring-boot:run
   ```
   Backend runs at `http://localhost:8081`.

### Frontend

1. Go to frontend:
   ```bash
   cd frontend
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Start dev server:
   ```bash
   npm run dev
   ```
   Frontend runs at `http://localhost:3000`.

## Production Hardening (Implemented)

- Profile-based config:
  - `dev` defaults for local iteration
  - `prod` strict validation and secure flags
- CORS configurable via `CORS_ALLOWED_ORIGIN_PATTERNS` (no hardcoded localhost requirement)
- Seed data gated by `APP_SEED_ENABLED` (disabled in prod)
- OTP exposure in API response disabled in prod
- SMS OTP provider supports Twilio configuration
- Flyway migration enabled for schema management

## Production Deployment (Implemented)

This repository now includes production deployment assets:

- `docker-compose.prod.yml` (MySQL + backend + frontend + Nginx)
- `backend/Dockerfile`
- `frontend/Dockerfile`
- `deploy/nginx/default.conf`
- `deploy/.env.prod.example`
- `deploy/deploy-prod.sh`
- `deploy/stop-prod.sh`

### 1. Prepare production env file

From project root:

```bash
cp deploy/.env.prod.example deploy/.env.prod
```

Then edit `deploy/.env.prod` and set real values for:

- `PUBLIC_APP_URL` (your domain)
- `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`
- `JWT_SECRET` (strong random secret, min 32 chars)
- `CORS_ALLOWED_ORIGIN_PATTERNS` and `FRONTEND_URL` (your domain)
- Twilio values (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`) if using phone OTP

Google login is optional and disabled by default:

- `APP_AUTH_GOOGLE_ENABLED=false`
- Keep `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` as disabled placeholders unless you enable Google auth.

### 2. Deploy

```bash
./deploy/deploy-prod.sh
```

This builds and starts:

- MySQL
- Spring Boot backend (`prod` profile)
- Next.js frontend
- Nginx reverse proxy on port `80`

### 3. Verify

- App: `http://<your-server-ip-or-domain>`
- API docs: `http://<your-server-ip-or-domain>/swagger-ui/index.html`

### 4. Manage services

```bash
# View logs
docker compose --env-file deploy/.env.prod -f docker-compose.prod.yml logs -f

# Stop
./deploy/stop-prod.sh
```

## Deployment Checklist

Before deploying, ensure `deploy/.env.prod` is complete:

1. Database credentials: `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`
2. Strong `JWT_SECRET` (32+ chars)
3. Correct domain settings: `PUBLIC_APP_URL`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGIN_PATTERNS`
4. OTP SMS provider:
   - `APP_OTP_SMS_PROVIDER=TWILIO`
   - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`
5. Secure runtime flags:
   - `SPRING_PROFILES_ACTIVE=prod`
   - `APP_SEED_ENABLED=false`
   - `APP_OTP_EXPOSE_IN_RESPONSE=false`
   - `JPA_DDL_AUTO=validate`
6. If enabling Google auth: `APP_AUTH_GOOGLE_ENABLED=true` with valid Google credentials

## API Docs

Swagger UI:
`http://localhost:8081/swagger-ui/index.html`

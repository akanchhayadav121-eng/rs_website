# Environment Variables — RS Digital ERP

## 1. Overview

Environment variables are split across three services: **API**, **Web**, and **Shared Infrastructure**. Never commit `.env` files — use `.env.example` as reference.

---

## 2. API (`apps/api/.env`)

### Application

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | Yes | `development` | `development` \| `staging` \| `production` |
| `PORT` | No | `4000` | API server port |
| `API_PREFIX` | No | `api/v1` | Global route prefix |
| `APP_NAME` | No | `RS Digital ERP` | Application name for emails/logs |
| `APP_URL` | Yes | — | Frontend URL for email links |
| `API_URL` | Yes | — | Backend public URL |
| `CORS_ORIGINS` | Yes | — | Comma-separated allowed origins |

### Database

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | — | MySQL connection string |
| `DATABASE_POOL_MIN` | No | `2` | Min connection pool size |
| `DATABASE_POOL_MAX` | No | `10` | Max connection pool size |

```
DATABASE_URL="mysql://user:password@localhost:3306/rs_digital_erp"
```

### Authentication (JWT)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `JWT_ACCESS_SECRET` | Yes | — | Access token signing secret (min 32 chars) |
| `JWT_REFRESH_SECRET` | Yes | — | Refresh token signing secret (min 32 chars) |
| `JWT_ACCESS_EXPIRY` | No | `15m` | Access token lifetime |
| `JWT_REFRESH_EXPIRY` | No | `7d` | Refresh token lifetime |
| `BCRYPT_ROUNDS` | No | `12` | Password hash cost factor |

### Redis

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `REDIS_URL` | Yes | — | Redis connection URL |
| `REDIS_PREFIX` | No | `rsd:` | Key prefix for namespacing |

```
REDIS_URL="redis://localhost:6379"
```

### Cloudinary

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `CLOUDINARY_CLOUD_NAME` | Yes | — | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | — | API key |
| `CLOUDINARY_API_SECRET` | Yes | — | API secret |
| `CLOUDINARY_FOLDER` | No | `rs-digital` | Root upload folder |

### Email (Nodemailer)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SMTP_HOST` | Yes | — | SMTP server host |
| `SMTP_PORT` | No | `587` | SMTP port |
| `SMTP_SECURE` | No | `false` | Use TLS |
| `SMTP_USER` | Yes | — | SMTP username |
| `SMTP_PASS` | Yes | — | SMTP password |
| `SMTP_FROM_NAME` | No | `RS Digital Institute` | Sender display name |
| `SMTP_FROM_EMAIL` | Yes | — | Sender email address |

### Rate Limiting

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `THROTTLE_TTL` | No | `60000` | Rate limit window (ms) |
| `THROTTLE_LIMIT` | No | `100` | Max requests per window |
| `THROTTLE_AUTH_LIMIT` | No | `5` | Auth endpoint limit per window |

### Monitoring

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SENTRY_DSN` | No | — | Sentry error tracking DSN |
| `LOG_LEVEL` | No | `info` | `debug` \| `info` \| `warn` \| `error` |

### Super Admin Seed

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `SEED_ADMIN_EMAIL` | No | `admin@rsdigital.com` | Initial Super Admin email |
| `SEED_ADMIN_PASSWORD` | No | — | Initial password (change on first login) |

---

## 3. Web (`apps/web/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_APP_NAME` | No | `RS Digital ERP` | Display name |
| `NEXT_PUBLIC_APP_URL` | Yes | — | Frontend public URL |
| `NEXT_PUBLIC_API_URL` | Yes | — | Backend API URL |
| `NEXT_PUBLIC_SOCKET_URL` | Yes | — | Socket.io server URL |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Yes | — | For client-side upload widget |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Yes | — | Unsigned upload preset |

```
NEXT_PUBLIC_API_URL="http://localhost:4000/api/v1"
NEXT_PUBLIC_SOCKET_URL="http://localhost:4000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## 4. Docker Compose (Infrastructure)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `MYSQL_ROOT_PASSWORD` | Yes | — | MySQL root password |
| `MYSQL_DATABASE` | No | `rs_digital_erp` | Database name |
| `MYSQL_USER` | Yes | — | Application DB user |
| `MYSQL_PASSWORD` | Yes | — | Application DB password |
| `MYSQL_PORT` | No | `3306` | Exposed MySQL port |
| `REDIS_PORT` | No | `6379` | Exposed Redis port |

---

## 5. Environment Files

```
RS-Digital-ERP/
├── .env.example                 # Root reference (copy instructions)
├── apps/
│   ├── api/
│   │   ├── .env.example
│   │   └── .env                 # Git-ignored
│   └── web/
│       ├── .env.example
│       └── .env.local           # Git-ignored
└── docker/
    └── .env.example
```

### Setup Commands (Post-Approval)

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cp docker/.env.example docker/.env
```

---

## 6. Environment-Specific Values

| Variable | Development | Staging | Production |
|----------|------------|---------|------------|
| `NODE_ENV` | development | staging | production |
| `LOG_LEVEL` | debug | info | warn |
| `JWT_ACCESS_EXPIRY` | 1h | 15m | 15m |
| `CORS_ORIGINS` | localhost:3000 | staging URL | production URL |
| `SENTRY_DSN` | — | staging DSN | production DSN |
| `DATABASE_POOL_MAX` | 5 | 10 | 20 |

---

## 7. Secrets Management

| Environment | Method |
|-------------|--------|
| Local dev | `.env` files (git-ignored) |
| Staging/Production | Platform secrets (Docker secrets, AWS SSM, Vault) |
| CI/CD | GitHub Actions encrypted secrets |

**Never** store secrets in:
- Source code
- Git history
- Docker images
- Client-side env vars (except `NEXT_PUBLIC_*` non-secrets)

---

## 8. Validation at Startup

NestJS `ConfigModule` validates all required env vars at boot using Zod:

```
App starts → ConfigModule validates env schema → Missing/invalid → Process exits with clear error
```

This prevents runtime failures from misconfiguration.

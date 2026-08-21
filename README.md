# RS Digital Library & Computer Institute — Enterprise ERP

Production-grade Institute ERP platform with CMS-driven configuration, multi-role RBAC, and full operational modules.

**All development must follow the [Mandatory Development Rules](./docs/CODING-STANDARDS.md#1-mandatory-development-rules)** — production-ready, lightweight, secure, scalable, and maintainable.

## Repository Structure

```
RS-Digital-ERP/
├── apps/
│   ├── web/                 # Next.js frontend (App Router)
│   └── api/                 # NestJS backend
├── packages/
│   ├── shared/              # Shared types, Zod schemas, constants
│   ├── ui/                  # Shared Shadcn-based component library
│   └── config/              # ESLint, TypeScript, Tailwind presets
├── docs/                    # Architecture & planning documentation
├── docker/                  # Docker Compose, Dockerfiles
├── scripts/                 # DevOps & migration scripts
└── .github/                 # CI/CD workflows
```

## Tech Stack

| Layer        | Technology                          |
|-------------|--------------------------------------|
| Frontend    | Next.js, React, TypeScript, Tailwind, Shadcn UI, Framer Motion |
| Backend     | NestJS                               |
| Database    | MySQL + Prisma ORM                   |
| Auth        | JWT + Refresh Token + RBAC           |
| Storage     | Cloudinary                           |
| Email       | Nodemailer                           |
| PDF         | PDFKit                               |
| QR          | QRCode                               |
| Charts      | Chart.js                             |
| Real-time   | Socket.io                            |
| Cache       | Redis                                |
| Validation  | Zod                                  |

## Documentation Index

| Document | Description |
|----------|-------------|
| [Architecture Overview](./docs/ARCHITECTURE.md) | System design, monorepo layout, deployment |
| [Database Planning](./docs/DATABASE-PLANNING.md) | Prisma schema strategy, entity relationships |
| [API Architecture](./docs/API-ARCHITECTURE.md) | REST conventions, versioning, error handling |
| [Frontend Architecture](./docs/FRONTEND-ARCHITECTURE.md) | Layout system, components, dashboard structure |
| [Coding Standards](./docs/CODING-STANDARDS.md) | Naming, patterns, review checklist |
| [Environment Variables](./docs/ENVIRONMENT.md) | All required env vars per service |
| [Feature Roadmap](./docs/ROADMAP.md) | Phased delivery plan |

## Getting Started (After Module Approval)

Documentation and scaffolding will be generated phase-by-phase after architecture approval.

## License

Proprietary — RS Digital Library & Computer Institute

# Release Checklist Tool

A single-page web application for managing software release checklists. Track releases through predefined steps from code freeze to post-deploy verification.

## Tech Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 + Vite
- **Backend**: Express 5 + Prisma 7 + Bun runtime
- **Database**: PostgreSQL (Neon serverless)

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) (v1.0+)
- [Node.js](https://nodejs.org/) (v18+, for client build)
- PostgreSQL database (or a [Neon](https://neon.tech/) account)

### Setup

1. **Clone the repository**

```bash
git clone <repo-url>
cd release-checklist
```

2. **Server setup**

```bash
cd server
bun install
cp .env.example .env
# Edit .env with your DATABASE_URL
bunx prisma migrate deploy
bun start
```

The server runs on `http://localhost:3001`.

3. **Client setup**

```bash
cd client
npm install
npm run dev
```

The client runs on `http://localhost:5173` and proxies API requests to the server.

## API Endpoints

All endpoints are prefixed with `/api/releases`.

| Method  | Endpoint                          | Description                  | Body                                              |
|---------|-----------------------------------|------------------------------|---------------------------------------------------|
| GET     | `/api/releases`                   | List all releases            | -                                                 |
| POST    | `/api/releases`                   | Create a new release         | `{ name, dueDate, additionalInfo? }`              |
| PATCH   | `/api/releases/:id`               | Update release info          | `{ additionalInfo }`                              |
| DELETE  | `/api/releases/:id`               | Delete a release             | -                                                 |
| PATCH   | `/api/releases/:id/steps/:stepKey`| Toggle a step's completion   | `{ completed: boolean }`                          |

### Response Format

All responses follow the shape:

```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```

### Release Status (computed, not stored)

| Condition                 | Status    |
|---------------------------|-----------|
| No steps completed        | `planned` |
| Some steps completed      | `ongoing` |
| All steps completed       | `done`    |

### Predefined Steps

| Key                  | Label                      |
|----------------------|----------------------------|
| `code_freeze`        | Code Freeze                |
| `run_tests`          | Run Tests                  |
| `update_changelog`   | Update Changelog           |
| `build_artifacts`    | Build Artifacts            |
| `deploy_staging`     | Deploy to Staging          |
| `qa_signoff`         | QA Sign-off                |
| `deploy_production`  | Deploy to Production       |
| `post_deploy_check`  | Post-deploy Verification   |

## Database Schema

### `releases` table

| Column          | Type         | Constraints                |
|-----------------|--------------|----------------------------|
| `id`            | SERIAL       | Primary Key                |
| `name`          | VARCHAR      | NOT NULL                   |
| `due_date`      | TIMESTAMP    | NOT NULL                   |
| `additional_info`| TEXT        | DEFAULT ''                 |
| `created_at`    | TIMESTAMP    | DEFAULT now()              |

### `release_steps` table

| Column       | Type     | Constraints                                  |
|--------------|----------|----------------------------------------------|
| `id`         | SERIAL   | Primary Key                                  |
| `release_id` | INTEGER  | FK -> releases(id) ON DELETE CASCADE         |
| `step_key`   | VARCHAR  | NOT NULL                                     |
| `completed`  | BOOLEAN  | DEFAULT false                                |

**Unique constraint**: `(release_id, step_key)`

## Docker

```bash
docker-compose up --build
```

This starts the server, client, and a PostgreSQL database. The app is available at `http://localhost:3000`.

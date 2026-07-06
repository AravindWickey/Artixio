## Quick Start (< 5 minutes)

### Prerequisites

- **Node.js** ≥ 18
- **PostgreSQL** ≥ 14 (running locally)


### Option B: With Local PostgreSQL

```bash
# 1. Clone and enter the project
git clone <repo-url> && cd Artixio

# 2. Create the database
psql -U postgres -c "CREATE DATABASE regulatory_triage;"

# 3. Configure environment
cp server/.env.example server/.env
# Edit server/.env — set your PostgreSQL password

# 4. Install dependencies
npm run install:all

# 5. Set up the database
npm run db:setup

# 6. Start the application
npm run dev
```

The app will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/api/health



# Artixio — Regulatory Intelligence Triage Pipeline

A full-stack decision-layer application for regulatory compliance officers to view, triage, and manage simulated regulatory updates.

![Tech Stack](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat&logo=prisma&logoColor=white)

## Tech Stack

| Layer       | Technology                                    |
| ----------- | --------------------------------------------- |
| Database    | PostgreSQL 16+                                |
| ORM         | Prisma                                        |
| Backend     | Node.js + Express + TypeScript                |
| Frontend    | Vite + React + TypeScript                     |
| Data Table  | TanStack Table v8                             |
| Server State| TanStack Query v5                             |
| Validation  | Zod                                           |
| Styling     | TailwindCSS v4                                |

---



---

## Database Schema

```
┌─────────────────────────┐      ┌─────────────────────────────┐
│  regulatory_authorities │      │     compliance_directives    │
├─────────────────────────┤      ├─────────────────────────────┤
│ id (UUID, PK)           │──┐   │ id (UUID, PK)               │
│ name                    │  │   │ authority_id (FK)  ◄────────│──┐
│ abbreviation (UNIQUE)   │  └──►│ reference_number             │  │
│ country                 │      │ title                        │  │
│ region                  │      │ description                  │  │
│ jurisdiction_code       │      │ category (ENUM)              │  │
│ contact_email           │      │ severity (ENUM)              │  │
│ website_url             │      │ issued_date                  │  │
│ created_at              │      │ effective_date               │  │
│ updated_at              │      │ expiration_date              │  │
└─────────────────────────┘      │ status (ENUM)               │  │
                                 │ document_url                 │  │
                                 │ created_at                   │  │
                                 │ updated_at                   │  │
                                 └─────────────────────────────┘  │
                                        │                          │
                                        │ 1:N                      │
                                        ▼                          │
                                 ┌─────────────────────────────┐  │
                                 │       action_items           │  │
                                 ├─────────────────────────────┤  │
                                 │ id (UUID, PK)               │  │
                                 │ directive_id (FK)  ◄────────│──┘
                                 │ title                        │
                                 │ description                  │
                                 │ priority (ENUM)              │
                                 │ status (ENUM)                │
                                 │ assignee                     │
                                 │ due_date                     │
                                 │ completed_date               │
                                 │ resolution_notes             │
                                 │ flagged (BOOLEAN)            │
                                 │ flag_reason                  │
                                 │ created_at                   │
                                 │ updated_at                   │
                                 └─────────────────────────────┘
                                        │
                                        │ tracked by
                                        ▼
                                 ┌─────────────────────────────┐
                                 │       audit_logs             │
                                 ├─────────────────────────────┤
                                 │ id (UUID, PK)               │
                                 │ entity_type                  │
                                 │ entity_id (INDEX)            │
                                 │ action                       │
                                 │ field                        │
                                 │ old_value                    │
                                 │ new_value                    │
                                 │ performed_by                 │
                                 │ timestamp                    │
                                 └─────────────────────────────┘
```

### Schema Design Rationale

1. **RegulatoryAuthority** — The origin entity. Groups directives by the regulatory body that issued them (FDA, EMA, CDSCO, etc.). Includes metadata like jurisdiction codes and contact information that a compliance team would reference.

2. **ComplianceDirective** — The core document. Represents a regulatory update, guidance, or rule. Each directive belongs to exactly one authority. Uses PostgreSQL enums for `category`, `severity`, and `status` to enforce data integrity at the database level.

3. **ActionItem** — The triage unit. What a compliance officer actually *does* in response to a directive. Multiple action items per directive. Includes a `flagged`/`flagReason` system that the backend uses to mark data quality issues, surfacing them in the UI.

4. **AuditLog** — Immutable change history. Every status change, assignee update, or note edit creates an audit log entry. Critical for regulated industries where traceability is a legal requirement. Uses a polymorphic pattern (`entityType` + `entityId`) to track any entity.

### Key Design Decisions

- **UUIDs** over auto-increment — standard in regulated data systems for cross-system portability
- **snake_case** table/column names with camelCase Prisma mapping — PostgreSQL convention
- **Nullable dates** — real regulatory data often has missing deadlines; the system flags these
- **PostgreSQL enums** — prevents invalid data at the database level, not just application level
- **Composite index** on `(entity_type, entity_id)` for audit log — efficient lookups

---

## Edge Cases (Messy Data)

The seed script intentionally generates the following data quality issues:

| Edge Case               | What We Seed                                             | How the System Handles It              |
| ----------------------- | -------------------------------------------------------- | -------------------------------------- |
| Missing effective date  | `effectiveDate: null`                                     | Flagged as `MISSING_DATES` (WARNING)   |
| Date conflict           | Expiration date **before** effective date                 | Flagged as `DATE_CONFLICT` (ERROR)     |
| Status mismatch         | Directive `WITHDRAWN`, action item `IN_PROGRESS`          | Flagged as `STATUS_MISMATCH` (ERROR)   |
| Malformed text          | HTML tags, excessive whitespace, unicode artifacts         | Sanitized on read; raw stored in DB    |
| Unassigned critical     | `priority: CRITICAL` with `assignee: null`                | Flagged as `UNASSIGNED_CRITICAL` (ERROR)|
| Potential duplicate     | Two directives with near-identical titles from same authority | Detected by normalization             |
| Future completion       | `completedDate` set to a future date                     | Flagged as `FUTURE_COMPLETION` (ERROR) |
| Overdue items           | Past `dueDate`, status still `PENDING`                   | Flagged as `OVERDUE` (WARNING)         |

All flags are visible in the UI with distinct visual indicators (red/amber dots, quality badges) and detailed tooltips explaining each issue.

---

## API Endpoints

| Method  | Path                         | Purpose                            |
| ------- | ---------------------------- | ---------------------------------- |
| `GET`   | `/api/health`                | Health check                       |
| `GET`   | `/api/authorities`           | List all regulatory authorities    |
| `GET`   | `/api/authorities/:id`       | Single authority with directives   |
| `GET`   | `/api/directives`            | Paginated, filtered directive list |
| `GET`   | `/api/directives/:id`        | Single directive with action items |
| `GET`   | `/api/action-items`          | Paginated, filtered action items   |
| `GET`   | `/api/action-items/:id`      | Single action item with full detail|
| `PATCH` | `/api/action-items/:id/status` | Update status (with audit trail) |
| `PATCH` | `/api/action-items/:id`      | Update assignee, notes, etc.       |
| `GET`   | `/api/audit-log`             | Audit trail for any entity         |
| `GET`   | `/api/stats`                 | Aggregated dashboard counts        |

### Query Parameters

```
GET /api/action-items?status=PENDING,IN_PROGRESS&priority=CRITICAL&flagged=true&search=keyword&sortBy=dueDate&sortOrder=asc&page=1&pageSize=25
```

---

## Project Structure

```
Artixio/
├── client/                      # Vite + React + TypeScript
│   ├── src/
│   │   ├── api/client.ts        # Axios API client
│   │   ├── components/          # React components
│   │   │   ├── Header.tsx       # Brand bar + stats
│   │   │   ├── FilterSidebar.tsx# Filter controls
│   │   │   ├── DataTable.tsx    # TanStack Table
│   │   │   └── DetailPanel.tsx  # Slide-in detail view
│   │   ├── hooks/               # TanStack Query hooks
│   │   ├── types/index.ts       # TypeScript types
│   │   └── index.css            # TailwindCSS v4 + Artixio theme
│   └── vite.config.ts
├── server/                      # Express + Prisma + TypeScript
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema
│   │   └── seed.ts              # Mock data with edge cases
│   ├── src/
│   │   ├── index.ts             # Express entry point
│   │   ├── routes/              # REST endpoints
│   │   ├── services/            # Data quality + sanitization
│   │   ├── middleware/          # Validation + error handling
│   │   ├── schemas/             # Zod validation schemas
│   │   └── lib/prisma.ts        # Prisma client singleton
│   └── .env
├── docker-compose.yml           # PostgreSQL container
├── package.json                 # Root scripts
└── README.md
```

---

## Available Scripts

| Command               | Description                            |
| --------------------- | -------------------------------------- |
| `npm run dev`         | Start both backend and frontend        |
| `npm run dev:server`  | Start backend only                     |
| `npm run dev:client`  | Start frontend only                    |
| `npm run install:all` | Install all dependencies               |
| `npm run db:generate` | Generate Prisma client                 |
| `npm run db:push`     | Push schema to database                |
| `npm run db:seed`     | Seed database with mock data           |
| `npm run db:setup`    | Full DB setup (generate + push + seed) |

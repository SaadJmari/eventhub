# EventHub

Web application for managing events, participants and registrations, with a statistics dashboard.

**Stack:** PostgreSQL, Express, React (Vite), Node.js (PERN), JWT auth, Zod validation, Tailwind CSS.

## Features

- JWT authentication with roles: `admin` (full access, users management) and `staff` (events, participants, registrations)
- Events: create, edit, publish (`draft` → `published`), cancel, list with filters, details
- Participants: CRUD and search by name or email
- Registrations: many-to-many between events and participants, status management
- Dashboard: total events, published events, today's registrations, top 5 fullest events

## Business rules

1. A participant cannot be registered to an unpublished event.
2. A participant cannot register twice to the same event (`UNIQUE (event_id, participant_id)`).
3. An event cannot exceed `maxParticipants` (cancelled registrations are not counted).
4. When an event is cancelled, all its registrations become `cancelled`.

## Project structure
## Project structure

```
.
├── backend/            Express API
│   └── src/
│       ├── config/     database pool
│       ├── middleware/ auth, validation, error handling
│       ├── routes/     auth, users, events, participants, registrations, dashboard
│       ├── schemas/    Zod schemas
│       ├── migrate.js  runs db/schema.sql
│       ├── seed.js     test data
│       └── server.js
├── frontend/           React + Vite app
├── db/
│   ├── schema.sql      tables, constraints, indexes
│   └── ERD.md          entity relationship diagram
└── docker-compose.yml
```

## Prerequisites

- Docker and Docker Compose (option A), or
- Node.js 20+ and PostgreSQL 15+ (option B)

## Environment variables

### Backend (`backend/.env`)

| Variable         | Example                                                  |
| ---------------- | -------------------------------------------------------- |
| `PORT`           | `5000`                                                   |
| `DATABASE_URL`   | `postgresql://postgres:postgres@localhost:5432/eventhub` |
| `JWT_SECRET`     | `change_me`                                              |
| `JWT_EXPIRES_IN` | `1d`                                                     |
| `CLIENT_URL`     | `http://localhost:5173`                                  |

### Frontend (`frontend/.env`)

| Variable       | Example                     |
| -------------- | --------------------------- |
| `VITE_API_URL` | `http://localhost:5000/api` |

Copy the examples before running locally:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

## Option A: Run with Docker

Create the backend env file first:

```bash
cp backend/.env.example backend/.env
```

Set a random `JWT_SECRET` in `backend/.env`:

```bash
openssl rand -hex 48
```

Then start the stack:

```bash
docker compose up --build
```

In a second terminal, load the test data:

```bash
docker compose exec backend npm run seed
```

- App: http://localhost:5173
- API: http://localhost:5000/api
- PostgreSQL (host access): `localhost:5433`

The schema is created automatically from `db/schema.sql` on the first start.

Useful commands:

```bash
docker compose up -d          # run in background
docker compose logs -f backend
docker compose down           # stop
docker compose down -v        # stop and delete the database volume
```

## Option B: Run locally

### 1. Database

```bash
sudo service postgresql start
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"
sudo -u postgres psql -c "CREATE DATABASE eventhub;"
```

### 2. Backend

```bash
cd backend
npm install
npm run migrate
npm run seed
npm run dev
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Backend scripts

| Command           | Description                       |
| ----------------- | --------------------------------- |
| `npm run dev`     | Start the API with nodemon        |
| `npm start`       | Start the API                     |
| `npm run migrate` | Create tables from `db/schema.sql` (drops existing tables) |
| `npm run seed`    | Reset and fill the database with test data |

## Test accounts

| Role  | Email                | Password       |
| ----- | -------------------- | -------------- |
| admin | admin@eventhub.com   | `Password123!` |
| staff | staff@eventhub.com   | `Password123!` |

Seed data: 2 users, 5 events (draft / published / cancelled), 10 participants, 20 registrations with different statuses.

## API

All routes except `POST /api/auth/login` require `Authorization: Bearer <token>`.

### Auth

| Method | Route             | Description          |
| ------ | ----------------- | -------------------- |
| POST   | `/api/auth/login` | Login, returns a JWT |
| GET    | `/api/auth/me`    | Current user         |

### Events (admin, staff)

| Method | Route                      | Description                                    |
| ------ | -------------------------- | ---------------------------------------------- |
| POST   | `/api/events`              | Create an event (draft)                        |
| GET    | `/api/events?status=&date=`| List with filters (`page`, `limit` supported)  |
| GET    | `/api/events/:id`          | Event details                                  |
| PUT    | `/api/events/:id`          | Update an event                                |
| PATCH  | `/api/events/:id/status`   | Change status (`published`, `cancelled`)       |

### Participants (admin, staff)

| Method | Route                          | Description                    |
| ------ | ------------------------------ | ------------------------------ |
| POST   | `/api/participants`            | Create                         |
| GET    | `/api/participants?search=`    | List, search by name or email  |
| GET    | `/api/participants/:id`        | Details                        |
| PUT    | `/api/participants/:id`        | Update                         |
| DELETE | `/api/participants/:id`        | Delete                         |

### Registrations (admin, staff)

| Method | Route                                         | Description                          |
| ------ | --------------------------------------------- | ------------------------------------ |
| POST   | `/api/registrations`                          | Register a participant to an event   |
| GET    | `/api/registrations?eventId=&status=`         | List (`page`, `limit` supported)     |
| PATCH  | `/api/registrations/:id/status`               | `pending`, `confirmed`, `cancelled`  |

### Dashboard (admin, staff)

| Method | Route            | Description |
| ------ | ---------------- | ----------- |
| GET    | `/api/dashboard` | Statistics  |

### Users (admin only)

| Method | Route            | Description |
| ------ | ---------------- | ----------- |
| GET    | `/api/users`     | List        |
| POST   | `/api/users`     | Create      |
| PUT    | `/api/users/:id` | Update      |
| DELETE | `/api/users/:id` | Delete      |

### Error codes

| Code | Meaning                                              |
| ---- | ---------------------------------------------------- |
| 400  | Validation error or business rule violation          |
| 401  | Missing or invalid token, wrong credentials          |
| 403  | Insufficient role                                    |
| 404  | Resource not found                                   |
| 409  | Duplicate value (email, registration)                |
| 500  | Server error                                         |

## Database design

See [`db/schema.sql`](db/schema.sql) and [`db/ERD.md`](db/ERD.md).

**Tables:** `users`, `events`, `participants`, `registrations`.

**Constraints:**
- UUID primary keys
- `users.email` and `participants.email` are `UNIQUE`
- `registrations (event_id, participant_id)` is `UNIQUE`
- `events.max_participants` has `CHECK (max_participants > 0)`
- Foreign keys with `ON DELETE CASCADE` on registrations

**Indexes:** event status, event date, event creator, participant name (lowercase), registrations by `(event_id, status)`, participant and creation date.

**Concurrency:** registration creation locks the event row (`SELECT ... FOR UPDATE`) inside a transaction, so the capacity limit holds under simultaneous requests.

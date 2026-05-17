# Mini Service Request Board

Full-stack assessment for **GlobalTNA** — Full-Stack Developer Intern.

A small web app where homeowners post service requests (e.g. *"Need a plumber for a leaking kitchen tap in Glasgow"*) and tradespeople browse open jobs, view details, and update their status.

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MongoDB (Atlas or local) via Mongoose
- **Auth**: JWT (jsonwebtoken + bcryptjs)
- **Validation**: Zod (backend) + native HTML/JS (frontend)

## Project Structure

```
service-board/
├── backend/      # Express API (port 4000)
└── frontend/     # Next.js app (port 3000)
```

## Prerequisites

- Node.js 18+
- A MongoDB connection string (Atlas free tier `)

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env       # edit MONGO_URI and JWT_SECRET
npm install
npm run seed               # optional: inserts demo user + 8 sample jobs
npm run dev                # http://localhost:4000
```

**Environment variables** (`backend/.env`):

| Var              | Example                                              |
|------------------|------------------------------------------------------|
| `MONGO_URI`      | `mongodb://localhost:27017/serviceboard`             |
| `PORT`           | `4000`                                               |
| `CORS_ORIGIN`    | `http://localhost:3000`                              |
| `JWT_SECRET`     | a long random string (required)                      |
| `JWT_EXPIRES_IN` | `7d` (default)                                       |

After seeding you can log in with:
- **Email:** `demo@example.com`
- **Password:** `password123`

### 2. Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                # http://localhost:3000
```

| Var                    | Example                       |
|------------------------|-------------------------------|
| `NEXT_PUBLIC_API_URL`  | `http://localhost:4000/api`   |

## Authentication Model

JWT bearer tokens (HS256), 7-day default expiry, signed with `JWT_SECRET`. Passwords are hashed with bcrypt (10 rounds). The frontend stores the token in `localStorage` and sends it as `Authorization: Bearer <token>` on every mutating request.

| Endpoint              | Access                                  |
|-----------------------|-----------------------------------------|
| `GET /api/jobs`       | Public — anyone can browse              |
| `GET /api/jobs/:id`   | Public                                  |
| `POST /api/jobs`      | Authenticated users only                |
| `PATCH /api/jobs/:id` | Authenticated users only (status only)  |
| `DELETE /api/jobs/:id`| Authenticated **and** the original poster |

Unauthenticated mutations return `401`. Non-owner deletes return `403`.

## API Reference

Base URL: `http://localhost:4000/api`

### Auth

| Method | Path             | Body                              | Returns                      |
|--------|------------------|-----------------------------------|------------------------------|
| POST   | `/auth/register` | `{ email, password, name? }`      | `{ token, user }`            |
| POST   | `/auth/login`    | `{ email, password }`             | `{ token, user }`            |
| GET    | `/auth/me`       | — (requires `Authorization`)      | `{ id, email, name }`        |

### Jobs

| Method | Path             | Auth     | Description                                          |
|--------|------------------|----------|------------------------------------------------------|
| GET    | `/jobs`          | Public   | List jobs. Filters: `?category=&status=&q=`         |
| GET    | `/jobs/:id`      | Public   | Fetch single job                                     |
| POST   | `/jobs`          | Required | Create job                                           |
| PATCH  | `/jobs/:id`      | Required | Update status only                                   |
| DELETE | `/jobs/:id`      | Required + owner | Delete job                                  |

Validation errors return `400 { error, details }`. Missing resources return `404 { error: "Not found" }`.

### Example: protected request

```bash
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@example.com","password":"password123"}' | jq -r .token)

curl -X POST http://localhost:4000/api/jobs \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Test","description":"hello","category":"Plumbing"}'
```

## Screens

1. **Home (`/`)** — list of jobs, category filter + search (public).
2. **Sign in (`/login`)** / **Sign up (`/register`)**
3. **New (`/jobs/new`)** — protected, redirects to `/login` if not signed in.
4. **Detail (`/jobs/[id]`)** — public view; signed-in users get the status dropdown; only the owner sees Delete.

## Bonus Features Implemented

- ✅ JWT-based auth (register, login, protected POST/PATCH/DELETE)
- ✅ Ownership check on delete
- ✅ Keyword search across title + description (`?q=...`)
- ✅ Seed script with demo user

## License

MIT

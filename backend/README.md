# Event Ticket Booking API

RESTful backend for an event ticket booking system, built with **Node.js + TypeScript + Express 5 + MongoDB (Mongoose)**.

## Requirements

- Node.js 20+
- A MongoDB database (local `mongod`, Docker, or Atlas)

## Setup

```bash
npm install
cp .env.example .env   # then edit the values
npm run dev            # tsx watch, restarts on change
```

Production build:

```bash
npm run build
npm start
```

Tests (uses an in-memory MongoDB, never your real database):

```bash
npm test
```

## Environment variables

| Variable       | Description                                      |
| -------------- | ------------------------------------------------ |
| `PORT`         | HTTP port (default `3000`)                       |
| `MONGODB_URI`  | MongoDB connection string (required)             |
| `JWT_SECRET`   | Secret used to sign JWTs (defaults to a dev value, set this in production) |

## Authentication

Passwords are hashed with bcrypt. Logging in or registering returns a JWT; send it on protected routes as:

```
Authorization: Bearer <token>
```

Register accepts an optional `role` of `"user"` or `"admin"` so a fresh database can be bootstrapped with an admin account. In a real deployment, admin creation should be an out-of-band/admin-only operation.

## API

### Auth

| Method | Path                 | Access | Body                            |
| ------ | -------------------- | ------ | ------------------------------- |
| POST   | `/api/auth/register` | Public | `{ name, email, password, role? }` |
| POST   | `/api/auth/login`    | Public | `{ email, password }`           |
| GET    | `/api/auth/me`       | User   | –                               |

### Events

| Method | Path                            | Access | Body / Notes |
| ------ | ------------------------------- | ------ | ------------ |
| GET    | `/api/events`                   | User   | Upcoming events only, sorted by date |
| GET    | `/api/events/search`            | User   | See query parameters below |
| POST   | `/api/events`                   | Admin  | `{ code, name, venue, category, date, price, seatsAvailable }` |
| PUT    | `/api/events/:id`               | Admin  | Any subset of the create fields |
| DELETE | `/api/events/:id`               | Admin  | Also removes the event's bookings |
| POST   | `/api/events/:id/book`          | User   | `{ tickets }` |
| POST   | `/api/events/:id/add-seats`     | Admin  | `{ seats }` |

Event codes are normalized to uppercase and must be unique; duplicates are rejected with `409`.

Search query parameters (all optional, combined with AND):

- `name` (or `q`) – case-insensitive partial match
- `venue` – case-insensitive partial match
- `category` – case-insensitive exact match
- `dateFrom` (aliases `from`, `startDate`) / `dateTo` (aliases `to`, `endDate`) – ISO dates
- `minPrice` (alias `min`) / `maxPrice` (alias `max`)

Search only returns upcoming events.

### Bookings

| Method | Path                       | Access | Notes |
| ------ | -------------------------- | ------ | ----- |
| GET    | `/api/bookings/me`         | User   | Logged-in user's bookings, newest first, with populated event |
| POST   | `/api/bookings/:id/cancel` | User   | Only the booking's owner, before the event starts |

## Business rules

- `tickets` must be a whole number ≥ 1 and cannot exceed seats available. Invalid requests return `400` and seats are unchanged.
- Events that have already started cannot be booked or cancelled.
- Seats are reserved with an atomic MongoDB `findOneAndUpdate`, so concurrent bookings cannot oversell.
- A booking stores the user, event, ticket count, total price (price at booking time × tickets), booking timestamp, and status (`confirmed` / `cancelled`).
- Cancelling flips the status once (double-cancel returns `400`) and returns the tickets to the event's seats.
- Only admins can create/update/delete events and add seats.

## Error format

Errors return a JSON body with a `message`, e.g.:

```json
{ "message": "Not enough seats available. Only 3 seat(s) left" }
```

Status codes: `400` validation/business rule, `401` missing/invalid token or credentials, `403` insufficient role/ownership, `404` not found, `409` duplicate code/email, `500` unexpected error.

## My AI Usage

**Tool used:** DeepSeek V4.1 Flash Free via OpenCode (an AI coding agent), with me
directing the work and reviewing every change before it was kept.

**How I used it:**

- Used it as a pair programmer to scaffold the Express/Mongoose project, define the
  `User`, `Event` and `Booking` models, and wire the route modules together.
- Asked it to draft the JWT + bcrypt auth flow and the role-based middleware, then
  reviewed token handling and password hashing before accepting it.
- Used it to reason about booking races, which led to the atomic `findOneAndUpdate`
  seat reservation and the conditional update that prevents double-cancels.
- Had it generate the Vitest + Supertest integration suite backed by
  `mongodb-memory-server`, covering auth, event CRUD/search, booking limits and
  cancellation rules.
- Used it to debug TypeScript/Mongoose 9 issues: `QueryFilter` typing, Express 5
  param types, `returnDocument: "after"` deprecations and duplicate schema indexes.
- Used it to draft the API documentation and the commit messages in this repository.

**Reflection:** AI dramatically sped up the boilerplate and let me spend more time on
business rules and edge cases. It was not "set and forget": the first pass included
deprecated Mongoose options and duplicate indexes, which I only caught from compiler
output and test warnings. Writing and running the tests was what made the generated
code trustworthy. Going forward I would keep using AI for scaffolding and test
generation, but still review security-sensitive code (auth, ownership checks, seat
accounting) manually.

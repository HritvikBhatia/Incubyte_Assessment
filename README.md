# Encore — Event Ticket Booking System

A full-stack event ticketing app: a REST API (Node.js + TypeScript + Express + MongoDB)
and a responsive React + Tailwind frontend.

```
assign/
├── backend/   Express 5 API, MongoDB models, JWT auth, Vitest suite
└── frontend/  React 19 + Vite + Tailwind CSS 4 single-page app
```

## Features

**Backend**

- JWT authentication (register/login) with bcrypt password hashing
- Role-based access (`user` / `admin`)
- Event CRUD with unique event codes, categories, dates, prices and seat counts
- Search by name, venue, category, date range and price range
- Atomic ticket booking (no overselling), seat top-ups for admins
- Bookings with price snapshots; owner-only cancellation that returns seats
- Business rules: whole-number tickets, no past events, no double-cancel

**Frontend**

- Register/login with validation and role selection (demo admin bootstrap)
- Upcoming-events dashboard with live search and filters
- Ticket booking modal with quantity stepper and live total
- "My bookings" page with cancellation for eligible bookings
- Admin dashboard to create, edit, delete events and add seats
- Fully responsive, dark glassmorphism UI with toasts and confirm dialogs

## Quick start

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env    # set MONGODB_URI and JWT_SECRET
npm run dev             # http://localhost:3000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env    # VITE_API_URL defaults to http://localhost:3000/api
npm run dev             # http://localhost:5173
```

Create an account from the register form (choose **Admin** to see the management UI),
then add a few events and start booking.

### Tests

```bash
cd backend && npm test
```

The API suite uses `mongodb-memory-server`, so it never touches your real database.
See [`backend/README.md`](backend/README.md) for the full API reference.

## Tech stack

React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7 · Express 5, Mongoose 9,
JWT, bcrypt, Vitest, Supertest, mongodb-memory-server.

## My AI Usage

**Tool used:** DeepSeek V4.1 Flash Free via OpenCode (an AI coding agent), with me
directing the work and reviewing every change before it was kept.

**How I used it:**

- Used it as a pair programmer to scaffold both apps: the Express/Mongoose API and the
  React/Vite/Tailwind frontend, including routing, auth context and the API client.
- Asked it to draft the JWT + bcrypt auth flow and role-based middleware, then reviewed
  token handling and password hashing before accepting it.
- Used it to reason about booking races, which led to the atomic `findOneAndUpdate`
  seat reservation and the conditional update that prevents double-cancels.
- Had it generate the Vitest + Supertest integration suite backed by
  `mongodb-memory-server`, covering auth, event CRUD/search, booking limits and
  cancellation rules.
- Used it to debug TypeScript/Mongoose 9 issues (`QueryFilter` typing, Express 5 param
  types, `returnDocument: "after"` deprecations, duplicate schema indexes).
- Used it to design and build the UI, then verified the flows with headless Chrome
  screenshots across desktop and mobile viewports.
- Used it to draft the documentation and the commit messages in this repository.

**Reflection:** AI dramatically sped up the boilerplate and let me spend more time on
business rules, state handling and UI polish. It was not "set and forget": the first
pass included deprecated Mongoose options, duplicate indexes and a missing favicon,
which I caught from compiler output, tests and browser console logs. Writing and
running tests — plus actually clicking through the UI — was what made the generated
code trustworthy. Going forward I would keep using AI for scaffolding and test
generation, but still review security-sensitive code (auth, ownership checks, seat
accounting) manually.

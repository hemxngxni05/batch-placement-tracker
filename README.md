# Batch Placement Tracker

A full-stack campus placement portal with role-based access control (RBAC), automated eligibility checks, a round-by-round hiring pipeline, and live placement analytics.

## Live Demo
* **Frontend:** https://batch-placement-tracker.vercel.app
* **Backend API:** https://batch-placement-tracker.onrender.com

### Demo Credentials
* **Student:** `student@college.edu` / `password123`
* **Admin:** `admin@college.edu` / `password123`

## Problem & Solution
Managing batch placement drives across spreadsheets makes eligibility checks error-prone and leaves students guessing about application statuses. This portal centralises drives, enforces branch and CGPA cutoffs server-side, prevents duplicate applications, and computes live batch metrics directly in the database.

## Tech Stack
* **Frontend:** React (Vite), Axios, Recharts
* **Backend:** Node.js, Express.js, JWT, bcryptjs
* **Database:** MongoDB Atlas with Mongoose

## Core Features
* **Auth & RBAC:** JWT login/registration with hashed passwords (`bcryptjs`) and middleware protecting student vs. admin routes (`401` vs. `403`).
* **Student Portal:** Browse and search drives, filter by eligibility, one-click apply with backend validation, and track status updates (`Applied → OA → Technical → HR → Selected / Rejected`).
* **Admin Portal:** Post placement drives with CGPA/branch cutoffs and update each student's interview stage.
* **Live Analytics:** Stat cards and a Recharts pipeline breakdown powered by a MongoDB aggregation pipeline (`$match`, `$lookup`, `$group`).

## Key Engineering Decisions
* **Server-side validation:** Frontend disables ineligible buttons for UX, while the backend re-verifies CGPA and branch rules on `POST /api/applications` so checks cannot be bypassed.
* **Database-level duplicate prevention:** A compound unique index `{ student: 1, drive: 1 }` on the `Application` schema blocks double-applications even under rapid concurrent clicks.
* **Database-side analytics:** `/api/applications/stats` aggregates offer counts, average CTC, and highest CTC directly inside MongoDB instead of fetching all documents into Node.js memory.

## API Endpoints

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register a student or admin |
| `POST` | `/api/auth/login` | Public | Login and receive JWT token |
| `GET` | `/api/drives` | Protected | List all placement drives |
| `POST` | `/api/drives` | Admin | Create a new placement drive |
| `POST` | `/api/applications` | Protected | Apply to a drive (with eligibility checks) |
| `GET` | `/api/applications/my` | Protected | View logged-in student's applications |
| `GET` | `/api/applications` | Admin | View all batch applications |
| `PATCH` | `/api/applications/:id/status` | Admin | Update an application's round status |
| `GET` | `/api/applications/stats` | Protected | Aggregated placement metrics & breakdown |

## Run Locally

```bash
git clone https://github.com/hemxngxni05/batch-placement-tracker.git
cd batch-placement-tracker
```

**1. Backend**
```bash
cd backend
npm install
```
Create `backend/.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_secret_key
```
Run `npm run dev` (starts on `http://localhost:5000`).

**2. Frontend** (in a second terminal)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.
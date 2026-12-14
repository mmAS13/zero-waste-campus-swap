# Zero-Waste Campus Swap Network

A MERN (MongoDB, Express, React, Node) peer-to-peer platform where university students donate, swap
and claim unused academic items instead of letting them go to waste.

## Features

- JWT auth with student profiles (name, department, semester, WhatsApp contact)
- Item listings (CRUD) with a mandatory photo, search and filters (category, condition, availability, type)
- Claim / swap requests with owner Approve / Reject dashboard ("My Requests")
- Approval flips the item to `Claimed`, auto-rejects other requests and shares contact details
- Live Impact Meter: items saved, PKR saved, category chart (Recharts) and a contributors leaderboard
  that only shows real students who have completed a handover (empty until the app is used)

## Project structure

```
backend/    Express API + Mongoose models (User, Item, ClaimRequest)
frontend/   React (Vite) + React Router + Axios + Bootstrap 5 + Recharts
```

## Run locally

Requirements: Node 18+ and a running MongoDB (local or Atlas).

### 1. Backend

```bash
cd backend
cp .env.example .env      # set JWT_SECRET and MONGO_URI
npm install
npm run seed              # optional: 5 sample students + 12 items with photos (password: password123)
npm run dev               # http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

In development Vite proxies `/api` and `/uploads` to `http://localhost:5000`, so no extra config is needed.

`npm run seed` adds sample students (`ayesha@campus.edu`, `hamza@campus.edu`, `fatima@campus.edu`,
`usman@campus.edu`, `sana@campus.edu`, all with password `password123`) and 12 available items with real photos
(stored in `backend/seed-images`). Nothing is pre-claimed, so the Impact Meter and leaderboard start empty:
approve a request from "My Requests" to see them fill up. Without seeding, the database starts empty.

## Production notes

- Backend: set `NODE_ENV=production`, a strong `JWT_SECRET`, `MONGO_URI` and `CLIENT_URL` (comma separated for several origins).
- Frontend: `npm run build`, then serve `frontend/dist`. If the API lives on another domain, set
  `VITE_API_URL` (e.g. `https://api.example.com/api`) and `VITE_SERVER_URL` (e.g. `https://api.example.com`) before building.
- Uploaded images are stored in `backend/uploads`. For multiple servers or ephemeral hosting, move them to object storage such as Cloudinary or S3.

## API summary

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET/PUT /api/auth/me` |
| Items | `GET /api/items`, `GET /api/items/mine`, `GET/PUT/DELETE /api/items/:id`, `POST /api/items` |
| Claims | `POST /api/claims`, `GET /api/claims/received`, `GET /api/claims/sent`, `PATCH /api/claims/:id/approve`, `PATCH /api/claims/:id/reject`, `DELETE /api/claims/:id` |
| Stats | `GET /api/stats/impact`, `GET /api/stats/me` |

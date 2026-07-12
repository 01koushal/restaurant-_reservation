# Restaurant Reservation Management System

A full-stack Restaurant Reservation Management System for the Vibe Coding Intern assignment. The app supports customer bookings, admin reservation management, table management, JWT authentication, role-based access, and MongoDB-backed availability checks.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, bcrypt |
| Validation | express-validator |
| Deployment | Vercel frontend, Render backend, MongoDB Atlas database |

## Features

### Customer

- Register and log in with JWT authentication.
- View customer dashboard/profile summary.
- Create reservations with date, start time, and guest count.
- Receive automatic table assignment.
- View own reservations.
- Cancel own reservations.

### Admin

- Separate admin dashboard and protected admin routes.
- View all reservations.
- Filter reservations by date.
- Update reservation date, time, guest count, or status.
- Cancel any reservation.
- Create, read, update, delete, activate, and deactivate tables.

### Backend Quality

- Role-based authorization on protected APIs.
- Centralized error handling.
- Input validation on write endpoints and admin filters.
- Proper HTTP status codes: 400, 401, 403, 404, 409, 500.
- Seed script for admin user and default tables.
- Secure environment-variable driven configuration.

## Project Structure

```text
restaurant-reservation/
  backend/
    config/db.js
    controllers/
    middleware/
    models/
    routes/
    utils/
    seed.js
    server.js
    package.json
    .env.example
  frontend/
    src/
      api/
      components/
      context/
      pages/
      styles/
      App.jsx
      main.jsx
    package.json
    vercel.json
```

## Environment Variables

### Backend

Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://analytics_user:8WoSwPiPhIWBDHYw@cluster0.iqygdcs.mongodb.net/?appName=Cluster0
JWT_SECRET=restaurant_reservation_assignment_dev_secret_change_in_render
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=Password123
SEED_ADMIN_NAME=Restaurant Admin
```

### Frontend

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Local Setup

### Backend

```bash
cd backend
npm install
npm run seed
npm run dev
```

The backend runs on `http://localhost:5000` and exposes health check `GET /api/health`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Seeded Admin

By default, `npm run seed` creates:

- Email: `admin@example.com`
- Password: `Password123`

The seed script also resets the default table list so the reservation engine has known table capacities.

## Reservation Logic

Every reservation lasts exactly 1 hour. The client submits `reservationDate`, `startTime`, and `guestCount`; the backend derives `endTime`, `startDateTime`, and `endDateTime`.

The table assignment algorithm lives in `backend/utils/tableAssignment.js`:

1. Find active tables where `capacity >= guestCount`.
2. Sort tables by `capacity` ascending, then `tableNumber` ascending.
3. Query confirmed reservations that could overlap the requested one-hour window.
4. Treat time windows as half-open intervals: `existingStart < newEnd && existingEnd > newStart`.
5. Return the first free table, which is the smallest suitable table.
6. Return `409 Conflict` if no suitable table is available.

This prevents double booking and overlapping bookings while allowing back-to-back reservations, such as `19:00-20:00` followed by `20:00-21:00`.

Admin reservation updates reuse the same algorithm and exclude the reservation being edited from the conflict query, so updating an existing reservation does not falsely conflict with itself.

## API Summary

All endpoints are prefixed with `/api`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Register customer |
| POST | `/auth/login` | Public | Log in |
| GET | `/user/profile` | Authenticated | Current user profile |
| POST | `/reservations` | Customer | Create reservation |
| GET | `/reservations` | Customer | View own reservations |
| DELETE | `/reservations/:id` | Customer | Cancel own reservation |
| GET | `/admin/reservations?date=YYYY-MM-DD` | Admin | View/filter reservations |
| PUT | `/admin/reservations/:id` | Admin | Update reservation |
| DELETE | `/admin/reservations/:id` | Admin | Cancel reservation |
| GET | `/tables` | Authenticated | View tables |
| POST | `/tables` | Admin | Create table |
| PUT | `/tables/:id` | Admin | Update table |
| DELETE | `/tables/:id` | Admin | Delete table |

Protected endpoints require `Authorization: Bearer <token>`.

## Deployment

### Backend on Render

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Required environment variables: all backend variables listed above.
- After first deploy, run `npm run seed` once from Render Shell.

### Frontend on Vercel

- Root directory: `frontend`
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL=https://your-render-service.onrender.com/api`
- `vercel.json` rewrites all routes to `index.html` for React Router.

After deploying the frontend, set backend `CLIENT_ORIGIN` to the Vercel URL and redeploy the backend.

## Assumptions

- Single restaurant/location.
- Fixed one-hour reservation duration.
- Admin users are created by seed script, not public registration.
- Customers can cancel their own reservations; admins can update or cancel any reservation.

## Known Limitations

- No payments, notifications, waitlist, or real-time updates.
- No pagination for admin reservations.
- Reservation duration is fixed at one hour.

## Future Improvements

- Add automated Jest/Supertest API tests and React Testing Library UI tests.
- Add calendar-style admin availability view.
- Add configurable opening hours and reservation duration.
- Add email confirmations and reminders.

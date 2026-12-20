# TripMate

Tourist attractions and trip planner. React (Vite) frontend + Node/Express/MongoDB backend.

    tripmate/
      frontend/   React app            http://localhost:5173
      backend/    Express REST API     http://localhost:5000/api

## Run it (2 terminals)

**You need:** Node 18+ and a MongoDB (local `mongod` or a free MongoDB Atlas cluster).

**Terminal 1 - backend**

    cd backend
    npm install
    npm run seed        # 34 attractions, 3 curated trips, demo users, admin
    npm run dev         # http://localhost:5000/api   (check: /api/health)

**Terminal 2 - frontend**

    cd frontend
    npm install
    npm run dev         # http://localhost:5173

Both folders already contain a ready `.env` (the backend one uses `mongodb://127.0.0.1:27017/tripmate`).
Using Atlas? Put your connection string in `backend/.env` as `MONGO_URI`.
For live weather add your OpenWeatherMap key as `VITE_OPENWEATHER_KEY` in `frontend/.env` (optional).

## Demo logins (created by `npm run seed`)
| Role  | Email | Password |
|-------|-------|----------|
| Admin | admin@tripmate.com | Admin123! |
| User  | elif@example.com | password123 |

## No MongoDB yet?
Set `VITE_USE_MOCK=true` in `frontend/.env` and run only the frontend: it uses built-in demo data
(log in with any email and a 6+ character password; an email starting with `admin` gets the admin role).

## What was connected between the two
- Categories are `Museums / History / Nature / Food` on both sides.
- City filters are built from the attractions in the database (Istanbul, Izmir, Nevsehir, Antalya, ...).
- Search ignores Turkish letters: `istanbul` finds `Istanbul`, `nevsehir` finds `Nevsehir`.
- Favorites, profile (name and password), profile stats, admin stats, attraction CRUD, review delete,
  curated trips (copy, create and edit as admin) all use the backend endpoints.
- Admin can upload photos (JPG/PNG/WEBP, 5 MB); uploaded files are served by the backend from `/uploads`.
- An expired or invalid login token sends the user back to the login page.

## Before you deploy
Change `JWT_SECRET` and the admin password, set `CLIENT_URL` to the real frontend address, and set
`VITE_API_URL` to the real backend address when building the frontend.

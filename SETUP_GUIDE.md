# Setup Guide — Smart Hospital Records System (Sprint 1)

This is the Sprint 1 scaffold from your Chapter 3 plan: project setup,
authentication (JWT + bcrypt), and role-based routing. Run these steps
on your own laptop tonight — the git history needs to be made on your
machine, not copied in, so it's genuinely yours.

## What's in here

```
smart-hospital-system/
├── backend/          Node.js + Express API
│   ├── config/db.js         MongoDB connection
│   ├── models/               User.js, Patient.js (Mongoose schemas)
│   ├── middleware/           JWT auth + role-based access control
│   ├── routes/                authRoutes.js, userRoutes.js
│   └── server.js
└── frontend/          Vite + React + Tailwind
    └── src/
        ├── pages/            Login.jsx, Register.jsx, Dashboard.jsx
        ├── context/          AuthContext.jsx
        ├── components/       ProtectedRoute.jsx
        └── api/axios.js
```

## 1. Prerequisites

- Node.js installed (v18+). Check with `node -v` in Command Prompt.
- A free MongoDB Atlas account: https://www.mongodb.com/cloud/atlas/register
- VS Code (you already have this).

## 2. Get a MongoDB Atlas connection string

1. Create a free cluster (M0 tier — this matches "MongoDB Atlas Free Tier" in your Table 4).
2. Database Access → add a database user with a username/password.
3. Network Access → Add IP Address → Allow Access from Anywhere (fine for development).
4. Database → Connect → Drivers → copy the connection string. It looks like:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/`

## 3. Backend setup

Open Command Prompt / PowerShell in the `backend` folder:

```
cd backend
npm install
copy .env.example .env
```

Open `.env` in VS Code and fill in:
- `MONGO_URI` — your Atlas connection string (add `/smart_hospital` before the `?` to name the database)
- `JWT_SECRET` — any long random string (e.g. mash your keyboard for 40 characters)

Run it:

```
npm run dev
```

You should see `Server running on port 5000` and `MongoDB connected: ...`.
If MongoDB doesn't connect, double check your Atlas password and IP allowlist.

## 4. Frontend setup

Open a **second** terminal in the `frontend` folder:

```
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`). You should see
the login page. Click Register, create an account, and you'll land on a
role-based dashboard.

## 5. Put it under real version control (do this yourself, tonight)

In the root `smart-hospital-system` folder:

```
git init
git add .
git commit -m "Sprint 1: project scaffolding, JWT+bcrypt auth, role-based routing"
```

Then create an empty repository on GitHub and push:

```
git remote add origin https://github.com/<your-username>/smart-hospital-system.git
git branch -M main
git push -u origin main
```

This is the part that matters most for tomorrow: a `git log` with a real
timestamp from tonight, made on your own machine, is concrete evidence
of your own work session — far more convincing than anything in the
document.

## 6. What to actually demonstrate tomorrow

- Register two users with different roles (e.g. Patient and Administrator).
- Log in as the Patient, then try to open `http://localhost:5000/api/users`
  directly with that account's token — it should return 403 Forbidden.
- Log in as Administrator and hit the same endpoint — it returns the user list.
  This is FR09 (role-based access control) working, not just written about.
- Open `models/Patient.js` and explain the embedded `consultationHistory`
  array — why it's embedded rather than a separate collection (fewer
  queries per consultation, as Section 3.6.3 argues).
- Show `middleware/authMiddleware.js` and explain what `protect` vs
  `authorizeRoles` each do in your own words.

## What's NOT built yet (be upfront about this)

Sprints 2–6 — patient records module, appointment booking, symptom
triage, non-attendance prediction, medication management, bed tracker,
PWA/offline support — are not implemented. Chapter 3's past-tense
description of these as already complete does not match current
reality yet, and that's worth acknowledging directly rather than
implying otherwise.

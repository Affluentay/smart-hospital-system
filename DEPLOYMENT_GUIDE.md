# Deployment Guide — Vercel (Frontend) + Render (Backend)

## Part 1: Deploy the backend to Render

1. Go to https://render.com and sign up / log in (GitHub sign-in is easiest)
2. Click **New +** → **Blueprint**
3. Connect your GitHub account and select your `smart-hospital-system` repository
4. Render should detect `render.yaml` at the repo root automatically and
   propose creating the `smart-hospital-backend` service
5. Before deploying, it will ask you to fill in the environment variables
   marked `sync: false` in `render.yaml`:
   - `MONGO_URI` — your real Atlas connection string
   - `JWT_SECRET` — your real secret
   - `TERMII_API_KEY` / `TERMII_SENDER_ID` — if you've set these up
6. Click **Apply** / **Create Web Service**
7. Wait for the build to finish, then copy the live URL Render gives you
   (something like `https://smart-hospital-backend.onrender.com`)

**Important — MongoDB Atlas network access**: Render's servers use dynamic
IPs, so your Atlas Network Access list (the same one we set to `0.0.0.0/0`
during development) needs to stay open to all IPs, or you'll need to look up
Render's static outbound IP ranges and allowlist those specifically.

**Free tier note**: Render's free web services "spin down" after inactivity
and take ~30-60 seconds to wake up on the next request. This is normal —
don't panic if your first request after a while feels slow.

## Part 2: Deploy the frontend to Vercel

1. Go to https://vercel.com and sign up / log in (GitHub sign-in is easiest)
2. Click **Add New** → **Project**
3. Import your `smart-hospital-system` repository
4. Under **Root Directory**, click **Edit** and set it to `frontend`
5. Vercel should auto-detect the Vite framework preset
6. Under **Environment Variables**, add:
   ```
   VITE_API_URL=https://smart-hospital-backend.onrender.com/api
   ```
   (use your actual Render URL from Part 1, with `/api` on the end)
7. Click **Deploy**

## Part 3: Update CORS on the backend (important)

Once deployed, your backend needs to explicitly allow requests from your
Vercel domain. Open `backend/server.js` and update the CORS line:

```js
app.use(cors({
  origin: ["http://localhost:5173", "https://your-actual-vercel-url.vercel.app"],
}));
```

Commit and push this change — Render will auto-redeploy.

## Part 4: Verify the live deployment

1. Open your Vercel URL
2. Register a new account, log in, and test one full flow (e.g. symptom
   triage → book an appointment) against the live backend
3. Check the Render dashboard's **Logs** tab if anything fails — the same
   error messages you've seen locally will show up there

## If something goes wrong

The same debugging approach we used throughout local development applies —
paste the exact error message and we'll work through it the same way we did
with MongoDB Atlas and Termii.

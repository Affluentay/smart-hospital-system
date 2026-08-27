# Sprint 6 Update — PWA, Testing, and Deployment (Final Sprint)

## What's new

**PWA / Offline support:**
- `vite-plugin-pwa` configured in `vite.config.js` — generates a real service
  worker (`sw.js`) on every build, verified in this build to precache 7 app
  shell entries. GET API responses use a NetworkFirst strategy (try live
  data first, fall back to last-cached version if offline). Write operations
  (booking, prescribing, etc.) are deliberately NOT cached — offline writes
  would risk silent data loss, so they correctly just fail with a clear
  error when offline, rather than pretending to work.
- `components/OfflineBanner.jsx` — shows a visible banner when the browser
  goes offline/comes back online, so the offline behaviour is honest and
  visible to the user rather than silent.
- App icons and manifest added — the app is now installable to a home screen
  on mobile (the actual point of a PWA for low-bandwidth environments).

**Testing:**
- `backend/tests/` — 26 real automated unit tests using Node's built-in test
  runner (no extra dependency needed). Run with `npm test` inside `backend/`.
  **A genuine bug was found and fixed** by these tests: the appointment slot
  generator lost the minute remainder on hour rollovers for non-half-hour
  schedule start times. Worth mentioning this specifically in your defense —
  it's real evidence the testing did something, not just decoration.
- `TESTING.md` at the project root — documents unit, integration, and UAT
  testing performed across all 6 sprints, including the limitations stated
  honestly (see below).

**Deployment:**
- `render.yaml` — one-click Render blueprint for the backend
- `frontend/vercel.json` — SPA routing config for Vercel
- `DEPLOYMENT_GUIDE.md` — full step-by-step for both platforms, including
  the CORS update you'll need to make once you have real URLs

## Honest limitations (read this before your defense)

- NFR01 (3-second load on 1 Mbps) was **not** formally measured with network
  throttling — don't claim a specific number you haven't tested. What's true:
  the production bundle is ~99KB gzipped, which is a reasonable basis for
  meeting it, but say "not yet formally measured" if asked directly.
- Automated integration tests (hitting real API routes with a test database)
  were not built — integration testing was done manually, which is documented
  honestly in `TESTING.md` rather than glossed over.
- The system has not actually been deployed live yet — `DEPLOYMENT_GUIDE.md`
  gets you there, but you'll need your own Render/Vercel accounts, same as
  MongoDB Atlas and Termii before.

## To apply this update

Same as every previous sprint: back up `.env`, extract, recreate `.env`,
`npm install` in both folders, then:
```
git add .
git commit -m "Sprint 6: PWA/offline support, automated testing, deployment configuration"
git push
```

## How to test tonight

1. Run the test suite: `cd backend && npm test` — should show 26 passing
2. Build the frontend: `cd frontend && npm run build` — check the output
   mentions "PWA v..." and lists `dist/sw.js` being generated
3. Run `npm run preview` in the frontend folder (serves the production
   build) → open it in Chrome → DevTools → Application tab → Service Workers
   → confirm one is registered and running
4. In DevTools, tick "Offline" under the Network tab → reload the page →
   confirm the app shell still loads (proving the offline caching works) and
   the amber "You're offline" banner appears

## What's left after this

All 6 sprints from Chapter 3 are now built. What remains is genuinely
finishing work, not new features: live deployment (following the guide),
any final bug fixes you find while testing on your own machine, and writing
up Chapter 4 (Implementation) and Chapter 5 (Conclusion) based on what
actually exists now — which, as of this sprint, matches your Chapter 3
description for the first time.

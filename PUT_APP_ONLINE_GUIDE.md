# Putting the app online (works even when your PC / window is closed)

## Why this is needed
The `START_APP.bat` + Cloudflare quick-link only runs **while that black window is open on your PC**. Close the window (or shut the PC) → the link dies. The `trycloudflare.com` link is also temporary and changes every restart.

To give Deepak a link he can open **any time from his own phone**, the app must run on an **always-on host online**. Easiest free option: **Render**.

---

## Option A — Render (recommended, free, ~10 minutes)

You'll do this once. After that the app stays online 24×7 with a permanent link, no PC needed.

### Step 1 — Put the code on GitHub (no coding tools needed)
1. Create a free account at **github.com**.
2. Click **New repository** → name it `deepak-jewellers-pos` → keep it **Public** → **Create**.
3. On the repo page click **"uploading an existing file"** → drag in **all files from this folder EXCEPT** the `node_modules` folder and `db.json` (those are not needed). Include: `server.js`, `db.js`, `package.json`, `render.yaml`, the whole `public` folder, `share.js`.
4. Click **Commit changes**.

### Step 2 — Deploy on Render
1. Create a free account at **render.com** → sign in with GitHub.
2. Click **New +** → **Web Service** → connect your `deepak-jewellers-pos` repo.
3. Render auto-reads `render.yaml`. Confirm: Build = `npm install`, Start = `node server.js`, Plan = **Free**.
4. Click **Create Web Service**. Wait ~2–3 minutes for "Live".
5. You get a permanent link like **`https://deepak-jewellers-pos.onrender.com`** — share that with Deepak. Camera scanning works (it's https). Logins are the same demo logins.

### Good to know about the free plan
- **Sleeps when idle:** after ~15 min of no use it sleeps; the next visit takes ~30–50 seconds to wake, then it's fast. Fine for a demo.
- **Data resets on restart:** on the free plan, items/bills can reset when the service restarts (it re-seeds the sample data and restarts the 7-day clock). Good for a demo; not for real daily billing.

### For real go-live (after the demo)
Upgrade to Render's small paid plan (~US$7/month ≈ ₹600) for **always-on, no sleep**, and add a small **persistent disk** so inventory and bills are saved permanently. (See `CLIENT_RUNNING_COSTS.md` — this is the "hosting ₹300–₹600/month" line.)

---

## Option B — Keep it on your PC (simplest, but PC must stay on)
Just keep `START_APP.bat` running in its window. The link works only while that window is open and your PC is awake. Closing the window stops the app. Use this for quick live demos when you're present.

---

## Quick summary
| | Window/PC closed? | Link permanent? | Best for |
|---|---|---|---|
| START_APP.bat (current) | ❌ stops | ❌ changes each run | quick demo while you're there |
| Render free | ✅ stays online | ✅ permanent | sending the link to the client |
| Render paid (~₹600/mo) | ✅ + no sleep + data saved | ✅ | real daily use after sale |

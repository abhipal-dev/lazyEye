# LazyEye Static Vercel Landing (`vercel-landing/`)

An instant-loading, always-online Vercel landing page that silently wakes up `https://lazyeye.onrender.com/api/health` in the background while visitors read the homepage — eliminating the ugly Render cold-start screen on first visit.

## Deploy on Vercel (2 minutes)

1. Commit and push `vercel-landing/` to `https://github.com/abhipal-dev/lazyEye`.
2. Go to **https://vercel.com → Add New → Project** and select **`abhipal-dev/lazyEye`**.
3. Set:
   - **Framework Preset:** `Other`
   - **Root Directory:** `vercel-landing`
   - **Build Command:** *(leave empty)*
   - **Output Directory:** `.` *(default)*
4. Click **Deploy**.

Share your new Vercel URL (e.g. `https://lazyeye.vercel.app/`) with clients instead of `lazyeye.onrender.com`.

## Current Render Health Note

During setup, `https://lazyeye.onrender.com/api/health` returned `HTTP 503` with:
```json
{"status":"degraded","database":"disconnected"}
```
Once the Render web service's database credentials/host are connected again, this landing page automatically switches its footer indicator to **Portal online**.

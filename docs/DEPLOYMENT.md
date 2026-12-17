# Production Deployment Guide — Dental Biomechanics Live

**Dental Biomechanics Live** is a 100% client-side Vite + React 19 + TypeScript static single-page application (`dist/`). It requires no backend, no database, and no server-side environment variables.

---

## 1. Build & Pre-Deploy Verification

Run the full verification pipeline from the repository root before deploying:

```bash
npm ci
npm run typecheck
npm run test
npm run build
```

- `npm run typecheck` executes `tsc --noEmit` in strict TypeScript mode.
- `npm run test` executes the Vitest biomechanical and nomenclature suites (`src/engine/*.test.ts`, `src/anatomy/*.test.ts`, `src/utils/*.test.ts`).
- `npm run build` runs `tsc --noEmit && vite build`, emitting the production static bundle into `dist/` (including `dist/_headers` copied from `public/_headers`).

### Verifying Lazy-Loaded MediaPipe Chunking

Optional webcam tracking (`src/vision/jawTracker.ts`) dynamically imports `@mediapipe/tasks-vision` only when a user explicitly enables camera mode inside **Jaw Live**:

1. Inspect the `vite build` chunk output or `dist/assets/*.js`:
   - `@mediapipe/tasks-vision` must be emitted as its own async chunk (separate from the main `index-*.js` entry bundle).
   - Confirm the entry bundle does **not** eagerly reference or preload the MediaPipe chunk:
     - **PowerShell:** `Select-String -Path dist\assets\index-*.js -Pattern "tasks-vision|face_landmarker"` (should return no matches).
     - **POSIX shell:** `grep -E "tasks-vision|face_landmarker" dist/assets/index-*.js` (should return no matches).

---

## 2. Security, Privacy & Browser Runtime Requirements

All three hosting configurations (`vercel.json`, `netlify.toml`, `public/_headers`) apply identical baseline headers:

| Scope | Header | Value | Purpose |
| :--- | :--- | :--- | :--- |
| `/*` | `X-Content-Type-Options` | `nosniff` | Prevents MIME-type sniffing |
| `/*` | `X-Frame-Options` | `DENY` | Prevents clickjacking / framing |
| `/*` | `Referrer-Policy` | `no-referrer` | Avoids leaking URL scenario parameters (`?m=...`) |
| `/*` | `Permissions-Policy` | `camera=(self), microphone=(), geolocation=()` | Permits same-origin webcam access for **Jaw Live** while denying microphone & geolocation |
| `/assets/*` | `Cache-Control` | `public, max-age=31536000, immutable` | Long-lived caching for content-hashed Vite assets |

### HTTPS & Camera Access
- `navigator.mediaDevices.getUserMedia` requires a **secure context (HTTPS)** in production browsers (`localhost` is exempt during local preview).
- Camera permission is never requested on initial page load; it is requested only upon clicking the camera toggle in **Jaw Live**, and `MediaStream` tracks are released immediately when disabled or switching views.

### External Origins & CSP Compatibility Notes
The shipping `vercel.json`, `netlify.toml`, and `public/_headers` intentionally omit a restrictive `Content-Security-Policy` so production hosts do not accidentally block required browser features:

1. **MediaPipe Face Landmarker WASM & Model (`src/vision/jawTracker.ts`):**
   - WASM runtime loaded from `https://cdn.jsdelivr.net` (`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm`) — requires `'wasm-unsafe-eval'` in `script-src` and `https://cdn.jsdelivr.net` in `script-src` / `connect-src`.
   - Model asset loaded from `https://storage.googleapis.com` (`https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`) — requires `https://storage.googleapis.com` in `connect-src`.
2. **Typography (`index.html`):**
   - Stylesheet from `https://fonts.googleapis.com` (`style-src`) and font files from `https://fonts.gstatic.com` (`font-src`).
3. **SVG-to-PNG Export (`src/utils/exportSvgPng.ts`) & MediaPipe Workers:**
   - Uses `URL.createObjectURL` (`blob:`) and canvas/image rasterization (`blob:` and `data:`) for exporting high-resolution PNG snapshots.

If your organization requires an explicit `Content-Security-Policy`, ensure it includes at minimum:

```text
default-src 'self';
script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net blob:;
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com data:;
img-src 'self' blob: data:;
connect-src 'self' https://cdn.jsdelivr.net https://storage.googleapis.com blob: data:;
worker-src 'self' blob:;
frame-ancestors 'none';
```

---

## 3. Hosting Provider Setup

### Cloudflare Pages
Uses `public/_headers` (copied automatically to `dist/_headers` during `npm run build`). Cloudflare Pages serves `index.html` as the SPA fallback automatically when no `404.html` file exists in `dist/`.

1. In the Cloudflare dashboard, create a Pages project connected to this repository (or deploy via Wrangler).
2. Configure build settings:
   - **Framework preset:** Vite
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variables:** `NODE_VERSION = 20` (or `22`)
3. Optional CLI deploy:
   ```bash
   npm run build
   npx wrangler pages deploy dist --project-name=dental-biomechanics-live
   ```

### Vercel
Uses `vercel.json` at the repository root (defines Vite framework, `npm run build`, `dist` output, `/(.*) -> /index.html` rewrite, security headers, and `/assets/(.*)` immutable cache headers).

1. Import the repository in Vercel (build command `npm run build` and output directory `dist` are picked up from `vercel.json`).
2. Or deploy directly via the Vercel CLI:
   ```bash
   npx vercel --prod
   ```

### Netlify
Uses `netlify.toml` at the repository root (defines `[build]` command/publish directory, `/* -> /index.html` status `200` SPA redirect, security headers, and `/assets/*` immutable cache headers; `dist/_headers` also mirrors the headers).

1. Connect the repository in Netlify (settings are auto-detected from `netlify.toml`).
2. Or deploy directly via the Netlify CLI:
   ```bash
   npm run build
   npx netlify deploy --prod --dir=dist
   ```

---

## 4. Post-Deployment Smoke Checks

After deploying to your target host:
1. Open `/` and confirm the **Home** specimen gallery renders cleanly with zero console errors.
2. Open a deep-linked URL directly (e.g., `/?m=bracket&f=120&bone=60`) and hard-refresh (`Ctrl+Shift+R`) to confirm SPA fallback and query-parameter hydration work.
3. Verify HTTP response headers on `/` (`Permissions-Policy: camera=(self), microphone=(), geolocation=()`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`) and on `/assets/*.js` (`Cache-Control: public, max-age=31536000, immutable`).
4. In **Jaw Live**, toggle camera mode to confirm MediaPipe WASM/model loads cleanly over HTTPS and stops all camera tracks when turned off.
5. In any module, click **Export PNG** to confirm `blob:` SVG-to-PNG rasterization downloads a clean PNG.

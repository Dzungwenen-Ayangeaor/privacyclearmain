# PrivacyClear Dashboard (React + Vite)

## Run locally
```bash
npm install
cp .env.example .env     # set VITE_API_URL to your backend
npm run dev              # http://localhost:5173
```
Add `http://localhost:5173` to the backend's `CORS_ORIGINS`.

## Deploy (Netlify)
Build command `npm run build`, publish directory `dist`. `public/_redirects` makes page refreshes work.
Set `VITE_API_URL` to your production API (HTTPS) in Netlify's environment settings, and add the
Netlify site URL to the backend's `CORS_ORIGINS`.

## Pages
- `/` analyze a policy by URL or pasted text (works logged out, rate-limited)
- `/login` log in / sign up
- `/history`, `/analyses/:id` your saved analyses: search, sort, delete
- `/articles`, `/articles/:slug` public learning articles
- `/admin` publish, edit, delete articles (admin accounts only; set `ADMIN_EMAILS` on the backend)

## Notes
- The login token is kept in localStorage. That is simple and fine for this app, but an XSS bug would expose it;
  all policy and article text is rendered as plain text for that reason. Move to httpOnly cookies if you add rich content.

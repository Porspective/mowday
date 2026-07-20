# Mowday landing page — deploy

This `dist/` folder is a complete static site. Contents:
- `index.html` — the landing page (Claude-design build)
- `support.js`, `ios-frame.jsx`, `browser-window.jsx` — the runtime + components it loads

The founding-crew form writes straight to Supabase table `public.waitlist`
(project `lavkumeqpqhwnmhlcmyx`) using the public publishable key. Anonymous
inserts only — the list is not publicly readable.

## Deploy (pick one — all need YOUR login, ~2 min)

**A. Netlify Drop (fastest, no CLI):**
1. Go to https://app.netlify.com/drop
2. Drag this entire `dist` folder onto the page. Done — you get a live URL.

**B. Vercel CLI:**
```
cd ~/Downloads/Mowday/dist
npx vercel deploy --prod
```
(First run asks you to log in + confirm the project.)

**C. Cloudflare Pages:**
```
cd ~/Downloads/Mowday/dist
npx wrangler pages deploy .
```

## See who signed up
Supabase → project twillow → Table editor → `waitlist`. Columns: company,
contact (email or cell), source, user_agent, created_at.

## Note / optional hardening
The page loads React + Babel from unpkg.com at runtime and transpiles the
components in-browser. It works, but adds ~3MB and a CDN dependency on first
load. If you want a faster/self-contained build later, that's a separate pass
(pre-bundle React + pre-transpile the JSX, drop the unpkg dependency).

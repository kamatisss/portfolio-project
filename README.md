# Harry Golde Amante — Portfolio

Personal portfolio with a private content editor.

- **Site:** React 19 + Vite, React Router. Reads published content straight from Supabase.
- **Content and security:** Supabase Postgres with row level security (RLS), Supabase Auth, Supabase Storage.
- **Hosting:** any static host. `client/vercel.json` is ready for Vercel.

There is no backend server to run or keep awake. Visitors read content with the public anon key, RLS returns only visible rows, and only your admin account can write.

## Project layout

```
client/                 The website and the /admin editor (Vite app)
  src/site/             Public pages and sections
  src/admin/            Editor (code-split; visitors never download it)
  src/data/snapshot.json  Offline fallback content (generated)
  vercel.json           Hosting config: SPA routing, security headers
supabase/migrations/    Database schema, RLS policies, storage bucket
scripts/                Local maintenance scripts (use DATABASE_URL)
```

## Local setup

1. Install dependencies:
   ```bash
   npm install
   npm install --prefix client
   ```
2. Create `.env` in the project root from `.env.example` and set `DATABASE_URL` (Supabase → **Connect** → **Session pooler**). It is only used by the scripts below and never reaches the browser.
3. Create `client/.env` from `client/.env.example`:
   - `VITE_SUPABASE_URL` — `https://<project-ref>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` — Supabase → **Project Settings → API** → the **anon / publishable** key. Never the `service_role` / secret key.
4. Start the site: `npm run dev` → http://localhost:3000

Without `VITE_SUPABASE_ANON_KEY` the site still runs, using `snapshot.json`, but the contact form and editor are disabled.

## Database scripts

| Command | What it does |
|---|---|
| `npm run db:migrate` | Applies new files in `supabase/migrations/` (each runs once) |
| `npm run db:seed` | Fills an empty database with starting content (`scripts/seed-content.mjs`) |
| `npm run db:test` | Runs 24 security checks against the real database in a rolled-back transaction |
| `npm run admin:add -- you@example.com` | Gives an existing Supabase Auth user editor access |
| `npm run snapshot` | Exports public content to the offline fallback; writes `robots.txt` and `sitemap.xml` when `SITE_URL` is set |

## Setting up your editor account (once)

1. Supabase → **Authentication → Users → Add user → Create new user**. Use your email and a strong password, and tick **Auto confirm user**.
2. Supabase → **Authentication → Sign In / Providers → Email**: turn **off** “Allow new users to sign up”.
3. Supabase → **Authentication → URL Configuration**: set **Site URL** to your live address and add `https://your-site/admin` (and `http://localhost:3000/admin`) to **Redirect URLs**. This is needed for sign-in links.
4. Run `npm run admin:add -- your@email.com`.

Even if sign-ups were left on, a new account can't edit anything: RLS only allows users listed in `admin_users`.

## Using the editor

- Open `/admin`, or press **Ctrl + Shift + E** (**Cmd + Shift + E** on Mac) anywhere on the site.
- **Dashboard** shows every section, how many items are hidden, and unread messages.
- **Profile** holds your name, role, value statement, education, links, résumé PDF, photo, search-result text, and the switches that show or hide whole sections.
- In any list: drag the handle (or use the arrow buttons) to reorder, the eye icon to show/hide, the bin to delete. Hidden items stay saved but aren't public.
- Images are resized and compressed before upload. Alt text is required.
- **Inbox** lists contact-form messages: open one to mark it read, reply by email, or delete it.
- While signed in, the live site shows small **Edit** links next to each section.

## Deploying to Vercel

1. Import the GitHub repo in Vercel and set **Root Directory** to `client`.
2. Add environment variables (Production and Preview):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_SITE_URL` — your final address, e.g. `https://harryamante.vercel.app` (enables canonical and social-preview URLs)
3. Deploy. Then set `SITE_URL` in the root `.env` and run `npm run snapshot` to generate `sitemap.xml`, commit, and push.

`DATABASE_URL` and any service-role key must **never** be added to Vercel.

**Render instead of Vercel:** create a *Static Site* with root directory `client`, build command `npm install && npm run build`, publish directory `dist`, the same three env vars, and a rewrite rule `/*` → `/index.html`. Copy the headers from `vercel.json` into Render's **Headers** settings.

## Security model

- **Public (anon key):** read rows where `visible = true`. The profile is read through a `public_profile` view that hides the phone number unless you turn it on.
- **Admin (your account):** full read/write on content, inbox and storage.
- **Contact form:** goes through the `submit_contact()` database function, which validates input, drops honeypot submissions, and allows 3 messages per network per 10 minutes and 30 per hour overall. Visitors cannot read messages.
- **Headers:** a strict Content Security Policy is set in `vercel.json`. If you edit the inline theme script in `client/index.html`, update its sha256 hash there.

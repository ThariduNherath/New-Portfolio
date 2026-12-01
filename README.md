# Tharidu.dev — Full-Stack & Data Engineering Portfolio

A modern, fully responsive portfolio built with **Next.js**, **Tailwind CSS**, **Framer Motion** and **React Three Fiber**, with a built-in **admin dashboard** (Neon Postgres) to manage everything without touching code.

## Features

**Public site**
- Hero with circular photo, orbiting rings and a **switchable 3D background** (Neural network, Warp tunnel, Particle ocean, Liquid metal, Fairy lights, Spiral galaxy, or Off). The choice is saved in the visitor's browser.
- About, Skills (any tool name gets its logo automatically), Data Engineering pipeline, Projects, Journey timeline, Certificates, Notes (blog) and Contact sections.
- Project cards open a detail modal (description, features, tech stack, live demo and code links).
- Certificates as 3D tilt cards; click one for the full image, description, skills and a verify link.
- Contact form: sends an email through Web3Forms **and** saves a copy to the dashboard inbox.
- Download CV button, scroll progress bar, loading screen, SEO + Open Graph share image.

**Admin dashboard** (`/admin`)
- **Overview:** projects, views, visitors and unread messages; 14-day traffic chart; most-clicked projects; category and technology charts.
- **Projects:** add, edit, delete, search, filter, Featured star, Publish/Draft toggle, drag-and-drop ordering.
- **Certificates:** add, edit, delete with image, issuer, date, description, skills and credential link.
- **Messages:** inbox with read/unread, reply by email, delete.
- **Content:** edit About text and stats, edit Skills (with a searchable icon library of ~4,800 tech logos), upload the CV PDF.
- **Backup:** one-click JSON export of projects, certificates, messages, about and skills.

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| Styling / motion | Tailwind CSS, Framer Motion, Lucide icons |
| 3D | three.js, @react-three/fiber, @react-three/drei |
| Database | Neon (serverless Postgres) via `@neondatabase/serverless` |
| Auth | Single admin, JWT in an httpOnly cookie (`jose`) |
| Icons | `simple-icons`, `@iconify-json/devicon`, `@iconify-json/logos` (served locally, no external API) |
| Email | Web3Forms |

## Getting started

```bash
git clone <your-repo-url>
cd portfolio
npm install
npm run dev
```

Open http://localhost:3000. Admin login: http://localhost:3000/admin/login

### Environment variables

Create `.env.local` in the project root:

```env
DATABASE_URL=postgresql://user:pass@ep-xxxx.neon.tech/dbname?sslmode=require
JWT_SECRET=a_long_random_string
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=a_strong_password
NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY=your_web3forms_key
NEXT_PUBLIC_SITE_URL=https://your-site.vercel.app
```

Generate a secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

Never commit `.env.local`. Restart `npm run dev` after changing it.

### Database setup (Neon → SQL Editor)

1. Create the projects table (skip if it already exists):

```sql
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  img TEXT NOT NULL DEFAULT '',
  tag TEXT NOT NULL DEFAULT '',
  short_desc TEXT NOT NULL DEFAULT '',
  full_desc TEXT NOT NULL DEFAULT '',
  stack TEXT[] NOT NULL DEFAULT '{}',
  features TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'Completed',
  live_url TEXT DEFAULT '#',
  code_url TEXT DEFAULT '#',
  created_at TIMESTAMPTZ DEFAULT now()
);
```

2. Create the dashboard tables and extra project columns:

```sql
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY, type TEXT NOT NULL, ref TEXT,
  day DATE NOT NULL DEFAULT CURRENT_DATE, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS events_type_day_idx ON events (type, day);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value JSONB NOT NULL);
CREATE TABLE IF NOT EXISTS resume (id INT PRIMARY KEY, data BYTEA, name TEXT, updated_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS certificates (
  id SERIAL PRIMARY KEY, title TEXT NOT NULL, issuer TEXT NOT NULL DEFAULT '', issued TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '', credential_url TEXT NOT NULL DEFAULT '', img TEXT NOT NULL DEFAULT '',
  skills TEXT[] NOT NULL DEFAULT '{}', sort_order INT NOT NULL DEFAULT 0, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE projects ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS published BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS sort_order INT NOT NULL DEFAULT 0;
UPDATE projects SET sort_order = id WHERE sort_order = 0;
```

## Using the admin dashboard

1. Go to `/admin/login` and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
2. **Images:** put image files in `public/projects/` (project screenshots) or `public/certs/` (certificates). In the form, paste the file's *Copy Relative Path* from VS Code, for example `public/projects/nexus_event.png`. It is converted to `/projects/nexus_event.png` automatically.
3. **Skills icons:** type any tool name (Jenkins, AWS, Kubernetes...) or use the Icon library search in Content → Skills.
4. **CV:** Content → upload a PDF (max 4 MB). Without an upload, `public/resume.pdf` is used if it exists.
5. **Your own visits** are not counted in analytics once you have opened `/admin` in that browser.

## Project structure

```
app/
  page.tsx                    home page
  layout.tsx                  fonts, SEO metadata
  opengraph-image.tsx         share preview image
  blog/                       notes list and posts
  admin/                      login + dashboard
  api/                        projects, certificates, messages, settings,
                              resume, track, analytics, icon, auth
components/
  Hero, About, Skills, DataEngineering, Projects, Timeline,
  Certificates, NotesPreview, Contact, Footer, Navbar
  NodeGraph, TunnelBg, OceanBg, LiquidBg, FairyLights, GalaxyBg   3D scenes
  BackgroundScene, BgSwitcher, usePointer
  admin/                      dashboard tabs
lib/                          db, auth, defaults, useSetting, useBgMode, imgPath, posts
public/                       photo.jpg, resume.pdf (optional), projects/, certs/
```

## Customize

- Hero text, social links and photo: `components/Hero.tsx`, `public/photo.jpg`
- Colors and fonts: `tailwind.config.js` and `app/globals.css` (the `--s-*` variables)
- Blog notes: add objects to `lib/posts.ts`
- Contact email and links: `components/Contact.tsx`

## Deploy (Vercel)

1. Push to GitHub and import the repo in Vercel.
2. Add all the environment variables above in **Project Settings → Environment Variables**.
3. Deploy. Set `NEXT_PUBLIC_SITE_URL` to your final domain so share previews work.

## Troubleshooting

| Problem | Fix |
|---|---|
| Projects do not load / Analytics unavailable | Run the SQL setup above in Neon, then restart the dev server. |
| Image does not show | The file must be inside `public/`. Check capital letters (`Tasty.JPG`) and avoid spaces in file names. |
| Skill shows a generic icon | The name was not recognised. Try another spelling or pick it from the Icon library. |
| `cookies()` / `params` Promise errors | Newer Next.js made them async. The routes in this repo already use `await`. |
| 3D background is slow on a phone | Choose Network, Galaxy or Off from the **Scene** button in the navbar (Liquid metal is GPU heavy). |

## Security notes

- Keep `.env.local` out of git and use a strong `ADMIN_PASSWORD`.
- Remove any `console.log` that prints login credentials from `app/api/auth/login/route.ts`.
- `/api/track` and `/api/messages` (POST) are public by design. Messages are limited to 5 per email per hour.

## License

Personal portfolio. All rights reserved.
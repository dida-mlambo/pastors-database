# Pastors & Family CRM

Secure church database for pastor profiles, family records, encrypted passports, and automated reminders (passport expiry, birthdays, anniversaries, travel preparation).

## Live preview on GitHub

**https://dida-mlambo.github.io/pastors-database/**

> **If you see “There isn’t a GitHub Pages site here”** — the repo on GitHub is still empty. See **[docs/PUSH-HELP.md](docs/PUSH-HELP.md)** for push/upload steps.

### Quick Pages setup (after files are on GitHub)

1. Confirm https://github.com/dida-mlambo/pastors-database shows files (not an empty repo).
2. **Settings → Pages → Source:** **Deploy from a branch**
3. Branch: **main** · Folder: **/docs** · Save
4. Open the preview URL above after ~2 minutes.

The full app (login, Supabase) needs [Vercel](#6-deploy) or `npm run dev`.

## Stack

- **Next.js 15** (App Router, Server Actions)
- **Supabase** (Auth, PostgreSQL, Row Level Security)
- **Resend** (email) · **Twilio** (optional SMS)
- **Vercel Cron** (daily reminder dispatch)

## Quick start

### 1. Prerequisites

Install [Node.js 20+](https://nodejs.org/) and create a [Supabase](https://supabase.com) project.

### 2. Clone & install

```bash
cd ~/Projects/pastors-family-crm
cp .env.example .env.local
npm install
```

### 3. Database

In Supabase **SQL Editor**, run (in order):

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_identity_documents.sql`
3. `supabase/migrations/003_seed_pastors.sql` (optional — adds default pastor names)
4. `supabase/migrations/004_first_user_admin.sql` (first signup gets super_admin; upgrades lone viewer accounts)

This creates the private `identity-documents` storage bucket for passport, ID, and birth certificate copies.

Promote your account to admin after first signup:

```sql
update public.profiles set role = 'admin' where email = 'you@church.org';
```

### 4. Environment

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Cron / server-only operations |
| `PASSPORT_ENCRYPTION_KEY` | `openssl rand -hex 32` |
| `CRON_SECRET` | Protects `/api/reminders/cron` |
| `RESEND_API_KEY` | Email delivery |
| `REMINDER_FROM_EMAIL` | Verified sender in Resend |

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Deploy

Deploy to Vercel. Set all env vars. Cron runs daily at 06:00 UTC (`vercel.json`).

## Roles

| Role | Access |
|------|--------|
| `super_admin` | Full access + user management |
| `admin` | All data, settings, audit log |
| `secretary` | CRUD pastors/family/passports/travel |
| `viewer` | Read pastors & travel (no passports) |

If you signed up before migration `004` and cannot edit pastor portals, run in Supabase SQL:

```sql
update public.profiles set role = 'super_admin' where email = 'your@email.com';
```

## Pastor portals

1. Go to **Pastors** and use **Load default list** or **Quick add** to create records in the database.
2. **Click a carousel card** or table row to open `/pastors/[id]`.
3. On the profile page use **Edit profile**, upload **identity documents**, and expand **+ Add family member** / **+ Add passport record**.

The static `preview/index.html` file is visual-only and cannot save data — use the live app at localhost:3000.

## Reminder types

- **Passport expiry** — 180, 90, 60, 30, 14, 7 days before (configurable)
- **Birthday** — pastor & family
- **Anniversary** — wedding anniversary
- **Travel preparation** — checklist email before departure
- **Visa expiry** — schema ready; extend dispatch logic as needed

## Security notes

- Passport numbers are **AES-256-GCM encrypted** at rest (`PASSPORT_ENCRYPTION_KEY`).
- Only **last 4 digits** shown in UI.
- **RLS** restricts passport rows to admin/secretary roles.
- Use HTTPS in production; rotate encryption key only with a re-encryption migration.

## Suggested future features

See [docs/ROADMAP.md](docs/ROADMAP.md) for a prioritized enhancement list (multi-campus, document vault, pastoral care notes, etc.).

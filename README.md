# Bidding

A workspace for writing Upwork proposals: a searchable history of every bid, a
markdown editor with live preview, and a replica of the applicant card a client
sees in their proposal list — so you can check how the cover letter reads before
you send it.

Built with Next.js 16 (App Router), React 19, Tailwind v4 and Supabase.

## Setup

1. **Create a Supabase project** at [supabase.com](https://supabase.com).

2. **Add your keys.** Copy the example env file and fill in the two values from
   Project Settings → API:

   ```bash
   cp .env.local.example .env.local
   ```

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxx
   ```

3. **Create the tables.** In the Supabase dashboard open SQL Editor → New query,
   run each file in [`supabase/migrations/`](supabase/migrations/) in filename
   order. They create the `profiles` and `bids` tables, Row Level Security
   policies, the `avatars` storage bucket, and a trigger that gives each new user
   an empty profile row. They are safe to re-run.

4. **Start the app** and create your account:

   ```bash
   npm install
   npm run dev
   ```

   Open http://localhost:3000 and use *Create account*. If Supabase has email
   confirmation enabled (the default), click the link in your inbox first.

Until step 2 is done the app shows a setup checklist instead of crashing.

## Using it

- **New** in the sidebar starts a proposal and opens it ready to type.
- **Edit** splits the pane: markdown on the left, live preview on the right. The
  applicant card at the top updates as you type, so the cover letter is always
  what the client would actually see.
- **Save** writes to Supabase and collapses the split back to a single preview.
- The search box filters on job title, proposal text and job URL.
- Click the applicant card to edit your profile — name, country, headline, rate,
  Job Success, skills and photo.

Keyboard: `Ctrl/Cmd+S` saves, `Esc` discards the current edit, `Ctrl/Cmd+B` and
`Ctrl/Cmd+I` wrap the selection in bold or italic.

Unsaved edits are mirrored to `localStorage`, so a refresh mid-edit brings the
draft back. Switching to another proposal with unsaved work asks first.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types, then `tsc --noEmit` |

`dev` and `build` both pass `--webpack`. On this machine's `G:` volume Turbopack
fails with `EBUSY: resource busy or locked` when it renames its manifest and
cache files, which returns 500s in dev and aborts the build; webpack runs clean.
Turbopack is faster, so if you move the repo to a normal disk (or add a Windows
Defender exclusion for the folder) try `npm run dev:turbopack` and
`npm run build:turbopack` and switch the defaults back.

## Layout

```
app/                 routes: workspace, login, auth callback
components/
  workspace/         app shell, setup notice
  sidebar/           search, bid history list
  header/            applicant-card replica, profile dialog, theme toggle
  proposal/          job URL bar, markdown editor, preview
  ui/                buttons, fields, dialog, avatar, icons
lib/
  hooks/             useBids, useProfile, useProposalEditor, useTheme
  supabase/          browser and server clients
proxy.ts             Supabase session refresh (Next 16 renamed middleware to proxy)
supabase/migrations/ schema, RLS policies, storage bucket
```

Theme colours live only in `app/globals.css` as CSS custom properties, exposed
to Tailwind as tokens (`bg-bg`, `text-ink`, `border-line`, `bg-brand`, …). Light
is `#ffffff`, dark is `#1a1a1a`, and the accent is Upwork's `#14a800`. The choice
is stored in `localStorage` and applied by an inline script before first paint,
so a dark-mode reload never flashes white.

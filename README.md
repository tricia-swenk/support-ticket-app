# Mini Help Desk

A simple customer support ticket app, built with AI-assisted coding.

Customers fill in a short form to ask for help and instantly get a ticket number. The support team uses a dashboard to see every request, set priorities, move tickets from **New** to **In Progress** to **Resolved**, and leave internal notes for each other.

> **Demo only.** This app has no login yet and is meant to be used with **made-up data only**. See [Database permissions](#database-permissions-demo-mode) below.

## Main features

**Customer page** (home page, `/`)
- Support request form: name, email, subject, category (Billing, Technical Issue, Account, Other) and a description of the problem
- Friendly confirmation screen showing the new ticket number (for example `#1007`)

**Team dashboard** (`/dashboard`)
- Summary boxes showing how many tickets are New, In Progress and Resolved (click one to filter)
- List of all tickets, newest first, with ticket number, customer, subject, category, priority, status and date submitted
- Filter the list by status
- Click any ticket to open its details, then change its status, set a priority (Low, Medium, High) and add internal notes

**Extras**
- Clean, responsive design that works on phones and desktops
- Six sample tickets are added when you set up the database, so the dashboard isn't empty
- A clear on-screen message if the database settings are missing

## Tools used

| Tool | What it does here |
| --- | --- |
| [Next.js](https://nextjs.org) (React) | Builds the web pages |
| [Supabase](https://supabase.com) | Stores the tickets in a Postgres database |
| [Tailwind CSS](https://tailwindcss.com) | Styling |
| TypeScript | JavaScript with extra checks that catch mistakes early |
| [Vercel](https://vercel.com) | Puts the app online |

## Project layout

```
src/app/page.tsx              Customer page (home)
src/app/dashboard/page.tsx    Team dashboard page
src/components/               Building blocks: the form, dashboard, ticket details panel, header
src/lib/supabase.ts           Connects to Supabase using environment variables
src/lib/tickets.ts            Ticket categories, statuses, priorities and helpers
supabase/setup.sql            Paste into Supabase to create the database table
.env.example                  Template for your Supabase settings
```

## Setup

### 1. Create the database in Supabase

1. Sign in at [supabase.com](https://supabase.com) and click **New project**. Pick a name and a database password (save it somewhere safe), then wait a minute or two while it's created.
2. In the left sidebar, open **SQL Editor** and start a **New query**.
3. Open [`supabase/setup.sql`](supabase/setup.sql) from this project, copy everything, paste it into the editor and click **Run**. You should see "Success".
4. Open **Table Editor**: you should see a `tickets` table with six sample tickets.

### 2. Find your Supabase settings

You need two values. Click the **Connect** button at the top of your Supabase project (or look under **Project Settings → API Keys** and **Data API**):

- **Project URL**: looks like `https://abcdefgh.supabase.co`
- **Publishable key**: starts with `sb_publishable_…` (older projects call this the **anon public** key; either works)

These keys are safe to use in a web browser *because* the database permissions decide what they can do. Never use the **secret** / `service_role` key in this app.

### 3. Run it on your computer (optional)

You need [Node.js](https://nodejs.org) 20 or newer.

1. Copy `.env.example` to a new file called `.env.local` and paste in your two values:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
   ```
   `.env.local` is ignored by git, so your keys never end up on GitHub.
2. Install and start:
   ```bash
   npm install
   ```
   ```bash
   npm run dev
   ```
3. Open http://localhost:3000 for the customer page and http://localhost:3000/dashboard for the team dashboard.

### 4. Put it online with Vercel

1. Sign in at [vercel.com](https://vercel.com) with your GitHub account.
2. Click **Add New… → Project** and import this repository.
3. Before clicking Deploy, open **Environment Variables** and add both:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Click **Deploy**. After about a minute you'll get a live link.

If you add or change the environment variables later, go to **Deployments**, open the menu (⋯) on the latest one and choose **Redeploy** so the new values take effect.

## Database permissions (demo mode)

Supabase protects tables with rules called *Row Level Security*. Because this demo has **no login**, `setup.sql` creates rules that let **anyone with the public key**:

- **create** tickets (but only as "New", with no priority or notes, so customers can't set those)
- **view** all tickets (including names and emails)
- **update** tickets (status, priority, notes)

Nobody can **delete** tickets through the app.

This is fine for a portfolio demo with made-up data, but **don't use it for real customer information**. Before using it for real, add a login (for example with Supabase Auth) so only the support team can view and update tickets, and change the rules in `setup.sql` to match.

## Ideas for next steps

- Team login with Supabase Auth, and stricter database rules
- Email the customer a copy of their ticket
- Search tickets by name, email or subject
- Customer reply thread on each ticket

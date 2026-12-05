# 🎫 Mini Help Desk

**A simple support ticket app that shows both sides of customer service: an easy form for customers and a clear dashboard for the support team.**

### 👉 Try it live

- **Customer page:** [support-ticket-app-sngw.vercel.app](https://support-ticket-app-sngw.vercel.app)
- **Team dashboard:** [support-ticket-app-sngw.vercel.app/dashboard](https://support-ticket-app-sngw.vercel.app/dashboard)

> **Demo note:** This app uses made-up data only. Please don't enter real personal information. The team dashboard is public on purpose for now, so anyone can explore it.

---

## Screenshots

**1. The customer fills in a short support form**

![Customer support form filled in with sample details](screenshots/1-customer-form.png)

**2. They instantly get a friendly confirmation and a ticket number**

![Confirmation message showing ticket number #1013](screenshots/2-confirmation.png)

**3. The support team sees every ticket, opens one, sets status and priority, and leaves internal notes**

![Team dashboard with a billing ticket open in the details panel](screenshots/3-dashboard-ticket-open.png)

---

## Why I built this

I'm a customer experience professional with 5+ years in digital health operations, and I'm learning to build my own tools with AI.

I wanted to show that I understand how support teams actually work, from both sides:

- **The customer's side:** asking for help should be quick, and you should know right away that your request landed.
- **The team's side:** agents need to see what's new, decide what's urgent, track progress and share context with each other.

## Key features

- ✍️ Simple support form (name, email, subject, category, description)
- ✅ Instant confirmation with a ticket number
- 📊 Team dashboard with counts of New, In Progress and Resolved tickets
- 🔎 Filter tickets by status
- 🚦 Set priority (Low, Medium, High) and move tickets through each stage
- 📝 Internal notes that only the team sees
- 📱 Works on phones and desktops

## Built with

- **Next.js**: builds the web pages
- **Supabase**: the database where tickets are stored
- **Vercel**: puts the app online
- **Claude Code**: AI-assisted development (I described what I wanted, then reviewed, tested and refined it)

## What I learned

- **Connecting a front end to a database.** The web pages talk to Supabase using *environment variables*: private settings kept outside the code, so keys never end up on GitHub.
- **Troubleshooting a real bug.** At one point the app couldn't load any tickets. I traced it to the database URL: `/rest/v1` had been added to the end of it, and the code adds `/rest/v1` again on its own, so the address was broken. Removing the extra piece fixed it. It was a good reminder to check the simple things (like a setting) before assuming the code is wrong.
- **Thinking about privacy and access.** Deciding who can see and change tickets matters, even in a demo.

## What's next

- 🔐 **Add a login for the team dashboard**, so only the support team can view and update tickets

---

## Run it yourself

<details>
<summary><strong>Setup steps (click to expand)</strong></summary>

### 1. Create the database in Supabase

1. Sign in at [supabase.com](https://supabase.com) and click **New project**. Pick a name and a database password (save it somewhere safe), then wait a minute or two while it's created.
2. In the left sidebar, open **SQL Editor** and start a **New query**.
3. Open [`supabase/setup.sql`](supabase/setup.sql) from this project, copy everything, paste it into the editor and click **Run**. You should see "Success".
4. Open **Table Editor**: you should see a `tickets` table with six sample tickets.

### 2. Find your Supabase settings

You need two values. Click the **Connect** button at the top of your Supabase project (or look under **Project Settings → API Keys** and **Data API**):

- **Project URL**: looks like `https://abcdefgh.supabase.co` (don't add `/rest/v1` to the end)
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

### Database permissions (demo mode)

Supabase protects tables with rules called *Row Level Security*. Because this demo has **no login**, `setup.sql` creates rules that let **anyone with the public key**:

- **create** tickets (but only as "New", with no priority or notes, so customers can't set those)
- **view** all tickets (including names and emails)
- **update** tickets (status, priority, notes)

Nobody can **delete** tickets through the app.

This is fine for a portfolio demo with made-up data, but **don't use it for real customer information**. Before using it for real, add a login (for example with Supabase Auth) so only the support team can view and update tickets, and change the rules in `setup.sql` to match.

### Project layout

```
src/app/page.tsx              Customer page (home)
src/app/dashboard/page.tsx    Team dashboard page
src/components/               Building blocks: the form, dashboard, ticket details panel, header
src/lib/supabase.ts           Connects to Supabase using environment variables
src/lib/tickets.ts            Ticket categories, statuses, priorities and helpers
supabase/setup.sql            Paste into Supabase to create the database table
.env.example                  Template for your Supabase settings
```

</details>

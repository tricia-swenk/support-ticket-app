# 🎫 Mini Help Desk

**A simple support ticket app that shows both sides of customer service: an easy form for customers and a clear dashboard for the support team.**

### 👉 Try it live

- **Customer page:** [support-ticket-app-sngw.vercel.app](https://support-ticket-app-sngw.vercel.app)
- **Team dashboard:** [support-ticket-app-sngw.vercel.app/dashboard](https://support-ticket-app-sngw.vercel.app/dashboard)

> **Demo login for the team dashboard** (recruiters and visitors welcome!)
> - **Email:** `demo@minihelpdesk.app`
> - **Password:** shown on the [sign-in page](https://support-ticket-app-sngw.vercel.app/dashboard)
>
> The customer page is open to everyone, no login needed. This app uses made-up data only, so please don't enter real personal information.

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
- 🔐 Team login (Supabase Auth, email and password): only signed-in team members can view and update tickets, while customers can still submit without an account
- 📱 Works on phones and desktops

## Built with

- **Next.js**: builds the web pages
- **Supabase**: the database where tickets are stored
- **Vercel**: puts the app online
- **Claude Code**: AI-assisted development (I described what I wanted, then reviewed, tested and refined it)

## What I learned

- **Connecting a front end to a database.** The web pages talk to Supabase using *environment variables*: private settings kept outside the code, so keys never end up on GitHub.
- **Troubleshooting a real bug.** At one point the app couldn't load any tickets. I traced it to the database URL: `/rest/v1` had been added to the end of it, and the code adds `/rest/v1` again on its own, so the address was broken. Removing the extra piece fixed it. It was a good reminder to check the simple things (like a setting) before assuming the code is wrong.
- **Thinking about privacy and access.** Deciding who can see and change tickets matters, even in a demo. When I added the team login, customers could no longer read tickets, which meant they also couldn't read back their own new ticket number. I solved it with a small database function that saves the ticket and returns *only* the number.

---

## Run it yourself

<details>
<summary><strong>Setup steps (click to expand)</strong></summary>

### 1. Create the database in Supabase

1. Sign in at [supabase.com](https://supabase.com) and click **New project**. Pick a name and a database password (save it somewhere safe), then wait a minute or two while it's created.
2. In the left sidebar, open **SQL Editor** and start a **New query**.
3. Open [`supabase/setup.sql`](supabase/setup.sql) from this project, copy everything, paste it into the editor and click **Run**. You should see "Success".
4. Start another **New query**, paste in everything from [`supabase/add-login.sql`](supabase/add-login.sql) and click **Run**. This sets the permissions (who can create, view and update tickets).
5. Open **Table Editor**: you should see a `tickets` table with six sample tickets.

### 2. Set up the team login

1. In Supabase, go to **Authentication → Sign In / Providers** (called **Providers** in some versions) and make sure **Email** is turned on.
2. On the same page, turn **off** "Allow new users to sign up". This is important: there's no sign-up page in the app, but without this switch anyone could still create an account through Supabase directly and see the tickets.
3. Go to **Authentication → Users → Add user → Create new user**. Enter an email and password and tick **Auto Confirm User**. Do this for each team member, plus the demo account `demo@minihelpdesk.app` if you want a public demo login.

### 3. Find your Supabase settings

You need two values. Click the **Connect** button at the top of your Supabase project (or look under **Project Settings → API Keys** and **Data API**):

- **Project URL**: looks like `https://abcdefgh.supabase.co` (don't add `/rest/v1` to the end)
- **Publishable key**: starts with `sb_publishable_…` (older projects call this the **anon public** key; either works)

These keys are safe to use in a web browser *because* the database permissions decide what they can do. Never use the **secret** / `service_role` key in this app.

### 4. Run it on your computer (optional)

You need [Node.js](https://nodejs.org) 20 or newer.

1. Copy `.env.example` to a new file called `.env.local` and paste in your values:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
   NEXT_PUBLIC_DEMO_PASSWORD=the-demo-account-password
   ```
   `NEXT_PUBLIC_DEMO_PASSWORD` is optional. It's the demo account's password, shown on the sign-in page so visitors can try the dashboard. Leave it out to hide the demo login box.
   `.env.local` is ignored by git, so your keys never end up on GitHub.
2. Install and start:
   ```bash
   npm install
   ```
   ```bash
   npm run dev
   ```
3. Open http://localhost:3000 for the customer page and http://localhost:3000/dashboard for the team dashboard.

### 5. Put it online with Vercel

1. Sign in at [vercel.com](https://vercel.com) with your GitHub account.
2. Click **Add New… → Project** and import this repository.
3. Before clicking Deploy, open **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_DEMO_PASSWORD` (optional: the demo account's password)
4. Click **Deploy**. After about a minute you'll get a live link.

If you add or change the environment variables later (for example, a new demo password), go to **Deployments**, open the menu (⋯) on the latest one and choose **Redeploy** so the new values take effect.

### Database permissions

Supabase protects tables with rules called *Row Level Security*. [`supabase/add-login.sql`](supabase/add-login.sql) sets them up like this:

| Who | Create tickets | View tickets | Update tickets | Delete tickets |
|---|---|---|---|---|
| Customers (not logged in) | ✅ only through the form | ❌ | ❌ | ❌ |
| Team members (logged in) | ✅ | ✅ | ✅ | ❌ |

Customers save tickets through a database function called `create_ticket`. It always creates the ticket as "New" with no priority or notes, and sends back **only** the ticket number, so customers see their number without being able to read anyone's tickets.

The sign-in page is the friendly front door, but the real lock is in the database: without a login, Supabase refuses to return any tickets, even if someone skips the sign-in page.

**About the demo account:** anyone who uses the public demo login can view and update the sample tickets, so keep using made-up data only. To turn the public demo off, delete the demo user in Supabase and remove `NEXT_PUBLIC_DEMO_PASSWORD` from Vercel.

### Project layout

```
src/app/page.tsx              Customer page (home)
src/app/dashboard/page.tsx    Team dashboard page (sign-in required)
src/components/               Building blocks: the form, sign-in page, dashboard, ticket details panel, header
src/lib/supabase.ts           Connects to Supabase using environment variables
src/lib/tickets.ts            Ticket categories, statuses, priorities and helpers
supabase/setup.sql            Paste into Supabase to create the database table
supabase/add-login.sql        Paste into Supabase after setup.sql to set the login permissions
.env.example                  Template for your Supabase settings
```

</details>

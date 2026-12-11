# Follow-ups: lead follow-up tracker

A phone-first app for 5 salespeople. Each person logs in, sees who to call today,
taps to call or WhatsApp, writes a short note and picks the next follow-up date.

- **Screens:** Log in, Today (Late / Today / Coming up), All leads (search), Add lead, Lead page.
- **Data:** Supabase (`profiles`, `leads`, `notes`). Safety rules make sure each
  salesperson can only see and change their own leads.
- **Keys:** never in the code. They live in `.env.local` on your computer and in
  Vercel's Environment Variables. `.env.local` is ignored by git.
- **Data is dummy only:** 5 test salespeople (`aina@`, `ben@`, `kumar@`, `meiling@`,
  `farid@example.com`) and the 15 fake leads in `supabase/dummy-leads.csv`.
- **Stages:** New, Contacted, Demo booked, Quotation sent, Won, Lost.

## Step 1. Make the Supabase project

1. Go to https://supabase.com, sign in and click **New project**.
2. When it is ready, open **SQL Editor → New query**, paste everything from
   `supabase/schema.sql`, and click **Run**.
3. Open **Project Settings → API Keys**. You need three things:
   the **Project URL**, the **publishable key** (`sb_publishable_…`) and the
   **secret key** (`sb_secret_…`). Keep the secret key private.

## Step 2. Run it on your computer

```bash
npm install
cp .env.example .env.local     # then open .env.local and fill it in
npm run seed                   # loads the dummy salespeople and leads
npm run dev                    # open http://localhost:3000
```

In `.env.local`, `SEED_PASSWORD` is the password the 5 test salespeople will use.
Pick any password with 8 or more characters.

## Step 3. Put it online with Vercel

1. Push this folder to a new **private** GitHub repo.
2. In https://vercel.com click **Add New → Project** and pick that repo.
3. Under **Environment Variables** add only these:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `APP_TIMEZONE` = `Asia/Kuala_Lumpur`
   Do **not** add `SUPABASE_SECRET_KEY` or `SEED_PASSWORD` to Vercel.
4. Click **Deploy**. Open the link on your phone and log in.

Tip: on the phone, use "Add to Home Screen" so it opens like an app.

## Adding real salespeople later

Supabase → **Authentication → Users → Add user**. Tick "Auto confirm" and put the
person's name in the user metadata as `{"full_name": "Their Name"}`.

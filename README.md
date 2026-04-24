# Silent Auction MVP

Phase 1 silent auction app built with Next.js 14, Supabase, Stripe Payment Links, Resend, TypeScript, and Tailwind CSS.

## Environment Variables

Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

Fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
STRIPE_SECRET_KEY=
RESEND_API_KEY=
ADMIN_PASSWORD=
```

`ADMIN_PASSWORD` protects `/admin` with a simple cookie-based session. Winner payment links are generated in AUD in `lib/stripe.ts`.

## Supabase Setup

Run this SQL in the Supabase SQL editor:

```sql
create table bidders (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text not null unique,
  mobile text,
  created_at timestamptz default now()
);

create table items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  image_url text,
  starting_bid numeric not null,
  bid_increment numeric not null default 5,
  reserve_price numeric,
  close_time timestamptz not null,
  status text not null default 'open',
  current_highest_bid numeric,
  current_winner_id uuid references bidders(id),
  created_at timestamptz default now()
);

create table bids (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references items(id) not null,
  bidder_id uuid references bidders(id) not null,
  amount numeric not null,
  created_at timestamptz default now()
);
```

Enable Realtime for `items`:

```sql
alter publication supabase_realtime add table items;
```

The app uses the service role key for server-side inserts and admin operations. The browser uses the anon key for public item reads and Realtime item updates.

## Stripe and Resend

Add `STRIPE_SECRET_KEY` from Stripe. When an admin closes an item with a winner, the app creates a Stripe product, price, and Payment Link for the winning bid amount.

Add `RESEND_API_KEY` from Resend. The sender is `Silent Auction <onboarding@resend.dev>` in `lib/resend.ts`; replace it with a verified sender before production use.

## Run Locally

```bash
npm install
npm run dev
```

Open:

- Public auction: `http://localhost:3000`
- Bidder registration: `http://localhost:3000/register`
- Admin dashboard: `http://localhost:3000/admin`

## Build

```bash
npm run build
```

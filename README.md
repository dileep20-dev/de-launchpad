# DE Launchpad

A Next.js App Router starter for DE Launchpad, built with TypeScript, Tailwind CSS, and Supabase Auth.

## Requirements

- Node.js 20.9 or later and npm
- A Supabase project

## Run locally

1. Install Node.js if it is not already available in your environment.
2. Install project dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the project URL and anon/publishable key from **Supabase → Project Settings → API**.
4. Apply `supabase/migrations/20261215000000_initial_schema.sql` in the Supabase SQL Editor (or with the Supabase CLI).
5. In **Supabase → Authentication → URL Configuration**, set the site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to the redirect URL allow list.
6. Start the development server with `npm run dev`, then open `http://localhost:3000`.

The account form supports email/password sign-up and sign-in. New accounts receive a profile row through the database trigger; set up email confirmation in Supabase Auth as desired. A logged-in user can see their profile and access state at `/dashboard`.

## Data access and payment security

RLS is enabled on all application tables. Track metadata is readable without a paid account, but resource rows are selectable only by authenticated users whose profile has `has_paid = true`. Profile updates are column-limited so users cannot change `has_paid` or their email from the client. Payment records are read-only to their owner; payment creation, status changes, and granting paid access must happen on a trusted server after verifying the payment provider webhook/signature. Never expose the Supabase service-role key in browser code.

## Image assets

Track and brand artwork is in `public/images/` and is served from `/images/`.

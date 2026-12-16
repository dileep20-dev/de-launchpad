# DE Launchpad

A Next.js App Router starter for DE Launchpad, built with TypeScript, Tailwind CSS, and Supabase Auth.

## Requirements

- Node.js 20.9 or later and npm
- A Supabase project

## Run locally

1. Install Node.js if it is not already available in your environment.
2. Install project dependencies with `npm install`.
3. Copy `.env.example` to `.env.local`. Set the Supabase project URL and anon/publishable key from **Supabase → Project Settings → API**, plus the service-role key, Razorpay key ID, key secret, and webhook secret. Keep all values without the `NEXT_PUBLIC_` prefix server-only.
4. Apply every SQL file in `supabase/migrations/` in filename order in the Supabase SQL Editor (or with the Supabase CLI), then run `supabase/seed.sql`.
5. In **Supabase → Authentication → URL Configuration**, set the site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to the redirect URL allow list.
6. Start the development server with `npm run dev`, then open `http://localhost:3000`.

The account form supports email/password sign-up and sign-in. New accounts receive a profile row through the database trigger; set up email confirmation in Supabase Auth as desired. A logged-in user can see their profile and access state at `/dashboard`.

## Razorpay enrollment checkout

The enrollment button requires a signed-in user. `POST /api/checkout/create-order` creates a Razorpay order for ₹5,000 (500,000 paise) and saves its user/order association before returning the order to Checkout. In the Razorpay dashboard, add `https://<your-domain>/api/webhooks/razorpay` as a webhook URL, subscribe to `payment.captured` (and optionally `order.paid`), and set the matching webhook secret in `RAZORPAY_WEBHOOK_SECRET`. The webhook verifies the raw-body HMAC signature and expected amount/currency before marking the payment captured and unlocking the associated profile. Use test-mode Razorpay credentials for local or staging tests. Do not grant access from the browser checkout callback; the signed webhook is authoritative.

The PWA manifest is served at `/manifest.webmanifest`. On iOS, students can use Safari’s **Add to Home Screen** action; Android installation is available through a compatible browser when served over HTTPS.

## Student resources and admin

The seed adds the six curriculum tracks, five module notes per track, and ten assessment questions per track; rerun it after applying the LMS migration to populate existing environments. Paid students start with SQL and unlock each subsequent track by passing its ten-question assessment with at least 70%. Each module’s resources must be marked complete before a student can take that track’s assessment. Passing attempts receive a downloadable completion certificate. Resource content is rendered as Markdown without raw HTML and video URLs are limited to YouTube hosts.

Set the server-only `ADMIN_EMAIL` to the exact email for the admin’s Supabase Auth account. That account can open `/admin` to create, edit, and delete notes, YouTube links, and Interview Prep Q&A, and assign resources to Modules 1–5. Admin server actions verify the signed-in user again and write with the server-only service role key; keep that key out of client code and public environment variables. Admins can review all tracks without completing earlier assessments.

## Data access and payment security

RLS is enabled on all application tables. Track metadata is readable without a paid account, but resource rows are selectable only by authenticated users whose profile has `has_paid = true`. Profile updates are column-limited so users cannot change `has_paid` or their email from the client. Payment records are read-only to their owner; payment creation, status changes, and granting paid access must happen on a trusted server after verifying the payment provider webhook/signature. Never expose the Supabase service-role key in browser code.

## Image assets

Track and brand artwork is in `public/images/` and is served from `/images/`.

## Analytics and daily rollups

Apply `supabase/migrations/20261216000000_analytics_pipeline.sql` after the initial schema migration. Set `NEXT_PUBLIC_AMPLITUDE_API_KEY` to the Amplitude project key; client events are sent to Amplitude and persisted to Supabase through `POST /api/events`. Payment success is emitted server-side only after the Razorpay webhook verifies and records the captured payment.

Set a long random `CRON_SECRET` in the server environment. `vercel.json` schedules a daily run at 00:05 UTC; Vercel sends the `Authorization: Bearer <CRON_SECRET>` header when that variable is configured. Other schedulers can call the endpoint with that header or `x-cron-secret: <CRON_SECRET>`. The workflow rolls up the previous UTC day by default; pass `?date=YYYY-MM-DD` to backfill a date. `/admin/analytics` is restricted to the signed-in `ADMIN_EMAIL` and shows all-time signup, paid conversion, and revenue KPIs, top track/resource engagement, daily rollups, and Amplitude setup status.

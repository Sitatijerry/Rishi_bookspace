# Rishi Bookspace

Production-ready bookshop and reader MVP using Next.js App Router, Tailwind, shadcn/ui, Supabase (Postgres, Auth, Storage), Stripe (Checkout + Webhooks), Resend, and Vercel.

## Stack
- Next.js App Router (`src/app`), TypeScript, Tailwind v4
- shadcn/ui components
- Supabase: Postgres, Auth, Storage, RLS
- Stripe: Checkout, webhook-based entitlements
- Resend: welcome email
- Vercel: hosting

## Features
- Public pages: `landing`, `pricing`, `booklist`
- Auth: sign up, sign in, reset password
- Protected app: reader dashboard
- Data: `books`, `chapters`, `profiles`, `entitlements`, `reader_progress`
- Row Level Security: users access only their data
- CRUD via Server Actions
- Reader view with progress tracking
- Private storage for book assets
- Welcome email on signup
- Stripe Checkout + webhook-based entitlements

## Setup
1. Clone and install
   - `npm install`
2. Create project in Supabase and copy `Project URL`, `anon key`, and `service role key`
3. Environment variables: copy `.env.example` to `.env.local` and fill
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_STRIPE_PRICE_ID`
   - `NEXT_PUBLIC_APP_URL` (e.g., `http://localhost:3000` or production URL)
4. Supabase SQL: run migration `supabase/migrations/0001_init.sql`
   - In Supabase SQL editor, paste and run the file content
   - Creates schema `app`, tables, RLS policies, and private bucket `book-assets`
5. Resend: create account, get API key, add `RESEND_API_KEY`
6. Stripe:
   - Create product and recurring price, set `NEXT_PUBLIC_STRIPE_PRICE_ID`
   - Create webhook endpoint pointing to `https://your-domain/api/stripe/webhook` with event `checkout.session.completed`
   - Copy signing secret into `STRIPE_WEBHOOK_SECRET`
7. Vercel:
   - Import repo, set env vars, enable Serverless Functions (default)
   - Ensure `STRIPE_WEBHOOK_SECRET` and `SUPABASE_SERVICE_ROLE_KEY` are marked as sensitive

## Development
- `npm run dev` to start locally
- Visit `http://localhost:3000`

## Data Model
- `app.profiles(id, email, plan)`
- `app.books(id, title, author, description, published, asset_path, created_by)`
- `app.chapters(id, book_id, title, idx, is_preview, content_path, created_by)`
- `app.entitlements(user_id, product, active)`
- `app.reader_progress(user_id, chapter_id, progress)`

## Stripe Entitlements
- Checkout session on `/api/checkout`
- Webhook on `/api/stripe/webhook` updates `app.entitlements` for matching user email

## Manual Verification Checklist
- Supabase
  - Create project and run SQL migration
  - Confirm `book-assets` bucket exists and is private
  - Test RLS by querying as different users
- Auth
  - Sign up, confirm profile row exists
  - Sign in/out flows work
  - Reset password email sends; update password page works
- CRUD
  - Create a book under Dashboard, see it listed
  - Create chapters with preview and non-preview flags
  - Upload chapter asset and verify storage object path
- Reader
  - Browse public books list; see preview chapters available
  - Save progress on a chapter and verify row in `app.reader_progress`
- Resend
  - Signup triggers welcome email
- Stripe
  - Click Buy on Pricing; complete Checkout
  - Webhook receives event; entitlement row is created/updated
  - Reader unlocks non-preview chapters for entitled user
- Vercel
  - Deploy, set env vars, test all routes in production

## Notes
- Server actions use Supabase clients with session cookies
- Private storage URLs are signed for 60 seconds in reader view
- Webhook runs on `nodejs` runtime

## Scripts
- `npm run dev` – start dev server
- `npm run build` – build
- `npm start` – start production

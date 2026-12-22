# NOCTO – Night Kitchen

React + Vite customer menu with a Supabase-backed global kitchen availability status.

## Kitchen availability setup

1. Create a Supabase project and run [`supabase/migrations/20261223000000_kitchen_availability.sql`](./supabase/migrations/20261223000000_kitchen_availability.sql) in its SQL editor (or apply it with the Supabase CLI). It creates one global status, defaults it to `OFFLINE`, enables Realtime, and applies row-level security.
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` plus `VITE_SUPABASE_ANON_KEY` to the project URL and publishable/anon key. Never put a Supabase service-role key in the frontend.
3. Create an admin user in Supabase Auth. Using a trusted server/admin interface, set that user's **app_metadata** to include `"role": "admin"`. Do not use user-editable `user_metadata` for authorization.
4. Start the app with `npm run dev`. The customer page is at `/`; the admin sign-in and control are at `/admin`.

The public app can read the single status row. Only authenticated users whose trusted JWT `app_metadata.role` is `admin` can update it; the same restriction is enforced by RLS. Realtime keeps connected customers in sync. If Supabase or Realtime is unavailable, the status is treated as unverified and adding items or increasing quantities is disabled. Kitchen availability is never derived from opening hours.

The existing cart is frontend-only and has no order-submission or checkout backend. This feature gates cart additions while the kitchen is offline or unverified; any future order-creation endpoint must also enforce the kitchen status server-side.

## Local development

```sh
npm install
npm run dev
npm run lint
npm run build
```

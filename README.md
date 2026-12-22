# NOCTO – Night Kitchen

React + Vite customer menu with a Supabase-backed global kitchen status and frontend-only cart.

## Supabase setup

1. Sign in at [supabase.com/dashboard](https://supabase.com/dashboard), choose **New project**, select an organisation, enter a project name, set a strong database password, choose a region, and wait for provisioning to finish. Keep the project URL and public publishable/anon key available from **Project Settings → API Keys**.
2. In the Supabase SQL Editor, run `supabase/migrations/20261223010000_kitchen_settings_allowlist.sql`. If applying migrations through a migration runner, apply files in timestamp order. This creates the single OFFLINE settings row, private admin allowlist, RLS policies and admin-check function; it also enables Realtime and migrates/removes the earlier `kitchen_availability` table if present.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These are public client settings. Never put a Supabase service-role key in the frontend.
4. In Supabase **Authentication → Users**, create the authorised admin account and confirm it is active. The app intentionally has no public admin sign-up form.
5. Copy that user's UUID from the Auth user list and add only that ID to the allowlist using the SQL Editor:

   ```sql
   insert into public.kitchen_admin_allowlist (user_id)
   values ('REPLACE_WITH_AUTH_USER_UUID');
   ```

   The allowlist has no browser/client access. Add or remove IDs using the project-owner SQL Editor or trusted server-side admin code. The database checks this allowlist for every status update; the frontend admin check is only for showing the controls.
6. Confirm `kitchen_settings` is included in the `supabase_realtime` publication (the migration adds it), then restart Vite after changing `.env.local`. Sign in at `/admin`.

The database defaults to OFFLINE. **Go Live** requires confirmation; **Go Offline** also saves the current closure message and requires confirmation. Going Live clears the prior closure message to avoid showing stale closure information later. Public clients can read the settings but cannot update them. The service-role key is never needed by this frontend.

If Supabase configuration, the row, or Realtime cannot be verified, the customer site fails closed and disables cart additions and quantity increases. Status is manually controlled and is never derived from opening hours. Free delivery and the vegetarian menu are unchanged.

The cart is frontend-only. It does not submit orders or process payments.

## Local development

```sh
npm install
npm run dev
npm run lint
npm run build
```

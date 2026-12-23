# NOCTO – Night Kitchen

React + Vite customer menu with a Supabase-backed catalog, kitchen status, and frontend-only cart.

## Supabase setup

1. Sign in at [supabase.com/dashboard](https://supabase.com/dashboard), choose **New project**, select an organisation, enter a project name, set a strong database password, choose a region, and wait for provisioning to finish. Keep the project URL and public publishable/anon key available from **Project Settings → API Keys**.
2. In the Supabase SQL Editor, run `supabase/migrations/20261223010000_kitchen_settings_allowlist.sql`. If applying migrations through a migration runner, apply files in timestamp order. This creates the single OFFLINE settings row, private admin allowlist, RLS policies and admin-check function; it also enables Realtime and migrates/removes the earlier `kitchen_availability` table if present.
3. After the kitchen settings migration, run `supabase/migrations/20261223020000_product_availability.sql`. It seeds availability for the 27 existing menu products without overwriting existing statuses, applies public-read and allowlisted-admin update policies, and adds the table to Realtime.
4. Run `supabase/migrations/20261223030000_menu_management.sql`, then `supabase/migrations/20261223040000_product_image_removal.sql`. The catalog migration preserves the existing 27 product IDs and menu data, backfills missing availability rows without overwriting existing statuses, creates catalog RLS and Realtime, and configures Storage. The image-removal migration allows published products to have a NULL image reference, updates the admin save function and customer read policies, and leaves image files in Storage.
5. Apply `supabase/migrations/20261224010000_delivery_locations_addresses.sql` after the existing migrations. It creates RLS-protected delivery locations, customer profiles and saved customer addresses, but deliberately does not seed any delivery locations. Admins add actual service areas in **Admin → Delivery Locations**; customers manage their own addresses at `/addresses`.
6. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. These are public client settings. Never put a Supabase service-role key in the frontend.
7. Configure customer email OTP in **Authentication → Sign In / Providers → Email**. The customer flow calls `signInWithOtp()` with account creation enabled and verifies the six-digit token with `verifyOtp()`; it does not use passwords or SMS. Confirm email sign-in/OTP is enabled in the project dashboard, and keep email/password authentication enabled because the protected `/admin` login still uses it. Edit the email template to render the token with `{{ .Token }}` rather than sending only a confirmation link. The app provides `/login` and `/verify-otp`; it does not generate or verify codes itself.
8. In **Authentication → URL Configuration**, set the Site URL to the deployed customer-site origin and add the local development origin (for example `http://localhost:5173`) and deployed origin to the redirect URL allowlist. The current OTP flow verifies an entered code and does not request an email redirect, but these URL settings should still match the app origins used by the project.
9. Configure a trusted custom SMTP provider under **Project Settings → Auth → SMTP Settings** for production delivery. Verify sender identity and domain authentication (SPF/DKIM) with the provider. Supabase's default email service can have restrictive delivery limits; production delivery has not been configured or verified by this project.
10. Review **Authentication → Settings** for OTP expiry and email rate limits. Choose a short expiry appropriate for the business and verify the server-side limits against expected traffic. The UI applies a 60-second resend cooldown, but Supabase's server-side limits remain authoritative; current remote expiry and rate-limit values have not been inspected.
11. Customer addresses remain private under RLS. A saved address retains a location-name snapshot; if a location is archived or becomes non-serviceable, the address remains intact but cannot be used for a future order until the customer selects another serviceable location. No checkout or order-creation operation is included; future order creation must revalidate the location inside a database transaction and persist an order-address snapshot.
12. In Supabase **Authentication → Users**, create the authorised admin account and confirm it is active. The app intentionally has no public admin sign-up form.
13. Copy that user's UUID from the Auth user list and add only that ID to the allowlist using the SQL Editor:

   ```sql
   insert into public.kitchen_admin_allowlist (user_id)
   values ('REPLACE_WITH_AUTH_USER_UUID');
   ```

   The allowlist has no browser/client access. Add or remove IDs using the project-owner SQL Editor or trusted server-side admin code. The database checks this allowlist for every status update; the frontend admin check is only for showing the controls.
14. Confirm `kitchen_settings`, `product_availability`, `menu_catalog_state`, and `delivery_locations` are included in the `supabase_realtime` publication. Verify the `nocto-menu-images` bucket is public-read with the expected 10 MB/JPEG-PNG-WebP limits. Inspect policies on `storage.objects` that apply to `anon` and `authenticated`, including restrictive policies that could block admin writes. The migration adds bucket-scoped restrictive write guards to prevent broader permissive policies from granting non-admin writes; it does not drop unrelated policies. Test that anonymous upload/update/delete is denied, an allowlisted admin can write, and public image URLs load. Customers refetch only catalog rows allowed by RLS. Restart Vite after changing `.env.local`, then sign in at `/admin`.

Replaced and failed-upload images are retained in Storage. The browser does not delete image objects because its reference-check and delete requests cannot be made atomic. Remove an object manually only after confirming that no product references its Storage path.

The database defaults to OFFLINE. **Go Live** requires confirmation; **Go Offline** also saves the current closure message and requires confirmation. Going Live clears the prior closure message to avoid showing stale closure information later. Public clients can read the settings but cannot update them. The service-role key is never needed by this frontend.

If Supabase configuration, kitchen status, product availability, catalog data, or Realtime cannot be verified, the customer site fails closed and disables cart additions and quantity increases for affected items. Kitchen status is manually controlled and is never derived from operating hours. Nocto's displayed hours are 8 PM–3 AM. Products remain strictly pure vegetarian and delivery remains free.

The cart is frontend-only. It does not submit orders, process payments, or manage order history. Archived products remain in the database; no product or historical order record is physically deleted by the dashboard.

## Local development

```sh
npm install
npm run dev
npm run lint
npm run build
```

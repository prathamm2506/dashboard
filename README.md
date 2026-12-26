# Sales Dashboard (Next.js + Supabase)

Dashboard data is stored in Supabase; email/password signup and login use Supabase Auth. Reads, writes, date filtering, totals, and charts run in the browser. No database triggers, stored procedures, or server-side service key are used. The first signed-in user session gets a starter dataset, which can be edited or deleted.

## Configure Supabase

1. Create a Supabase project.
2. In **Project Settings → API**, copy the project URL and the publishable key (or legacy anon key) into a local `.env.local` file, following `.env.example`.
3. In the Supabase SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql).
4. In **Authentication → URL Configuration**, set the Site URL to your app origin (for local development, `http://localhost:3000`) and add that origin to the redirect URL allow-list.
5. Start the app with `npm install` and `npm run dev`, then open `http://localhost:3000/signup`.

Email confirmation follows your Supabase Auth settings. When confirmation is enabled, users will need to confirm their email before signing in. The app expects the five data tables and `dashboard_meta` created by the SQL schema.

## Important security warning about disabled RLS

The SQL schema disables RLS as requested, and grants table access to authenticated users only. **RLS being off means the database does not enforce per-user ownership:** every authenticated account can access or modify rows belonging to every other account if it can query the public API. The `owner_id` query filter in this app is only an application convention, not a security boundary. Do not use this configuration for sensitive or production data. The safe multi-user setup is to enable RLS and add owner-scoped policies; that is intentionally not included here. Never put a Supabase `service_role` key in this frontend app.

The public anon/publishable key is intended for browser use. The SQL revokes table grants from `anon`; authenticated sessions are needed for table operations.

## Run and build

```bash
npm install
npm run dev
```

Production build: `npm run build && npm start`. Requires Node.js 18.18 or newer.

## Data model

Each business record is kept as a JSONB `data` value in one of `customers`, `vendors`, `products`, `orders`, or `leads`; `(owner_id, id)` is its primary key. Orders store the sales/purchase mode with the record. The frontend performs all calculated totals and derived display metrics.

# Pulse

Pulse is a personal finance dashboard built with React, TypeScript, Vite, Tailwind CSS, and Supabase.

## Features

- Authentication (Supabase email/password)
- Dashboard with balance, income/expense trends, and recent transactions
- Transaction management (add, edit, delete, filter)
- Monthly budgets with per-category limits
- Analytics and spending breakdowns
- Savings goals and contribution tracking
- "Money Wrapped" monthly summary card
- Profile/settings (name, currency, theme)

## Tech stack

- React 19 + TypeScript
- Vite
- Tailwind CSS
- Supabase (`@supabase/supabase-js`) for auth and data
- Recharts, Framer Motion, Lucide icons

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project and run the schema:

   - Open the Supabase SQL editor
   - Run [`supabase/schema.sql`](./supabase/schema.sql)

3. Configure environment variables:

   ```bash
   copy .env.example .env
   ```

   Set:

   ```env
   VITE_SUPABASE_URL=your-supabase-project-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — start Vite dev server
- `npm run build` — typecheck and build
- `npm run lint` — run Oxlint
- `npm run preview` — preview production build

## Project structure

- `src/pages/` — route pages (Dashboard, Transactions, Budgets, Analytics, Savings, Money Wrapped, Settings)
- `src/components/` — shared UI and layout components
- `src/hooks/` — data/derived-state hooks (Supabase-backed)
- `src/context/` — auth context
- `src/lib/` — Supabase client and utilities
- `src/types/` — app and database types
- `supabase/schema.sql` — database schema + RLS policies

## Notes

- The app expects the Supabase tables/policies defined in `supabase/schema.sql`.
- Profile rows are created automatically on signup via a database trigger in the schema.

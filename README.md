# Table Tennis Centre — Attendance App (Next.js + Prisma + Vercel)

Full-stack attendance management application built for **Vercel Free (Hobby) Tier** deployment with PostgreSQL (Neon / Supabase).

## Included Screens
1. **Public Live Attendance (`/`)**: Hero banner and live table of currently checked-in members across all centres.
2. **Login (`/login`)**: Email or mobile number + password authentication with role-based routing.
3. **Member Dashboard (`/dashboard`)**: Check In / Check Out action cards and live Today's Summary.
4. **Admin Live Attendance (`/admin/live`)**: Filterable by centre (`All Centres`, `Main Centre`, `City Sports Hub`, `East Centre`).
5. **Admin Centres & Add Centre (`/admin/centres` & `/admin/centres/new`)**: Manage and create centres.
6. **Admin Users & Reports (`/admin/users` & `/admin/reports`)**: Member directory and attendance analytics.

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your `DATABASE_URL` and `JWT_SECRET`:
   ```bash
   cp .env.example .env
   ```
3. Push the Prisma schema to Postgres and seed initial demo data:
   ```bash
   npm run db:push
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Demo Credentials (after seeding)
- **Admin**: `admin@ttcentre.com` / `password123`
- **Member**: `arun@example.com` (or `9876543210`) / `password123`

## Deploying to Vercel
1. Push this folder to a GitHub repository.
2. Import the repository into Vercel.
3. Connect **Neon Postgres** or **Supabase** from the Vercel Storage / Marketplace tab (sets `DATABASE_URL` automatically) and add `JWT_SECRET` and `CRON_SECRET` in Environment Variables.
4. Deploy! Vercel automatically runs `prisma generate && next build`.

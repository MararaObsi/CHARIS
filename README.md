# CHARIS

CHARIS is a production-style tea business operations platform designed for daily sales logging, expense tracking, and auditor controls.

## Features

- Warm tea-inspired landing experience with leadership cards and mobile-first layout
- Staff dashboard for logging cups sold and operational expenses
- Auditor dashboard with weekly revenue performance, dynamic pricing, and expense audit actions
- PWA install prompt, offline caching, and app-like experience
- Schema definitions ready for MongoDB Atlas via Mongoose
- API route examples for sales logging, expense tracking, and settings updates

## Tech stack

- Next.js App Router
- Tailwind CSS
- Mongoose + MongoDB Atlas
- Lucide, Sonner, Recharts
- Progressive Web App support

## Local setup

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and configure your environment values.

## Environment variables

```env
MONGODB_URI=your_mongodb_connection_string
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

## Project structure

```text
app/
  admin/
  api/
  dashboard/
  login/
  register/
  globals.css
  layout.tsx
  page.tsx
components/
  install-prompt.tsx
lib/
  db.ts
  mock-data.ts
  models/
  types.ts
public/
  manifest.json
  sw.js
  icon-192.svg
  icon-512.svg
```

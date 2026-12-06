# CHARIS

A fellowship and team management app for FOCUS at Jimma University Institute of Technology. Members manage their own records, profile photos, and issues; administrators publish announcements, review website contact messages, manage accounts, view team activity, and download weekly PDF reports.

## Project folders

- `client/` — Next.js website and user dashboards
- `server/` — Express API, MongoDB models, authentication, and weekly PDF reports

The app uses the FOCUS JIT blue brand palette and a shared light/dark theme preference across the homepage and dashboards. Members see unread announcements in their dashboard notifications; opening the notification panel marks them as read. Members receive read receipts on issues, can edit their own messages, and can choose to delete a message for themselves or for everyone. Member messages can include one JPEG, PNG, WebP, or PDF attachment up to 3 MB; attachment contents are retrieved only by the message sender or an administrator. Profile photos are compressed in the browser and stored with the member account. Public website contact-form submissions are visible only to the administrator in the admin dashboard.

The homepage footer includes social links. Replace the platform URLs in `client/app/page.tsx` with the official CHARIS account links when available.

The home page uses sample leader names, roles, and portraits. Replace them with the real leadership details in `client/app/page.tsx` and `client/public/leaders/`.

## Connect MongoDB Atlas

1. Create a MongoDB Atlas database and database user.
2. In Atlas Network Access, allow the IP address where the server runs.
3. Copy `.env.example` to `.env.local` in the project root.
4. Add your Atlas connection string to `MONGODB_URI`.
5. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD`. The first server startup creates this one admin account.
6. Replace `SESSION_SECRET` with a private value of at least 32 characters. To generate one, run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

Keep `.env.local` private; it is ignored by Git.

## Run locally

Install dependencies once from the project root:

```powershell
npm install
```

In the first terminal, start MongoDB-connected Express:

```powershell
npm run dev:server
```

In a second terminal, start the website:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Choose **Get started** to sign in; users can create an account from the sign-in page.

## Weekly report

Choose any date in the admin dashboard to see that week’s Monday–Saturday totals and each leader’s cups and money collected. **Download weekly report** creates a PDF for the same week.

## Deploy

Deploy the repository as two services: run the website with `npm run start` and the API with `npm run start:server`. Set the server environment variables from `.env.example`; change `FRONTEND_ORIGIN` to the website’s HTTPS origin. Set `NEXT_PUBLIC_API_URL` to the public Express API URL plus `/api` when building the client. Use HTTPS for the deployed app.

```powershell
npm run build
npm run start
npm run start:server
```

# DAYLINK — Full-stack starter

A responsive Uzbek/Russian daily planner with animated UI, dark/light themes, user accounts, SQLite persistence, task CRUD and installable PWA foundation.

## Requirements
- Node.js 20.9 or newer
- npm

## Setup (Windows PowerShell / VS Code terminal)

```powershell
# 1. Install packages
npm install

# 2. Create local environment file
Copy-Item .env.example .env

# 3. Create database tables and generate Prisma Client
npx prisma migrate dev --name init

# 4. Start development server
npm run dev
```

Open http://localhost:3000.

If using Git Bash:
```bash
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run dev
```

## Features
- Registration and login; passwords hashed with bcrypt
- Signed, HTTP-only, same-site session cookie
- Per-user tasks stored in SQLite through Prisma
- Create, complete, filter, search and delete tasks
- Uzbek and Russian interface; preference stored in database
- Dark/light theme; preference stored in database
- Responsive desktop/tablet/mobile layouts
- Motion transitions and reduced-motion accessibility
- PWA manifest and conservative service worker (does not cache API responses)

## Useful commands
```bash
npm run db:studio  # inspect local database
npm run build      # production build
npm start          # run production server
```

## Database
SQLite is selected so the app runs locally without a hosted database account. Database file is created under `prisma/dev.db`. For production/multi-instance deployment, migrate to PostgreSQL and use a managed database (for example Supabase/Neon); SQLite on an ephemeral serverless filesystem is not a production persistence strategy.

## Security and production checklist
- Replace `AUTH_SECRET` with a unique random secret of 32+ characters.
- Use HTTPS in production.
- Add rate limiting to login/register endpoints and email verification/password reset before public launch.
- Add database backups, monitoring, automated tests, privacy policy and terms.
- Configure real 192x192 and 512x512 PWA icons before store-like installation.
- The service worker intentionally avoids caching `/api/*` to prevent private data from being stored in a shared cache.
- Calendar is currently a date/task overview, not a full drag-and-drop calendar; reminders and push notifications are future modules.

This is a working local MVP foundation, not yet a production-audited service.

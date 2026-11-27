# JOSEPHITE ONE

**Connecting Every Student. Empowering Every Opportunity.**

A digital campus engagement platform concept. **Independent student project. Not an official St. Joseph's University product, and not endorsed by or integrated with the university.**

## Quick start

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173

Other commands: `npm run build` (typecheck + production build), `npm run preview` (serve the build on http://localhost:4173), `npm run typecheck`.

## Getting started

The app ships **empty**: no sample events, clubs, opportunities, projects, announcements or accounts. Create an account on the Register page and choose an account type (student, organizer or admin). Roles are self-selected in this local build; a real backend must assign them. Admins and organizers create the content students see.

## What works

- Landing page, register, login and forgot-password screens with validation
- Role-based access (student, organizer, admin) with guarded routes
- Dashboard, notifications (bell + page), announcements
- EventFlow: search, filter, sort, details, register, waitlist, cancel, "My events"
- ClubSphere: search, categories, details, membership applications (admins approve or reject)
- Opportunity Radar: organizers/admins post listings; students search, filter, save, mark applied
- Project Match: list projects, skill-match %, request to join, invite registered students
- Josephite Passport: timeline, add entries, admin verification
- CampusCare: submit requests, status tracking, cancel (admins update status)
- Profile: edit details, skills, interests, theme (light/dark/system), notification preferences
- Organizer: create, edit, delete events, attendance marking
- Admin: stats, users (role/suspend), events, clubs, announcements, verification, charts, CSV export

## Limitations (read this)

- **Authentication is not secure.** Passwords are neither stored nor verified. Anyone can log in with a registered email. Do not use real passwords.
- **All data lives in your browser's localStorage.** It is per-browser, not shared between users, and can be cleared (Profile > Reset local data).
- There is no built-in content. Events come from organizers, clubs and announcements from admins, opportunities from organizers/admins, and projects from students. Pages show empty states until someone adds data.
- "Mark as applied", invitations, join requests, club applications and support requests are tracked locally only. Nothing is sent to anyone.
- Passport entries you add are **self-reported** until an admin marks them verified. This is a local workflow, not real credential checking.
- No emails are sent. Certificate files are not uploaded.
- CampusCare does not reach real staff. Use official channels for urgent matters.

## Project structure

```
src/
  components/   Reusable UI (Button, Card, Modal, Tabs, toasts...)
  context/      AppContext: all state + actions (the one place to swap for an API)
  data/         Form option lists (no sample records)
  hooks/        useLocalStorage
  layouts/      AppLayout (sidebar, top bar, notifications)
  pages/        One file per module
  types/        Shared TypeScript types
  utils/        Helpers
```

## Adding a real backend later

All reads and writes go through `src/context/AppContext.tsx` (backed by `src/hooks/useLocalStorage.ts`). Replace those with API calls (REST, Supabase, Firebase, etc.), add real authentication with hashed credentials and server-side authorisation, and enforce roles on the server.

## Stack

React 18, TypeScript, Vite, Tailwind CSS 3, React Router 6, Lucide React, Framer Motion, Recharts. Fonts: Inter and Plus Jakarta Sans (bundled via Fontsource, no external requests).

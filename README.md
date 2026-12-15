# Crowd Management System — Dashboard

A responsive single-page dashboard for live crowd analytics: login, live occupancy, footfall, dwell time,
time-series charts, demographics, paginated entry/exit records and real-time Socket.IO alerts.

Built with **Next.js 16 (App Router) · React 19 · MUI 9 · Recharts · socket.io-client · TypeScript**.

**Live demo:** https://crowd-management-one.vercel.app/

## Run locally

```bash
npm install
cp .env.example .env.local   # optional; defaults to the staging API
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build`, `npm start`, `npm run lint`.

Staging test accounts (from the brief): `test@test.com` / `dummy@example.com`, password `1234567890`.

## What's in it

| Screen | Highlights |
| --- | --- |
| **Login** | Email + masked password with visibility toggle, inline error on failure, redirect to dashboard on success, session-expiry message. |
| **Overview** | Live occupancy (updated over Socket.IO), today's footfall and average dwell with *vs yesterday* indicators, occupancy timeline (today vs yesterday), male/female demographics timeline, live gender split donut, per-zone occupancy and a real-time activity feed. |
| **Crowd Entries** | Server-side paginated table (10/25/50 per page) with visitor, gender, zone, entry, exit, dwell time, "Still inside" state, and Today / 24h / 7d ranges. |
| **Shell** | Venue switcher (from `/api/sites`), live connection indicator, alert bell with unread count, responsive drawer on mobile. |

## Architecture

```
src/
  app/
    login/             public route
    (app)/             protected group: auth guard + venue + live providers + shell
      dashboard/
      entries/
  components/          AppShell, StatCard, ChartCard, ChartTooltip, AlertItem, CrowdArt
  lib/
    api.ts             typed fetch client; attaches the Bearer token, signs out on 401
    auth.tsx           token storage, JWT-expiry auto sign-out
    site.tsx           venue list + selection (persisted)
    live.tsx           single Socket.IO connection: `alert` + `live_occupancy`
    useDashboard.ts    parallel analytics fetches + 2-minute refresh
    format.ts          timezone-aware date helpers (dayjs), dwell/number formatting
  theme/theme.ts       MUI theme and palette
```

Notes on decisions:

- **Everything comes from the API.** The UI computes nothing the backend should own; the only derived values are
  comparisons (percent change) and splitting the returned hourly buckets into today / yesterday.
- **"Today" is the venue's own calendar day** (using the site's `timezone`), not the browser's.
- **Real-time without polling.** `live_occupancy` drives the live occupancy number, gender split and zone bars;
  `alert` events feed the activity feed and bump footfall for each new `entry`. Analytics are re-fetched only
  every 2 minutes to stay consistent with the backend.
- **Security.** The JWT is kept in `localStorage`, is never logged, and is dropped on logout, on a 401, or when its
  `exp` passes. All routes except `/login` are guarded.
- **Resilience.** Metrics load independently (`Promise.allSettled`), so one failing endpoint doesn't blank the page;
  errors offer a retry.

## Configuration

| Variable | Default |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://hiring-dev.internal.kloudspot.com` |

The backend allows cross-origin requests, so the browser talks to it directly (REST and WebSocket on the same host).

## Deploy

Vercel: import the repo, keep the defaults, optionally set `NEXT_PUBLIC_API_URL`. Netlify/Render work with
`npm run build` and the Next.js runtime.

## Design

A deliberately un-"tech" palette: parchment surfaces, pine-green chrome, clay/terracotta accent, ochre and sage for
severity. Headings use Fraunces (serif), body text Hanken Grotesk.

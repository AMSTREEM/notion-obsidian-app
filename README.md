# FORMA

FORMA is a personal operating system: a flexible workspace for notes and knowledge, connected to practical tools for tasks, habits, goals and projects.

## Current status

This repository contains the first deployable frontend foundation. It is an interactive preview, not yet the complete product:
- Responsive application shell and navigation
- Overview dashboard
- Local task and habit interactions
- Quick capture saved in the browser
- Light/dark theme toggle
- Placeholder destinations for the larger modules

Data in this foundation is stored in the current browser only. There is no account system, cloud sync, shared workspace, or production database yet.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, npm.

```bash
npm install
npm run dev
```

## Build

```bash
npm run typecheck
npm run build
npm run preview
```

## Cloudflare Pages

- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Production branch: `main`

## Planned implementation sequence

1. Foundation and hosted preview
2. Fresh Supabase project, authentication, workspace provisioning and security policies
3. Universal pages, blocks, databases, records and relations
4. Tasks, projects, goals, habits, calendar and journal
5. Knowledge graph, search, custom views, offline and sync
6. Optional AI layer, collaboration and production hardening

Never commit secrets. Only public client configuration belongs in frontend environment variables; service-role keys must remain server-side.
# PulseCRM — B2B Sales Pipeline & Revenue Workspace

[![CI](https://github.com/muhammadtauseef205/pulsecrm-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/muhammadtauseef205/pulsecrm-dashboard/actions/workflows/ci.yml)

An interactive B2B Sales CRM & Kanban pipeline dashboard built with **Vue 3 (`<script setup>`)**, **Vue Router**, **TypeScript**, **Pinia**, **Vite**, and **Tailwind CSS v4**.

## Key Features

- **Interactive 4-Stage Kanban Pipeline**: Drag-and-drop deal cards across `New Lead`, `Qualified`, `Proposal Sent`, and `Closed Won` (or use 1-click `Prev`/`Next` controls on mobile & desktop).
- **Live Revenue KPIs & Stage Funnel**: Real-time calculation of Open Pipeline, Probability-Weighted Forecast, Closed Won Revenue, Win Rate, and visual stage share bars.
- **Deal Inspector Drawer**: Slide-over drawer with stage switching, account metadata, editable notes, and deal management.
- **Account Contacts Table**: Searchable contacts directory with status tags, linked account value, owner filtering, and 1-click email copy.
- **Analytics & Live Activity Feed**: Revenue funnel by stage, Account Owner leaderboard, and real-time activity log recording every stage move and newly created deal.
- **Persistent State & Dark/Light Mode**: Pinia store backed by `localStorage` with a 1-click Demo Reset button.

## Tech Stack

- **Framework**: Vue 3 (Composition API + `<script setup lang="ts">`)
- **State Management**: Pinia
- **Build Tool**: Vite + `vue-tsc`
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons**: Lucide Vue

## Run Locally & Test

```bash
npm install
npm test      # Run Vitest unit tests
npm run build # Type-check (vue-tsc) and production bundle
npm run dev   # Start local dev server
```

---

Built by **Muhammad Tauseef** · [Portfolio](https://muhammad-tauseef.vercel.app/) · [GitHub](https://github.com/muhammadtauseef205)

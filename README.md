# Scrollify — Global Social & Creator Platform (Frontend Prototype)

Scrollify is a dark-first, responsive social-media and video-creator frontend prototype built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

> **Scope Note:** This repository contains **only the frontend prototype**. No backend, database, authentication provider, payment system, or live AI/streaming infrastructure is connected. All feeds, profiles, analytics, moderation queues, messages, and AI previews run on local browser state and curated mock data.

## Redesigned Architecture & Features

- **Streamlined 4-Item Primary Navigation (`Home`, `Reels`, `Messages`, `Profile`)**: Responsive mobile Liquid Glass bottom dock, iPad floating vertical Liquid Glass side capsule, and desktop `244px` sidebar.
- **Home Feed (`/`)**: Prioritized stream (Regular videos first -> Recommended Reels strip -> Image & Text posts), `For you` / `Following` tabs, post-type filters, like bursts + sparkle particles, comments drawer, bookmarking, and quick links to Explore, Search, Create, and AI Hub.
- **Reels (`/reels` & `/shorts`)**: Continuous vertical `snap-y` / touch-swipe experience using `IntersectionObserver` active viewport detection, automatic playback of active Reel, `document.visibilitychange` pause, next-Reel `preload="auto"`, double-tap heart burst, mute/unmute, and comments.
- **Messages (`/messages`)**: Top Notifications entry bar & filterable activity modal (`All`, `Likes`, `Comments`, `Follows`, `Mentions`, `Replies`), 1:1 & group chats, delivery ticks, typing indicator, message reactions, attachments, and explicit DM-to-AI privacy isolation.
- **Profile (`/profile` & `/profile/:username`)**: Creator-centric layout with horizontal stats, Creator Dashboard shortcut, live Edit Profile modal, Share profile, icon tabs (`Posts`, `Videos`, `Reels`, `About`), and a `≡` drawer linking Settings, Creator Studio, Saved, Communities, AI Hub, Full Screen, and Demo Admin Console.
- **Themes, Sound & PWA**: Instant Dark / Light / System (`prefers-color-scheme`) themes persisted cleanly with zero flash, synthesized Web Audio UI sound effects with Settings controls, Fullscreen toggle, and installable PWA manifest & service worker.
- **Secondary Destinations**: Explore (`/explore`), Watch (`/watch/:videoId`), Videos (`/videos`), Search (`/search`), Saved (`/saved`), Communities (`/communities`), Creator Studio (`/studio`), AI Systems Hub (`/ai`), Settings (`/settings`), and Demo Admin Console (`/admin`).

## Running Locally

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

## Deployment (GitHub Pages)

The Vite config (`vite.config.ts`) and `public/404.html` + `index.html` SPA redirect script are configured for `/scrollify-frontend/` on GitHub Pages so deep routes continue working after page refresh.

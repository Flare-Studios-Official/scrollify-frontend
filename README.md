# Scrollify — Global Social & Creator Platform (Frontend Prototype)

Scrollify is a dark-first, responsive social-media and video-creator frontend prototype built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

> **Scope Note:** This repository contains **only the frontend prototype**. No backend, database, authentication provider, payment system, or live AI/streaming infrastructure is connected. All feeds, profiles, analytics, moderation queues, messages, and AI previews run on local browser state and curated mock data.

## Implemented Screens & Features

- **Home Feed (`/`)**: `For You` & `Following` tabs, post-type filters (Video, Image, Text), quick composer trigger, like/comment/share/save actions, collection picker, follow toggles, and desktop discovery sidebar.
- **Explore (`/explore`)**: Category filtering across Gaming, Technology, Entertainment, Education, Memes, Music, and Art & Design, featured spotlight, trending creators, Shorts strip, and varied media grid.
- **Shorts (`/shorts`)**: Vertical 9:16 short-video feed (3-minute max planned format) with keyboard (`ArrowUp`/`ArrowDown`/`Space`) and click navigation, play/pause, mute, comments drawer, save, and share.
- **Long-Form Videos (`/videos` & `/watch/:videoId`)**: Dedicated video catalog and interactive player (up to 2 hours, 1080p max planned resolution) with scrub bar, speed/quality controls, live captions, chapter jumping, comments, and related videos.
- **Search (`/search`)**: Live keyword search across creators, videos, posts, topics, and communities with recent searches, type filters, and an AI Semantic Search preview toggle.
- **User Profiles (`/profile` & `/profile/:username`)**: Cover banner, bio, links, follower counts, Follow & Message actions, account switcher for prototype testing, and `Posts` / `Videos` / `Shorts` / `About` tabs.
- **Messaging (`/messages`)**: Conversation list, search, 1:1 & group chats, emoji picker, simulated attachments, conversation info panel, and explicit privacy boundary separating DMs from AI pipelines.
- **Notifications (`/notifications`)**: Filterable categories (`All`, `Likes`, `Comments`, `Follows`, `Mentions`, `Replies`), unread badges, mark-all-read, and follow-back actions.
- **Saved Content (`/saved`)**: Saved videos, posts, Shorts, grid/list layout toggle, and custom collection creation.
- **Communities (`/communities` & `/communities/:communityId`)**: Community discovery cards, join/leave state, community feed, inline posting, rules, and moderation info.
- **Create Content Modal**: Text, Image, and Video composer with hashtags, visibility selector, preset/local file preview, live card preview, and local draft saving.
- **Creator Studio (`/studio`)**: Overview KPIs, interactive 7-day bar charts (Views, Impressions, Watch Hours), content & draft management, audience demographics, and comment replies.
- **Admin Console (`/admin`)**: Simulated platform health metrics, storage & AI usage breakdown, creator status toggles, and interactive Safety AI moderation queue.
- **AI Systems Hub (`/ai`)**: Interactive frontend previews for all 6 planned AI systems: AI Recommendations, AI Semantic Search, Video Intelligence, Ask This Video, Language AI, and Safety AI.
- **Settings (`/settings`)**: 11 settings sections including live Dark/Light theme switching, Compact mode, Accessibility toggles (Reduced Motion, High Contrast), Language, Content Preferences, and Blocked Accounts.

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

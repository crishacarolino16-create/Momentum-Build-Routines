# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Momentum Mobile App (`artifacts/mobile`)
- **Type**: Expo (React Native)
- **Preview path**: `/`
- **Stack**: React Native + Expo Router, AsyncStorage, React Context
- **Features**:
  - Full auth flow (sign up, sign in, social auth, guest mode)
  - 3-step onboarding (sport archetype → avatar builder → habit templates)
  - **Preset-driven avatar system** — all customization via indices into fixed config arrays (no freeform geometry); 5 head shapes, 3 body types, 10 hair styles, 4 eye/eyebrow shapes, 3 nose/mouth shapes, 5 beard styles, 6 sport outfit bundles
  - Avatar states (Peak Form, In Training, Recovery Mode, Off Day, Getting Back)
  - Momentum Score (0-100) with animated ring display
  - Habit tracking (daily/weekly, streaks, completion with haptics)
  - 5-tab navigation: Home, Habits, Team, Store, Profile
  - Team Mode (create/join with 6-char code, member progress tracking)
  - Avatar Store with 20+ items across 8 categories, Momentum Coins economy
  - Dark navy + electric orange + gold color theme
- **State**: AsyncStorage for all persistence (no backend required in MVP)
- **Key files**:
  - `context/AppContext.tsx` — global state (user, avatar, habits, team, coins); Avatar interface uses preset indices only
  - `data/avatarConfig.ts` — **single source of truth** for all preset definitions (HEAD_PRESETS, BODY_PRESETS, HAIR_PRESETS, EYE_PRESETS, EYEBROW_PRESETS, NOSE_PRESETS, MOUTH_PRESETS, FACIAL_HAIR_PRESETS, OUTFIT_PRESETS, color palettes)
  - `components/AvatarDisplay.tsx` — animated SVG avatar renderer; looks up all geometry from avatarConfig presets
  - `app/onboarding/avatar.tsx` — preset-selection builder UI (category tabs + chip selectors + swatch grids)
  - `data/habitTemplates.ts` — sport archetype habit templates
  - `data/storeItems.ts` — store catalog

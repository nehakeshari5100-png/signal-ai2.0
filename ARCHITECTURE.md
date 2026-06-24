# TradeGPT Architecture

## Project Structure

```
src/
├── app/                          # Next.js 15 App Router
│   ├── (dashboard)/              # Authenticated routes group
│   │   ├── layout.tsx            # Dashboard layout (sidebar + header)
│   │   ├── page.tsx              # Dashboard home
│   │   ├── analysis/page.tsx     # AI-powered analysis
│   │   ├── scanner/page.tsx      # Market scanner
│   │   └── history/page.tsx      # History log
│   ├── api/                      # API routes
│   │   ├── analysis/route.ts     # Analysis CRUD + AI inference
│   │   ├── scanner/route.ts      # Scan execution + results
│   │   ├── watchlist/route.ts    # Watchlist management
│   │   ├── history/route.ts      # History aggregation
│   │   └── auth/callback/route.ts# Supabase auth callback
│   ├── globals.css               # Tailwind + CSS variables
│   └── layout.tsx                # Root layout (fonts, metadata)
├── components/
│   ├── ui/                       # shadcn/ui primitives
│   │   ├── avatar.tsx
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── separator.tsx
│   │   └── skeleton.tsx
│   ├── layout/                   # App shell components
│   │   ├── sidebar.tsx           # Navigation sidebar
│   │   └── header.tsx            # Top header bar
│   └── features/                 # Feature-specific components (TBD)
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser client (useClient)
│   │   ├── server.ts             # Server client (cookies)
│   │   └── admin.ts              # Admin client (service_role)
│   ├── utils.ts                  # cn(), formatters, helpers
│   ├── constants.ts              # Routes, nav items, enums
│   └── env.ts                    # Zod env validation
├── types/
│   ├── index.ts                  # Domain types
│   └── database.ts               # Supabase generated types
├── hooks/                        # React hooks (TBD)
├── stores/                       # Zustand stores (TBD)
└── schemas/                      # Zod schemas (TBD)
```

## Database Schema

```
┌──────────────────┐       ┌──────────────────────┐
│   auth.users     │       │   user_preferences    │
│  (Supabase Auth) │──1:1──│  id, user_id, theme,  │
└──────────────────┘       │  default_analysis,    │
         │                  │  notifications        │
         │1:1              └──────────────────────┘
         ▼
┌──────────────────┐       ┌──────────────────────┐
│    profiles      │       │   watchlists          │
│  id, email,      │──1:N──│  id, user_id, name    │
│  full_name       │       └──────────┬───────────┘
└──────────────────┘                  │1:N
                                      ▼
         ┌──────────────────────────────────┐
         │       watchlist_symbols          │
         │  id, watchlist_id, symbol, notes │
         └──────────────────────────────────┘

┌──────────────────────┐   ┌──────────────────────┐
│   analysis_reports   │   │   scan_results        │
│  id, user_id, symbol │   │  id, user_id, symbol  │
│  analysis_type       │   │  price, signal, conf  │
│  summary, confidence │   │  change, reason       │
│  signals (JSONB)     │   │  scan_config (JSONB)  │
│  created_at          │   │  created_at           │
└──────────────────────┘   └──────────────────────┘
```

## Architecture Diagram

```
┌────────── User ──────────┐
         │  HTTPS
         ▼
┌─────────────────────────────────────┐
│         Next.js 15 (Edge)           │
│                                     │
│  ┌─────────┐  ┌──────────────────┐  │
│  │ App     │  │  API Routes      │  │
│  │ Router  │  │  /api/*          │  │
│  │ (RSC)   │  │  Server Actions  │  │
│  └────┬────┘  └───────┬──────────┘  │
│       │               │             │
│  ┌────▼────────────────▼──────────┐ │
│  │      Server Components         │ │
│  │  + Client Components (use)     │ │
│  └────────────────────────────────┘ │
└─────────────────────────────────────┘
         │              │
         ▼              ▼
┌──────────────┐  ┌──────────────┐
│   Supabase   │  │  AI Provider │
│  (Postgres)  │  │  (GPT-4o)    │
│  + Auth      │  │  + RAG       │
│  + Realtime  │  │  Pipeline    │
│  + Storage   │  │              │
└──────────────┘  └──────────────┘
```

## Data Flow

```
1. Authentication
   Browser ──► Supabase Auth ──► Cookie Session ──► SSR (middleware)

2. Analysis Request
   Client ──► /api/analysis ──► Supabase (check auth)
                              ──► AI Provider (inference)
                              ──► Supabase (store result)
                              ──► Response

3. Market Scanner
   Client ──► /api/scanner ──► AI Provider (screen symbols)
                            ──► Supabase (store results)
                            ──► Response

4. Watchlist
   Client ──► /api/watchlist ──► Supabase (CRUD)
                              ──► Realtime (live updates)
```

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | Next.js 15 | RSC, streaming, server actions |
| Auth | Supabase Auth | Built-in RLS, SSR cookies |
| Database | Supabase (Postgres) | RLS, realtime, vector support |
| Styling | Tailwind + CSS vars | Dark/light theme, perf |
| UI Kit | shadcn/ui | Unstyled primitives, copy-paste |
| State (client) | Zustand | Lightweight, TS-first |
| Validation | Zod | Schema validation, env, API |
| AI | External API | Abstraction for model swap |

## Environment Variables

```
# Required
NEXT_PUBLIC_SUPABASE_URL          # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY     # Supabase anon/public key
SUPABASE_SERVICE_ROLE_KEY         # Supabase admin key (server-only)
AI_API_KEY                        # AI provider API key

# Optional (with defaults)
NEXT_PUBLIC_APP_URL               # http://localhost:3000
NEXT_PUBLIC_APP_NAME              # TradeGPT
AI_MODEL                          # gpt-4o
AI_MAX_TOKENS                     # 4096
AI_TEMPERATURE                    # 0.3
```

## Getting Started

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local

# Update .env.local with your Supabase and AI credentials

# Start development server
npm run dev

# Generate TypeScript types from Supabase
npm run db:types
```

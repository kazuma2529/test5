# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

急上昇YouTube動画探索サービス - A web service that discovers trending YouTube videos by calculating an "impact ratio" (views / subscribers) to find videos that are gaining traction beyond their channel's typical reach.

**Core Algorithm**: `impactRatio = viewCount / max(subscriberCount, 1000)`

Videos are ranked by this ratio to surface content that's "going viral" relative to channel size.

## Development Commands

```bash
# Development
npm run dev          # Start dev server with Turbopack (usually port 3000, may use 3001+ if occupied)

# Production
npm run build        # Build for production with Turbopack
npm start            # Start production server

# Quality
npm run lint         # Run ESLint
```

## Required Environment Setup

**Critical**: The application requires `YOUTUBE_API_KEY` in `.env.local`:

```bash
cp .env.local.example .env.local
# Edit .env.local and add your YouTube Data API v3 key
```

Get API key from: https://console.cloud.google.com/apis/credentials

## Architecture Overview

### API Data Flow Pattern

The app uses a **3-step YouTube API aggregation** pattern in `/api/search`:

1. **search.list** → Get video IDs from search query
2. **videos.list** → Fetch view counts for those videos
3. **channels.list** → Fetch subscriber counts for channels

All three responses are then **combined and scored** before returning to client.

This multi-step approach is necessary because YouTube's Search API doesn't include view counts or subscriber counts in its results.

### Caching Strategy

**In-memory singleton cache** (`app/lib/cache.ts`):
- 5-minute TTL on search results
- Cache key format: `search:${keyword}:${period}:${regionCode}:${maxResults}`
- **Purpose**: Mitigate YouTube API quota limits (10,000 units/day, ~103 units per search = ~97 searches/day)
- Cache is per-process (resets on server restart)

**Important**: This is in-memory only. No database or persistent storage in MVP.

### Client-Server Interaction

- **Client-side state** (`app/page.tsx`): Manages search form, loading state, error handling
- **Server API route** (`app/api/search/route.ts`): Handles all YouTube API calls, caching, and score calculation
- **Type safety**: Shared types in `app/types/youtube.ts` ensure contract between client and server

### Component Structure

**Separation of concerns**:
- `SearchForm.tsx`: Pure UI component, emits search parameters via callback
- `VideoCard.tsx`: Presentational component, receives video data as props
- `page.tsx`: Container component that orchestrates API calls and state management

## YouTube API Integration Notes

### API Response Mapping

YouTube API returns **string numbers** for statistics (e.g., `viewCount: "12345"`). The API route converts these to numbers:

```typescript
const viewCount = parseInt(videoStats?.viewCount || '0');
const subscriberCount = parseInt(channelStats?.subscriberCount || '1000');
```

**Fallback value of 1000** for missing subscriber counts prevents division-by-zero and extreme ratios for tiny channels.

### Period Filtering

Period parameter maps to `publishedAfter` ISO timestamp:
- `24h` → 24 hours ago
- `7days` → 7 days ago (default)
- `30days` → 30 days ago

### Region Codes

Supported regions: `JP`, `US`, `GB`, `KR` (expandable via UI dropdown)

### Error Handling

API route returns structured errors:
```typescript
{ error: 'YouTube API key is not configured' }  // 500
{ error: 'YouTube Search API error: ...' }      // 500
{ videos: [] }                                   // 200 (no results)
```

Client displays user-friendly Japanese error messages.

## TypeScript Patterns

### Discriminated Unions for Period

```typescript
period: '24h' | '7days' | '30days'
```

Ensures type safety for period selection throughout the stack.

### Interface Hierarchy

- `YouTubeVideo` - Flattened, UI-friendly format with computed `impactRatio`
- `YouTubeSearchResponse`, `YouTubeVideosResponse`, `YouTubeChannelsResponse` - Raw API response types

The API route **transforms** raw API types into the flattened `YouTubeVideo` format.

## Styling Conventions

- **Tailwind CSS v4** with CSS variables for theming
- Dark mode via `prefers-color-scheme` (no manual toggle)
- Responsive breakpoints: `md:` (tablet), `lg:` (desktop)
- Component-scoped color variants using Tailwind's `dark:` prefix

## Score Badge Color Logic

```typescript
if (ratio >= 10) return 'bg-red-500';     // Very high impact
if (ratio >= 5)  return 'bg-orange-500';  // High impact
if (ratio >= 2)  return 'bg-yellow-500';  // Medium impact
return 'bg-green-500';                     // Normal impact
```

## Cursor Rules Integration

This project follows AI-driven development guidelines from `.cursor/rules/coding-rule.mdc`:

**Key principles**:
- Think in English, output in Japanese
- Fix errors immediately, don't suppress them
- Maintain code quality regardless of project phase
- Conventional commits (feat:, fix:, docs:, etc.)
- Security: Never hardcode API keys, always use environment variables

**Testing discipline**: Tests should be added for new features (not implemented in MVP but expected in future iterations).

## Known Limitations (MVP Scope)

- No authentication or user accounts
- No persistent storage (no database)
- Cache is in-memory only (resets on restart)
- No pagination for search results (max 50 videos)
- No advanced filtering beyond basic search parameters
- No analytics or usage tracking

## Future Extension Points

The README.md lists planned features requiring architectural changes:
- User authentication (Auth.js) → Requires session management
- Favorites/bookmarks (Supabase) → Requires database migration
- Advanced analytics → May require background jobs for data aggregation

When implementing these, consider migrating cache from in-memory to Redis/Upstash for multi-instance deployments.

## Deployment Considerations

**Vercel deployment** (recommended):
1. Set `YOUTUBE_API_KEY` in Vercel environment variables
2. No build configuration needed (Next.js auto-detected)
3. **Important**: YouTube API quotas are per API key, not per deployment

**Port conflicts**: If dev server shows "Port 3000 in use", it will automatically use 3001+. Check server output for actual port.

## Troubleshooting

### API Key Error
If you see "YouTube API key is not configured":
- Verify `.env.local` exists and contains `YOUTUBE_API_KEY=...`
- Restart dev server (environment variables are loaded at startup)

### Quota Exceeded
YouTube limits: 10,000 units/day. If exceeded:
- Wait until quota resets (midnight Pacific Time)
- Rely on cache for repeated queries
- Consider implementing request throttling for production

### Build Issues
If build fails with TypeScript errors:
```bash
rm -rf .next
npm run build
```

Turbopack caching can occasionally cause stale type errors.

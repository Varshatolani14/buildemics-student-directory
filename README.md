# Buildemics Student Directory

## Product overview
A privacy-first public directory where Buildemics students create, review and publish research profiles. It includes signup/login, explicit public-directory consent, PDF resume upload, project information, view-first profile editing, keyword search, filters for subject/skill/grade/project/research interest, featured researcher ordering, server-rendered profile pages and indexing diagnostics.

## Tech stack
- Next.js App Router and React
- TypeScript
- Tailwind CSS
- PostgreSQL-backed production persistence with a local JSON development fallback
- Server-side PDF text extraction with `pdf-parse`
- Zod and OpenAI dependencies for structured provider integration
- Signed, HTTP-only authentication cookies

## Architecture
- `src/app`: public pages, dashboard, login, API routes, sitemap, robots and llms.txt
- `src/components`: reusable navigation, directory and sharing components
- `src/lib/store.ts`: persistence and demo profile data
- `src/lib/auth.ts`: password hashing and signed sessions
- `src/lib/extraction.ts`: source-bounded extraction
- `src/app/api`: authenticated profile, consent, publishing, resume and authentication mutations

## Local setup
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

## Environment variables
- `AUTH_SECRET`: recommended in production; at least 32 characters, used to sign login sessions. If unset, production derives the signing key from the configured database URL.
- `DATABASE_URL_POOLED` or `DATABASE_URL`: required for persistent production storage
- `OPENAI_API_KEY`: optional key for an LLM-backed extraction provider
- `OPENAI_MODEL`: optional model name, default `gpt-4o-mini`
- `NEXT_PUBLIC_SITE_URL`: deployed public base URL
- `ADMIN_SECRET`: bearer-style secret for the researcher admin mutation

No API key is exposed to the browser.

Copy `.env.example` to `.env.local` for local configuration. Never commit `.env.local` or production credentials.

## Resume AI pipeline
The server validates PDF MIME, extension, size and signature. Text is extracted on the server and passed through extraction logic that leaves unsupported fields blank and records source/confidence metadata. Instruction-like resume lines that attempt to override the extractor, promote a profile, or self-award a badge are removed before parsing and model input. The model receives resume content as untrusted JSON data and cannot set ranking, badge, verification, privacy, or publication fields. Student edits remain authoritative; regeneration only fills missing content.

## Database and persistence
Local development uses `data/directory.json`. Production stores users and profiles in a PostgreSQL JSONB state row. Resume uploads are parsed server-side; extracted text is retained privately with the user's profile, while raw PDF bytes are not persisted. Public data is filtered by both `isPublished` and `hasPublicConsent`.

## Privacy and consent
Consent defaults to false and is stored with version and timestamp. Withdrawal clears published status and removes public access, sitemap output and public profile rendering. Email is private by default. Field privacy controls public school, grade, location, links and email presentation.

## Indexing
- Server-rendered directory and profile HTML
- Person JSON-LD on profile pages
- Dynamic public-profile sitemap
- `robots.txt` that allows public pages and excludes private/admin routes
- Dynamic `llms.txt` listing only consented, published profile URLs
- Unique titles, descriptions, canonical URLs and Open Graph metadata
- `/admin/indexing` diagnostics page
- Researcher badge status beside resume upload; only the protected admin control can award it

## Deployment
The Vercel project uses PostgreSQL environment variables for persistent storage. Set a distinct `AUTH_SECRET`, `ADMIN_SECRET`, and `NEXT_PUBLIC_SITE_URL` in the Vercel project settings. The protected researcher designation control stays disabled until `ADMIN_SECRET` is configured. Set `OPENAI_API_KEY` to enable LLM extraction; `OPENAI_MODEL` is optional. The existing public `vercel.app` domain remains attached when deploying updates to the same Vercel project.

## GitHub Actions
The `Build` workflow runs ESLint and a production build on pushes and pull requests.

## Known limitations
- Production state currently uses one JSONB row rather than normalized tables; concurrent writes are detected and rejected with a reload-and-retry error.
- Real indexing by Google or AI crawlers requires an external deployed domain and cannot be claimed without crawler results.

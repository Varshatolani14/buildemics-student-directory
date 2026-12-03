# Buildemics Student Directory

## Product overview
A privacy-first public directory where Buildemics students create, review and publish research profiles. It includes signup/login, explicit public-directory consent, PDF resume upload, project information, profile editing, public search and filtering, featured researcher ordering, server-rendered profile pages and indexing diagnostics.

## Tech stack
- Next.js App Router and React
- TypeScript
- Tailwind CSS
- JSON-backed local persistence for deadline-ready demonstration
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
- `AUTH_SECRET`: required in production; at least 32 characters, used to sign login sessions
- `OPENAI_API_KEY`: optional key for an LLM-backed extraction provider
- `OPENAI_MODEL`: optional model name, default `gpt-4o-mini`
- `NEXT_PUBLIC_SITE_URL`: deployed public base URL
- `ADMIN_SECRET`: bearer-style secret for the researcher admin mutation

No API key is exposed to the browser.

Copy `.env.example` to `.env.local` for local configuration. Never commit `.env.local` or production credentials.

## Resume AI pipeline
The server validates PDF MIME, extension, size and signature. Text is extracted on the server and passed through extraction logic that leaves unsupported fields blank and records source/confidence metadata. Student edits remain authoritative; regeneration only fills missing content.

## Database and persistence
The demo uses a local JSON store with a relational-style profile model in `src/lib/types.ts`. Production PostgreSQL/Prisma migration is the deployment step. Public data is filtered by both `isPublished` and `hasPublicConsent`; resume storage is private under `data/resumes`.

## Privacy and consent
Consent defaults to false and is stored with version and timestamp. Withdrawal clears published status and removes public access, sitemap output and public profile rendering. Email is private by default. Field privacy controls public school, grade, location, links and email presentation.

## Indexing
- Server-rendered directory and profile HTML
- Person JSON-LD on profile pages
- Dynamic public-profile sitemap
- `robots.txt` that allows public crawling
- Meaningful `llms.txt`
- Unique titles, descriptions, canonical URLs and Open Graph metadata
- `/admin/indexing` diagnostics page

## Deployment
Deploy to Vercel by importing this repository and setting `AUTH_SECRET`, `ADMIN_SECRET`, and `NEXT_PUBLIC_SITE_URL`. Set `OPENAI_API_KEY` to enable LLM extraction. `OPENAI_MODEL` is optional. Configure a persistent database and object storage before multi-instance production use; the checked-in JSON store is intended for local demos only.

## GitHub Actions
The `Build` workflow runs ESLint and a production build on pushes and pull requests.

## Known limitations
- The local JSON demo store is not suitable for serverless multi-instance production.
- Real indexing by Google or AI crawlers requires an external deployed domain and cannot be claimed without crawler results.

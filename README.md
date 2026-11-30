# ASES FUTA · Builder of the Week

The official **launchpad and showcase** of the Association of Software Engineering Students (ASES), FUTA Chapter. Students verify their FUTA student ID card, ship what they built this week, and the department votes. Every Monday at 00:00 WAT the race locks, the #1 build is crowned **Builder of the Week**, and the week moves to the archive — forever.

Design language: strict black-and-white monochrome with an **iOS-style Liquid Glass** material system — layered backdrop blur + saturation, specular top highlights, gradient edge light, depth shadows, and real rim refraction (SVG displacement lens) on floating chrome — inspired by [opencircle.cc](https://opencircle.cc) and the ranked weekly loop of [awesomeindie.com](https://awesomeindie.com).

| Launchpad | Archive |
| --- | --- |
| ![Launchpad](.github/assets/launchpad.jpg) | ![Archive](.github/assets/archive.jpg) |

| ID Verification | Mobile |
| --- | --- |
| ![Verify](.github/assets/verify.jpg) | ![Mobile](.github/assets/mobile.jpg) |

---

## Features

- **One-step ID verification** — snap or upload a FUTA student ID card; the server reads name + matric (`SEN/XX/XXXX`) via Google Gemini vision with an on-device Tesseract OCR fallback chain (confidence scoring, OCR confusion correction, strict card-content validation). No passwords, ever. Card photos are processed and immediately discarded.
- **Weekly launchpad** — one active cycle at a time; verified students submit a project (title, tagline, description, tech stack, screenshots via `/api/media`, demo + repo links). One submission per student per week.
- **Ranking + podium** — live ranked feed with optimistic upvotes, self-vote blocking, vote locking on archived weeks, and a top-3 podium with gold/silver/bronze metallic accents.
- **Feedback threads** — verified-only comments per project.
- **Automatic cycles** — a nightly Vercel cron closes each week at 23:00 UTC (00:00 WAT), crowns the winner, archives the cycle, opens the next week. Idempotent and safe to re-run.
- **Winner card** — a shareable PNG winner card is generated server-side (Satori/`@vercel/og`) with the winner's photo, project and vote count.
- **Archive & hall of fame** — winners-only filter, month/year/week/tech-stack facets, monthly top builders.
- **Directorate admin** — create cycles, feature winners, moderate projects and comments.
- **Liquid Glass UI** — dark/light themes (persisted, no flash), fully responsive, reduced-motion aware.

## Design system

| Token | Dark | Light |
| --- | --- | --- |
| Background | `#0a0a0a` | `#ffffff` |
| Foreground | `#f4f4f5` | `#0a0a0a` |
| Gold / Silver / Bronze | `#f0d57a` / `#d4d4d8` / `#c08552` | darkened for contrast |

Glass materials (see `src/app/globals.css`):

- `.glass` — base lens: translucent gradient fill, `backdrop-filter: blur(20px) saturate(170%)`, inset specular highlight, gradient edge, depth shadow, hover sheen.
- `.glass-strong` — floating chrome (modals, dropdowns): `blur(34px) saturate(200%)`, brighter edge, plus a **rim-refraction overlay** driven by an SVG `feTurbulence` + `feDisplacementMap` filter (`#liquid-lens` in `src/app/layout.tsx`), masked to the element rim so content stays crisp.
- `.dock` — the floating bottom dock, heaviest material with dual specular blooms.
- `.glass-btn` / `.chip` / `.frost-pill` — buttons, tech pills and pill inputs.
- `.glass-lift` — hover physics: lift, brightened specular, deeper shadow. Disabled under `prefers-reduced-motion`.

Ambient radial gradients are painted behind the page (`body::before`) so the glass has light to refract.

## Tech stack

- **Next.js 16** (App Router, Turbopack dev, Server Components) + **TypeScript**
- **Tailwind CSS 4** + `tw-animate-css`
- **Prisma ORM** → **Neon Postgres** (pooled + direct endpoints)
- **Auth**: custom signed session cookies (HMAC, `AUTH_SECRET`) issued only after ID verification
- **Vision/OCR**: Google Gemini (`gemini-2.5-flash`) → Tesseract.js fallback
- **Images**: `@vercel/og` (Satori) for winner cards; local media storage via `/api/media`
- **Cron**: Vercel Cron via `vercel.json`

## Database model (summary)

`Student` (matric, name, level, bio, github, avatar, isAdmin) · `Cycle` (weekly, ACTIVE/ARCHIVED/UPCOMING, label, dates, winner) · `Project` (slug, title, tagline, description, techStack, links, cycle, builder) · `Vote` (unique per student+project) · `Comment` · `Media` (screenshots/avatars) · `VerificationGrant` (short-lived signed grant after OCR).

## Getting started

```bash
cp .env.example .env        # fill in Neon URL, AUTH_SECRET, CRON_SECRET, ADMIN_MATRICS
npm install
npm run db:push             # prisma schema push (scripts/db-push.ts)
npm run dev
```

**Real-data mode (production posture):** the database starts completely empty — no students, no projects. The first page load lazily creates the current week's ACTIVE cycle (Monday 00:00 WAT → Monday 00:00 WAT), and accounts exist only after a real FUTA student ID card is verified. Directorate admins self-register by verifying with a matric listed in `ADMIN_MATRICS`.

To reset a database back to this clean state at any time:

```bash
npm run db:wipe             # removes all students/projects/votes/comments/media, recreates the active week
```

To test ID verification locally, generate a synthetic student card:

```bash
python3 scripts/make_test_id.py   # writes /tmp/test_id_card.png — matric SEN/21/4102
```

Then open `/verify`, upload the card, and you are signed in as its owner.

**Optional demo dataset (local exploration only):** `npm run db:seed` loads 28 verified students, realistic FUTA-flavoured projects, votes, comments and two archived weeks — useful to see the podium filled. Never seed a production database; `npm run db:wipe` clears it.

### End-to-end smoke test

```bash
bun scripts/e2e-test.ts      # 34 checks: pages, verification, votes, comments, cron, winner card, submissions
```

Skips the card-OCR checks if `/tmp/test_id_card.png` is absent. Requires the env from `.env` (loaded via `src/lib/env`).

## API

| Route | Description |
| --- | --- |
| `POST /api/verify-id` | Upload ID card image → Gemini/OCR extraction → `VerificationGrant` |
| `POST /api/auth/complete` | Exchange grant for signed session cookie |
| `POST /api/auth/logout` | Clear session |
| `GET /api/me` · `PATCH /api/me` | Current student / update profile (level, bio, github) |
| `GET /api/projects?cycle=active` | Ranked projects for the active (or any) cycle — public JSON |
| `POST /api/projects` | Submit this week's project (one per week) |
| `POST /api/projects/:id/vote` | Toggle upvote (auth, not own, cycle active) |
| `GET/POST /api/projects/:id/comments` | Feedback thread |
| `POST /api/media` | Upload screenshot/avatar (validated, size-capped) |
| `GET /api/winner-card/:cycleId` | Render winner PNG |
| `POST /api/cron/rollover` | Weekly rollover (`Authorization: Bearer CRON_SECRET`) |
| `GET /api/admin/…` | Directorate-only cycle/moderation endpoints |

## Deployment (Vercel + Neon)

1. Create a Neon project; copy the pooled URL (with `pgbouncer=true`) into `DATABASE_URL` and the direct URL into `DIRECT_URL`.
2. Set `AUTH_SECRET`, `CRON_SECRET`, `ADMIN_MATRICS`, optional `GEMINI_API_KEY` in Vercel project env.
3. `npm run db:push` against production, then seed if desired.
4. `vercel.json` already registers the weekly cron (`0 23 * * 0` → `/api/cron/rollover`, protected by `CRON_SECRET`).

## Privacy

Card photos live in memory only for the duration of verification and are never written to disk or the database. Only the extracted name and matric number are stored. Votes are tied to verified students; feedback is department-visible.

## License

[MIT](LICENSE)

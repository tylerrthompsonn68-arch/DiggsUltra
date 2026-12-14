# Decisions log

Assumptions made during the build, with dates. See CLAUDE.md section 14.

## 2026-11-08
- **Local Node.js:** Homebrew can't build Node on macOS 13 (Tier 3; the source build failed). Node gets installed with the official nodejs.org macOS installer instead.
- **Brief location:** CLAUDE.md is copied into the repo root so it's versioned with the code and loaded automatically by Claude Code.
- **Next.js 16.4.5** scaffolded with create-next-app defaults: `src/` dir, Tailwind 4, ESLint, Cache Components + Partial Prefetching on (the new defaults).
- **Database driver:** Neon (`@neondatabase/serverless` + `drizzle-orm/neon-http`), chosen over Supabase because the site only needs Postgres, not Supabase's auth/storage. Not provisioned yet: waiting on the Vercel account confirmation (open item #1). The Neon free tier needs owner approval per §14.
- **DB client is lazy** (`getDb()`), so builds and previews work before `DATABASE_URL` exists.
- **Provisional fonts:** Rye (display) + Inter (body). See docs/design.md.
- **Dark mode:** follows the OS by default; `data-theme="light|dark"` on `<html>` overrides it, ready for a toggle later.
- **`booking.minLeadDays = 60`, `responseTime = "within 3 business days"`:** brief defaults, still [OPEN].
- **AGENTS.md:** kept the Next.js-generated agent rules (`next dev` rewrites them anyway) and referenced them from CLAUDE.md.
- **Vercel:** project `diggsultra` on team **DIGGS** (`diggs2`, Hobby), account `tylerrthompsonn68-2265`. The owner logged in to choose it, which closes open item #1. Public URL: https://diggsultra.vercel.app
- **First deploy came from the CLI** because the Vercel GitHub app isn't installed on `tylerrthompsonn68-arch` yet. Once it's installed, run `vercel git connect` so pushes auto-deploy.
- **Neon (free plan):** the owner approved it on 2026-11-08. Planned settings: region `iad1` (US East, matches the Vercel default function region), Neon Auth off (Auth.js handles admin login). The owner installs it from the Vercel dashboard.
- **Neon connected** (resource `neon-green-cloud`) to production, preview, and development. Migration `0000_init` applied: all 9 tables exist. GitHub ↔ Vercel connected, so pushes now auto-deploy.
- **drizzle.config.ts** loads `.env.local` and prefers `DATABASE_URL_UNPOOLED` for migrations.
- **Lead time (owner-confirmed):** minimum 30 days (below that = `short_notice`), preferred 90 days (30–89 shows a soft "earlier is better" note). Closes open item #3.
- **Response time (owner-confirmed):** no fixed promise. The confirmation email says "as soon as I can". Closes open item #4.
- **Brand direction (owner feedback):** the full Western theme was too much. Going subtler: "DIGGS" in bold caps plus "Ultra" in a Western script. Four wordmark options are on a design canvas; the Rye/parchment provisional look will be replaced once one is picked.
- **Brand picked:** option A+D 3 (Archivo Black + Yellowtail, A's rust palette). Replaced the Rye/parchment/grain look. Closes open item #10 for direction; a finished SVG logo is still optional.
- **Owner photos:** 7 web copies are in `public/images/diggs/` (max 2000px, JPEG q80). All EXIF/GPS metadata is stripped, because the originals had location data. Originals stay on the owner's Desktop and are not in the repo. Left out for now: `Strong.heic` (shirtless, which fits social media better than a race-director booking page) and `IMG_7737.MOV` (24s vertical video, 25MB; it needs compressing before it could be a hero loop).

## 2026-11-08 (Phase 1)
- **Tagline:** "The voice of ultra running." (owner pick; first draft was "Making ultras worth watching.") The owner asked for no comparison to other coverage. It's in `site.headline` (`src/config/site.ts`), with alternates in the PR description.
- **Admin auth:** Auth.js v5 (beta, supports Next 16), Google only, JWT sessions (no auth tables). `signIn` callback requires `email_verified` and an exact `ADMIN_EMAIL` match. `src/proxy.ts` gives an optimistic redirect; `requireAdmin()`/`assertAdmin()` enforce on every admin page and action.
- **Graceful without keys:** no `RESEND_API_KEY` → emails are logged, not sent. No `TURNSTILE_SECRET_KEY` → the Turnstile check is skipped (honeypot + rate limit still apply). The site works end to end before those accounts exist.
- **Rate limit:** Postgres fixed window, 5 submissions/hour per form per hashed IP (`rate_limits` table, migration 0001).
- **Stats:** `getChannelStats()` uses `"use cache"` + `cacheTag("channel-stats")`, and the admin save calls `updateTag`. It falls back to the brief's Nov 2026 numbers until a snapshot is saved.
- **Lead time "today"** is US Central on the server and the visitor's local zone in the browser. A 1-day disagreement at midnight is acceptable.
- **Dropping a card on "Declined"** in the kanban sets no reason. The reason is picked on the detail page (keeps drag simple; decline emails are never auto-sent).
- **/coverage and /races** are placeholder pages, so nav links don't 404 before Phase 2.
- **Viper 100 result** is not claimed anywhere until the owner confirms the year/placing.
- **@types/node bumped to ^24** (vitest 5 peer requirement; runtime is Node 26).

## 2026-11-08 (Go live)
- **Live on https://diggsultra.com.** The domain is registered through Vercel (Name.com as the underlying registrar) in the DIGGS team, with Vercel nameservers, so no DNS changes were needed. Closes open item #2.
- `www.diggsultra.com` → 308 → `diggsultra.com`; http → https is automatic. SSL is issued by Vercel.
- PRs #1 (Phase 0) and #2 (Phase 1) are merged to `main`, which is production.
- `site.url` resolves to `https://diggsultra.com` through `VERCEL_PROJECT_PRODUCTION_URL`, so the admin email deep links use the real domain.
- **"Hype videos" renamed to "Update videos"** (owner, 2026-11-09) everywhere visitors see it. The stored option value stays `hype` so existing data keeps working.

## 2026-11-09 (SEO + sharing)
- **Share images:** generated per page with `next/og` (home, /book, /partners). Other pages inherit the home image. Fonts are fetched from Google Fonts at render time (cached, `cacheLife("max")`), the same source as `next/font`, and fall back to the bundled font if unreachable. They render on demand rather than prebuilt; social platforms cache them.
- **Favicon:** the default Next.js `favicon.ico` was replaced by generated `icon` / `apple-icon` (rust "D" in Archivo Black on ink).
- **SEO:** `sitemap.xml`, `robots.txt` (blocks /admin and /api), `twitter:card=summary_large_image`, and Person JSON-LD with social profiles on the home page.
- **LCP images** use `loading="eager"` + `fetchPriority="high"` (`priority` is deprecated in Next 16).
- **Lighthouse (mobile, local prod build):** perf 95–98, accessibility 100, best practices 96, SEO 100 on /, /book, /partners. The only best-practices miss is the Vercel Analytics script 404, which exists only on Vercel, not locally.

## 2026-11-24 — Last Soul proof on Home, Coverage, Partners
Owner-supplied view counts for his Last Soul 2026 videos (from his Instagram/TikTok analytics): hype 388K IG + 105K TikTok; live updates 555K IG + 505K TikTok; recaps 170K IG + 125K TikTok (1,848,000 total). He was the English broadcast commentator; the English stream on rappid.'s YouTube showed 1,007,373 views and ~100 hours (read 2026-11-24). Data lives in `src/content/coverage.ts` (a stand-in until the Phase 2 events/event_stats tables). /coverage is now a Last Soul breakdown (stats, per-platform table, broadcast-desk photo, stream link) with Longhorn Last Stand (Dec 5, 2026, Dripping Springs, TX) as next up. Home proof section and Partners media kit show the two headline numbers. No competitor comparisons.
- 2026-11-26: Added owner's address Tyler@DiggsUltra.com (site.email) to the footer, /book sidebar, /coverage, and the home page Person JSON-LD.

## 2026-12-10: Longhorn Last Stand coverage, multi-race /coverage
Owner-supplied view counts for his Longhorn Last Stand 2026 videos (Dec 5, 2026, Dripping Springs, TX), from his own analytics: 40-minute YouTube roster breakdown 18K; pre-race hype videos 263K Instagram + 37K TikTok; live race updates 420K Instagram + 39K TikTok (777K total). He was live stream commentator in the booth (owner's photos). Four owner photos from ~/Desktop/Longhorn added to public/images/diggs/longhorn-*.jpg, re-encoded with metadata stripped (the originals carried GPS location). `src/content/coverage.ts` is now a list of races (newest first); /coverage renders one section per race plus combined totals (2.63M video views across both races). Home proof stat and Partners line use the new data. Next up: "Matt Johnson's 23 Ranch" per the owner; date and place not yet confirmed, so only the name shows. No race result stated for Longhorn (not supplied). No competitor comparisons.

Longhorn live stream (owner-supplied 2026-12-10, YouTube analytics): 260K views, peak 7K concurrent viewers, steady around 1.5K–2K most of the time. Stream URL and length not supplied, so no link or hours shown. Combined live stream views across both races (1.26M+) replace the Last Soul-only stream stat on /coverage and Home.

## 2026-12-10: "Live stream commentator for" strip, on-air hours
Owner-supplied: Longhorn live stream ran 62 hours and he was on air for "probably" 42; at Last Soul he was on the stream for "probably" 52 of the ~100 hours. Shown as "~42" / "~52" hours on the mic, "~94" combined at the top of /coverage (replaces "Races on the mic"). Owner asked for a clear "Live stream commentator for" line with the Last Soul and Longhorn logos at the top of /coverage. No logo files were on the machine, so the strip shows each race name in display type until the owner supplies the logo files (the `logo` field on each race in src/content/coverage.ts); logos are the races' marks, used only to show the races he called, with files from the owner.

## 2026-12-14: Longhorn write-up removed
Owner asked to remove the Longhorn Last Stand write-up (both story paragraphs and the stream sentence) from /coverage; he will send a rewritten summary. `story` is now empty for Longhorn, and an empty story hides the whole text block. Stats, table, and photos stay. Last Soul unchanged.

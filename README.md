# Mudra Gold website

Gold and silver **buyer** site for Mudra Gold, Gorakhpur and Lucknow.
Content-driven and prerendered: every page is real HTML at build time, then hydrated.

Phase 1 status: the site itself. No admin panel, no form backend, no D1, no media library yet.

## Layout

```
content/                  committed content, one JSON file per record
  settings.json           brand, phones, socials, announcement
  pages/<id>.json         one file per page, one per language (32 files: 16 English, 16 Hindi)
  branches/<id>.json      one per branch
  rates/current.json      the rate collection - present but switched off (see below)
  faqs/ testimonials/ albums/ offers/ posts/ coins/
packages/content-schema/  zod schemas + admin field descriptors (single source of truth)
packages/site/            the public site: Vite + React + TS + react-router
  src/sections/           one component per block type (13)
  src/pages/              route templates
  scripts/prerender.mjs   renders every route to static HTML after the build
```

## Commands

```
npm install
npm run build      # schema -> content bundle -> validate -> vite build -> SSR build -> prerender
npm run dev        # local dev server
npm run validate   # content schema + the build spec's hard rules
```

Build output is `packages/site/dist/site`. Routes are flat files (`about.html`), so `/about`
is served with a 200 and no trailing-slash redirect; the sitemap and canonicals use that form.

## Hard rules that the build enforces

`npm run validate` fails the build if any of these break:

- no field for a pledged-gold deduction rate, and no field for coin making charges or a staff rate list;
- no phone number in content other than the one the owner gave (9621319818);
- no rate row carrying a figure while the rate collection is switched off;
- every internal link must resolve to a real route.

Two more rules live in the renderers, not the schema:

- a testimonial renders only when `published` **and** `consent_on_file` are true;
- an offer renders only inside its own `valid_from`..`valid_to` window.

## Rates are deliberately not published

The owner's decision (2026-12-17): no rate number appears anywhere on the site. The counter
negotiates and quotes a rate that can move, so a published figure would tie their hands.

How that lives in the model:

- `content/rates/current.json` stays, with `publish: false` and the reason in `note`.
- The `rate_strip` block type stays in the schema and the registry, but the renderer returns
  nothing while `publish` is false, so no page can show a board by accident.
- `npm run validate` fails if any row carries a rate while `publish` is false.
- The gold-rate page is a real page that gives the number instead of a figure: call or WhatsApp
  for today's rate, why it moves, and what the final amount depends on.
- Phase 2's admin must not offer a rate entry screen.

## Adding a section type

Three files: `content-schema/src/blocks.ts` (schema + field descriptor), `site/src/sections/<Type>.tsx`
(renderer), one line in `site/src/sections/index.tsx`. Unknown block types in existing content are
skipped at render, never fatal.

## Content admin (Phase 2)

The office edits the site at `/admin`. It is password-gated, `noindex`, and not
linked from any public page.

- UI: `packages/site/public/admin/` (plain HTML/CSS/JS, no build step)
- API: `functions/api/admin/` (Cloudflare Pages Functions)
- Saving commits the changed `content/*.json` file through the GitHub API; the
  Pages project rebuilds from that commit, which is the same publish path the
  site already uses.

Three environment variables must be set on the Pages project (Settings →
Environment variables, Production and Preview):

| Name | What it is |
| --- | --- |
| `ADMIN_PASSWORD` | the password the office types at /admin |
| `ADMIN_SESSION_SECRET` | any long random string; signs the 12-hour session cookie. Optional: if it is absent the signing key is derived from `ADMIN_PASSWORD` instead, which works but is weaker — anyone who learns the password could then mint a session — so set it when convenient. |
| `GITHUB_TOKEN` | fine-grained token on this repo with Contents: read and write |

Optional: `GITHUB_REPO` (defaults to `Sanskar-25may/mudra-gold-site` — set it to
`Mudragold-IT/MudraGold-Website` after the move) and `GITHUB_BRANCH` (default
`main`).

Nothing in the admin reads or writes a gold rate: the content model has no such
field, by design.

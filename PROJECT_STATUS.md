# Project Status

Last updated: 2026-12-02

## Summary

The application is **functionally complete and tested**. The vocabulary database
now contains **3,000 unique entries**, meeting the stated volume target.

The database is **not yet human-verified**. 236 entries are `Partially Verified`
by a dictionary API and 2,764 remain `Needs Review`. This file separates those
facts so the project is not described as fully finished when it is not.

## Recovery note (2026-11-30)

An earlier session stopped after writing `data/vocabulary/parts/I2.json` but
before merging it. The file was 60 valid entries written after the last build.
It was merged, its two validation errors were fixed at source, and the index,
reports and status files were regenerated. No earlier vocabulary was removed or
rewritten.

The remaining volume was then authored in additional part batches and merged
with `npm run data` after each batch.

## Content audit progress (2026-12-02)

- All 236 `Partially Verified` entries have had an AI-assisted content pass
  (offsets 0–235 of the audit list).
- The `Needs Review` first pass is complete: 2,764 of 2,764 entries reviewed
  (Phase A, offsets 0–2,763); none remain unread. The plan is in
  `NEEDS_REVIEW_AUDIT_PLAN.md`.
- 57 corrections are logged in `CONTENT_AUDIT_REPORT.md`.
- No entry has been promoted to `Verified`; this audit does not create
  verification evidence, and human review is still required.

## Final QA (2026-12-02)

- All 95 mechanical lint findings were classified: 35 shared Bengali meanings,
  31 inflected examples, 11 shared synonym sets and 10 shared definitions are
  allowed patterns; 8 short explanations are false positives. 0 were genuine
  issues and no lint-driven edit was needed.
- All 57 logical corrections (58 table rows) are present in the generated data;
  54 are backed by part files and 4 are letter-file-only because no part contains
  those headwords.
- 3,000 entries, 3,000 unique headwords, 3,000 unique ids.
- `npm test` 47/47, `npm run check` clean, `npm run smoke` 40/40, `npm run data`
  0 errors / 0 warnings.
- One separate example defect (`mutable`) was found and fixed during QA.
- One minor speech-messaging gap was flagged: the zero-voice message is not
  reachable through the current click handler. No code was changed; it needs a
  human decision.
- Full results and the manual test checklist: `FINAL_QA_REPORT.md`,
  `FINAL_QA_LINT.md`, `MANUAL_TESTING_CHECKLIST.md`.

## Navigation (2026-12-02)

Phase 1 of the approved navigation prototype is implemented in production.

- Static header, mobile tab bar and footer markup now ship in all seven HTML
  pages; `shell.js` adopts them instead of injecting them after JavaScript runs.
- Cross-document View Transitions give a short directional cross-fade; the
  header and tab bar are pinned and never flash.
- Forward/Back direction comes from history indexes and the navigation order.
- Back/Forward and reload restore scroll after async content has rendered.
- Reduced motion disables the transition; unsupported browsers keep the existing
  crossfade or instant navigation.
- No router, framework, speculation rules or Phase 2 prerendering was added.
- `npm run shell` regenerates the static shell; `npm run shell:check` detects
  drift.

Verified: `npm test` 47/47, `npm run check` clean, `npm run smoke` 40/40,
`npm run data` 0 errors / 0 warnings, navigation suite 26/26, 0 console errors,
CLS 0 on all seven pages. Details: `NAVIGATION_REPORT.md`.

## Deployment (2026-12-02)

- Repository: <https://github.com/Mehedi-Hasan30/gre-vocabulary-master>
  (public, default branch `main`).
- Live site: <https://mehedi-hasan30.github.io/gre-vocabulary-master/>
- GitHub Pages is configured as `main` / `/ (root)` with HTTPS enforced. The
  first build completed successfully from commit `28a6098`.
- `.nojekyll` disables Jekyll processing; `.gitignore` keeps dependencies,
  logs, caches, secrets and local artifacts out of the repository.
- All application URLs are relative, so the site works both at the server root
  and under the `/gre-vocabulary-master/` project path.
- Verified against the live URL: every page, the word detail route, search,
  daily reveal, practice answer flow, revision rating flow, progress chart,
  manifest, service worker scope, offline cache, reset-to-top header and mobile
  tab bar. 40/40 smoke checks, 26/26 navigation checks, 0 console errors,
  0 horizontal overflow, CLS 0.

## Requirements checklist

| Requirement | Status | Evidence |
| --- | --- | --- |
| Mobile-first responsive app | Done | Headless Chrome checks at 375, 430, 768, 1024, 1440px; no horizontal overflow |
| App-like navigation without an SPA | Done | Static shell + cross-document View Transitions; 26/26 navigation checks; `NAVIGATION_REPORT.md` |
| Premium editorial visual design | Done | Custom token system, serif display type, light/dark themes |
| Home dashboard | Done | Today's plan, progress ring, due count, streak, recent activity |
| Vocabulary Library | Done | Search, filters, A-Z, sort, random word, load-more, bookmarks |
| Word details | Done | All 17 fields, sources, SRS status, related words, prev/next |
| Daily Learning (10/15/20/30) | Done | Reveal-first cards, resume, target change, keyboard shortcuts |
| Spaced repetition (1/3/7/14/30/60) | Done | Again/Difficult/Good/Easy, due queue, next-interval previews |
| Practice: 7 modes | Done | Word-to-meaning, meaning-to-word, synonym, antonym, fill blank, sentence completion, mixed |
| Progress page | Done | 14-day activity, mastery buckets, category coverage, difficult words, quiz history, data quality |
| Search by word/English/Bengali/synonym/antonym | Done | Unit tests cover Bengali, synonym and antonym search |
| Light/dark theme + persistence | Done | `theme-init.js` avoids flash; settings dialog offers light/dark/system |
| Local storage with versioning | Done | `gvm.progress.v1`, schema version 1, corrupt-data backup |
| Export/import with validation + overwrite confirmation | Done | Unit tests for valid, invalid, newer-schema and other-app imports |
| PWA manifest + service worker + icons | Done | 192/512 PNG, SVG, apple-touch-icon; offline navigation tested |
| Data separated from logic | Done | JSON database, core modules, page controllers, UI toolkit |
| No giant JS file | Done | Largest module is a single page controller; shared logic is split |
| Validation script | Done | `scripts/validate-vocabulary.js`; current result 0 errors, 0 warnings |
| Database report | Done | `DATABASE_REPORT.md` + `data/metadata/database-report.json` |
| Unit tests | Done | 47 tests passing |
| Browser smoke tests | Done | 40 checks passing, 0 console errors |
| README | Done | Setup, architecture, data rules, limitations |
| **3,000 unique GRE words** | **Done - 3,000** | A 165, B 135, C 275, D 130, E 125, F 120, G 125, H 120, I 100, J 100, K 100, L 100, M 100, N 100, O 100, P 140, Q 88, R 100, S 145, T 126, U 100, V 100, W 100, X 25, Y 100, Z 81 |
| Human verification of content | **Not done** | 236 `Partially Verified` by dictionary API; 2,764 `Needs Review`; 0 human-verified |

## Test evidence

### Unit tests

```
node --test "tests/*.test.js"
47 tests, 47 pass, 0 fail
```

Covered:

- date keys, month boundaries, leap day, DST-safe differences
- SRS intervals, all four ratings, lapses, mastery, preview immutability
- storage normalisation, export wrapper, import validation and rejection paths
- search ranking, Bengali/synonym/antonym matching, filters, facets, pagination
- all seven quiz modes, deterministic seeds, distractor rejection, blanking
- deterministic daily plans, target limits, due-first ordering, seeded helpers

### Browser smoke tests

```
node scripts/smoke-test.js
40/40 checks passed, 0 console errors
```

Covered:

- all seven pages at 375, 430, 768, 1024 and 1440px
- no horizontal overflow, no stuck `aria-busy`, no data-load error state
- library search narrows results
- daily reveal shows the meaning and Bengali
- practice quiz accepts an answer and shows feedback
- service worker becomes active
- manifest loads
- offline library still renders 24 cached word cards

### Navigation checks

```
production-nav-test.cjs
26/26 checks passed, 0 console errors
```

Covered:

- static header at first paint, `readystate=interactive` and first frame, 67 px
- pinned `site-header` / `mobile-nav` snapshots with no animation
- forward direction across all five nav sections
- Back/Forward direction from real history indexes (`traverse`)
- directional transition animations applied
- direct word URL and refresh
- Back scroll restoration (`700 → 700`)
- reduced motion
- header and nav rendering without JavaScript
- no Phase 2 speculation rules
- no added navigation delay

### Data validation

```
3,000 entries, 3,000 unique headwords, 3,000 unique ids
330 beginner, 1,188 intermediate, 1,482 advanced
0 errors, 0 warnings
```

Every entry has IPA, Bengali meaning, definition, explanation, example, sentence
explanation, synonyms, antonyms, difficulty, usage context, GRE relevance,
category, verification status and a sources array.

## What is genuinely missing

### 1. Human content review

The dictionary API can confirm spelling, IPA, part of speech and a rough meaning
overlap. It cannot confirm:

- whether the Bengali translation is natural and correct
- whether the explanation captures the right nuance
- whether the example is idiomatic
- whether synonyms are truly same-sense

For that reason the app does not label entries `Verified` automatically.

### 2. Pronunciation recordings

Pronunciation uses `SpeechSynthesis`, so it depends on voices installed on the
device. There are no bundled audio recordings.

## Next steps, in order

1. Run `npm run verify -- --limit 50` (or per letter) to extend API evidence.
2. Have a fluent Bengali speaker review meanings, explanations and examples.
3. Promote reviewed entries to `Verified` with real source references.
4. Re-run `npm test`, `npm run check` and `npm run smoke` after content edits.
5. Run `npm run data` again so the index and reports reflect new statuses.

## Honest completion estimate

| Area | Completion |
| --- | --- |
| Application features | 100% of the requested pages and interactions |
| Engineering quality | Validation, tests, docs and offline checks in place |
| Vocabulary content | 100% of the 3,000-word target |
| Content verification | 0% human-verified; 236 entries have API evidence |

The correct description today is: **a complete, working vocabulary app with a
full 3,000-word database whose content still awaits human verification.**

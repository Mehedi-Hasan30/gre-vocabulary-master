# GRE Vocabulary Master

A mobile-first GRE vocabulary app that runs entirely in the browser. It pairs a
carefully structured word database with spaced repetition, seven quiz modes,
Bengali meanings and offline support. There is no backend, no account and no
API key.

![Dashboard at 375px](screenshots/index-html-375.png)

**Live site:** <https://mehedi-hasan30.github.io/gre-vocabulary-master/>

## Quick start

```bash
# 1. Start the included static server
node scripts/serve.js

# 2. Open the address it prints
# http://localhost:4173
```

`file://` is **not** supported for the real app: browsers block `fetch()` for
local JSON and will not register a service worker. Opening `index.html`
directly shows a friendly explanation instead of a broken page.

Requirements: Node.js 18 or newer for the scripts. The app itself is plain
HTML, CSS and ES modules.

## What is in the app

| Page | What it does |
| --- | --- |
| **Dashboard** (`index.html`) | Today's plan, real progress, due reviews, streak, recent words |
| **Library** (`pages/library.html`) | Search by word, meaning, Bengali, synonym or antonym; filters; A–Z; random word; load-more |
| **Word details** (`pages/word.html`) | IPA, Bengali meaning, definition, explanation, example, sentence explanation, synonyms, antonyms, usage, GRE relevance, sources, review status |
| **Daily Learning** (`pages/daily.html`) | 10/15/20/30-word plan, reveal-first recall, mark learned, resume later |
| **Revision** (`pages/revision.html`) | Due queue and flashcards rated Again / Difficult / Good / Easy |
| **Practice** (`pages/practice.html`) | Seven quiz modes with instant explanations and saved scores |
| **Progress** (`pages/progress.html`) | Activity chart, mastery buckets, category coverage, difficult words, quiz history, data quality |

### The seven practice modes

1. Word to Meaning
2. Meaning to Word
3. Synonym Selection
4. Antonym Selection
5. Fill in the Blank
6. Sentence Completion
7. Mixed Vocabulary Quiz

Questions are generated locally from the database. Distractors are real entries,
never invented, and a distractor that is a synonym of the answer is rejected.

### Navigation

The app stays multi-page: every page is its own document with its own URL. The
header, mobile tab bar and footer are static HTML in each page, so they paint
before any script runs. Cross-document View Transitions add a short directional
cross-fade on navigation; the header and tab bar are pinned and never flash.
Forward and Back animate in opposite directions, scroll is restored on
Back/Forward and reload, and `prefers-reduced-motion` turns the animation off.
Browsers without View Transitions navigate instantly. Full details:
`NAVIGATION_REPORT.md`.

## Spaced repetition

The scheduler is a small SM-2-inspired algorithm with fixed intervals:

```
1 → 3 → 7 → 14 → 30 → 60 days
```

| Rating | Effect |
| --- | --- |
| **Again** | Move back one step, due at the previous interval, count a lapse |
| **Difficult** | Repeat the current interval |
| **Good** | Move forward one step |
| **Easy** | Move forward two steps |

A new word starts at the 1-day step; “Easy” on a first review starts at 3 days.
A word is “mastered” when it reaches the 60-day interval, but it can still return
for maintenance reviews.

Daily plans are deterministic for a date and target, so reloading does not
reshuffle the day. New words come first, then due reviews, then older words.

## Data model

```
data/
  vocabulary/
    A.json … Z.json       full entries, one array per letter
    parts/                authoring batches (merged into the letter files)
  metadata/
    schema.json           field definitions and allowed values
    CONTENT_GUIDE.md      authoring rules
    index.json            compact search/quiz index (generated)
    validation-report.json
    database-report.json
    verification-log.json (created by the verification script)
```

Each full entry has 17 fields:

```json
{
  "id": "w-a-0001",
  "word": "abate",
  "pronunciation": "/əˈbeɪt/",
  "partOfSpeech": ["verb"],
  "englishMeaning": "To become less strong, intense, or widespread over time.",
  "bengaliMeaning": "কমে যাওয়া; তীব্রতা হ্রাস পাওয়া",
  "detailedExplanation": "…",
  "example": "…",
  "sentenceExplanation": "…",
  "synonyms": ["diminish", "subside", "wane"],
  "antonyms": ["intensify", "increase"],
  "difficulty": "Intermediate",
  "usageContext": "…",
  "greRelevance": "High",
  "category": "Change & Movement",
  "verificationStatus": "Needs Review",
  "sources": []
}
```

The generated index stores short keys (`w`, `p`, `m`, `b`, `s`, `a`, `d`, `g`,
`c`, `l`, `pos`, `ex`, `sx`) so lists and quizzes need one small download.
Full explanations load only when a word page opens.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm start` / `npm run serve` | Static server on port 4173 |
| `npm run merge` | Merge `data/vocabulary/parts/*.json` into letter files, de-duplicating headwords |
| `npm run validate` | Strict structural validation; writes `validation-report.json` |
| `npm run build` | Build `data/metadata/index.json` |
| `npm run shell` | Regenerate the static header, mobile nav and footer in all seven pages |
| `npm run shell:check` | Fail if any page's static shell is out of date |
| `npm run data` | Merge → validate → build → report |
| `npm run report` | Write `DATABASE_REPORT.md` and the JSON report |
| `npm run verify -- --limit 50` | Cross-check entries against dictionaryapi.dev |
| `npm run check` | Parse every JS file, verify imports and HTML asset links |
| `npm test` | 47 unit tests (dates, SRS, storage, search, quiz, planner) |
| `npm run smoke` | 40 real-browser checks in headless Chrome at 375–1440px, including offline |

### Verification policy

`Needs Review` is the default. The verification script can promote an entry to
`Partially Verified` only when the public dictionary API confirms the headword,
part of speech, IPA and a meaning overlap, and it records the API URL as a
source. It never assigns `Verified`: that label is reserved for human review of
the Bengali meaning, nuance and example, which an English dictionary API cannot
provide.

No source is invented. An entry with no evidence keeps an empty `sources` array.

## Storage and portability

Progress lives in one versioned `localStorage` key: `gvm.progress.v1`.

- Theme (`light`, `dark`, `system`) persists.
- Daily target, speech rate, bookmarks, learned words, review schedule, activity,
  recent words and quiz history are saved locally.
- Settings → **Export progress** downloads a JSON file with an app marker,
  schema version, summary and data.
- **Import** validates the file, refuses newer schema versions and other apps,
  then asks for confirmation before replacing current progress.
- **Reset** requires confirmation and cannot be undone without an export.

## PWA and offline

The app ships `manifest.webmanifest`, a service worker, SVG icons and PNG
192/512 icons. The app shell and search index are precached; letter files and
other same-origin requests are cached on first use.

**Service workers require HTTPS or `http://localhost`.** They do not work from
`file://`. Installation and offline mode are therefore tested through the local
server, not by double-clicking the HTML file.

## Accessibility and responsive behaviour

- Skip link, landmarks, labelled controls and visible focus styles.
- Bottom navigation on mobile; full navigation on desktop.
- `aria-live` regions for quiz feedback and toasts.
- Keyboard support: daily plan (← →, Space, L, B) and review (Space, 1–4).
- Reduced-motion media query disables transitions and smooth scrolling.
- Tested without horizontal overflow at 375, 430, 768, 1024 and 1440px.
- Colour is never the only signal: correct/wrong answers also carry icons and text.

## Current data status (honest)

The application is complete and the vocabulary database now holds **3,000
unique entries**, one for every planned slot.

| Measure | Value |
| --- | --- |
| Entries | **3,000** |
| Letters present | All 26 (A 165, B 135, C 275, D 130, E 125, F 120, G 125, H 120, I 100, J 100, K 100, L 100, M 100, N 100, O 100, P 140, Q 88, R 100, S 145, T 126, U 100, V 100, W 100, X 25, Y 100, Z 81) |
| Letters missing | None |
| Validation errors | 0 errors, 0 warnings |
| Difficulty split | 330 Beginner, 1,188 Intermediate, 1,482 Advanced |
| Verification | 0 Verified, 236 Partially Verified, 2,764 Needs Review |
| Distance to target | 0 words |

The count is met; the remaining gap is **human verification**, not volume. Most
entries are still `Needs Review` because the automatic check cannot confirm the
Bengali wording, nuance or idiomatic examples. See `PROJECT_STATUS.md` for the
exact checklist and next steps.

### Final QA (2026-12-02)

- 95 mechanical lint findings classified: 0 genuine, no lint-driven edit.
- 57 logical corrections verified in source and generated data.
- 3,000 entries, 3,000 unique headwords, 3,000 unique ids.
- `npm test` 47/47, `npm run check` clean, `npm run smoke` 40/40, `npm run data`
  0 errors / 0 warnings.
- One example defect (`mutable`) fixed during QA; no UI or schema change.
- Full results: `FINAL_QA_REPORT.md`; per-finding table: `FINAL_QA_LINT.md`;
  manual pass: `MANUAL_TESTING_CHECKLIST.md`.
- No entry is `Verified`; human review is still required.

## Adding vocabulary

1. Put a JSON array in `data/vocabulary/parts/<batch>.json` following
   `data/metadata/CONTENT_GUIDE.md`.
2. Run `npm run data`.
3. Fix any validation errors before committing.
4. Run `npm run verify -- --letter=Q` (or `--limit=50`) if you want API evidence.
5. Run `npm run data` again so the index reflects new sources/statuses.

IDs must be stable (`w-<letter>-####`). The merge script preserves existing IDs
and only assigns new ones when an ID is missing or conflicts, so saved progress
survives content updates.

## GitHub Pages

The production site is published from the `main` branch at `/ (root)`:

<https://mehedi-hasan30.github.io/gre-vocabulary-master/>

There is no build step and no server-side code. All application paths are
relative, so the site works both at `http://localhost:4173/` and under the
GitHub Pages project path. The service worker is registered from the project
root and therefore keeps the correct scope on Pages. `.nojekyll` tells GitHub
Pages to publish the files as-is instead of running Jekyll.

To update the live site, commit and push to `main`. GitHub Pages redeploys
automatically.

## Project layout

```
index.html                  dashboard
pages/                      six secondary pages
assets/css/                 tokens, base, components, pages, navigation
assets/js/core/             data, storage, state, SRS, planner, search, quiz, speech
assets/js/ui/               DOM helpers, icons, components, charts
assets/js/pages/            one controller per page
assets/js/shell.js          shared header, nav, settings, global controls
assets/js/nav-transition.js direction, scroll restoration, prefetch fallback
assets/icons/               SVG + PNG app icons
data/                       vocabulary and metadata
scripts/                    server, data pipeline, validation, verification, tests
scripts/build-shell.js      static shell generator
tests/                      Node unit tests
```

## Limitations

- 3,000 words are present, but most still need review by a fluent Bengali speaker.
- Bengali meanings and nuance have not been reviewed by a fluent human reviewer.
- Pronunciation uses the device's installed speech voices; quality varies by OS.
- No accounts or cloud sync. Export/import is the only way to move progress.
- Navigation transitions require cross-document View Transitions (Chrome 126+,
  Safari 18.2+, Firefox 162+); older browsers navigate instantly. Speculative
  prerendering (Phase 2) is not implemented.
- The dictionary API is a free public service and may rate-limit or change.
- No analytics, ads or tracking of any kind.

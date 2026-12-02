# Final Quality Assurance Report

Date: 2026-12-02
Scope: all 3,000 vocabulary entries, the 95 mechanical lint findings, the 57
logged content corrections, pronunciation/speech features and the existing
application surface.
Method: read-only data inspection, mechanical checks, targeted semantic sampling,
source-code review and the project's test suite. No vocabulary was added and no
UI, schema or application code was changed.

## 1. Executive result

| Measure | Result |
| --- | ---: |
| Entries | 3,000 |
| Unique headwords | 3,000 |
| Unique ids | 3,000 |
| Validation errors / warnings | 0 / 0 |
| `Verified` | 0 |
| `Partially Verified` | 236 |
| `Needs Review` | 2,764 |
| Mechanical lint findings | 95 |
| Lint findings that are genuine issues | 0 |
| Logical corrections verified | 57 (58 table rows) |
| Corrections added during QA | 1 (`mutable`) |
| Unit tests | 47 / 47 pass |
| Browser smoke checks | 40 / 40 pass, 0 console errors |
| Syntax/import/asset check | Clean |

No entry was promoted to `Verified`. The database still needs a fluent Bengali
speaker's documented review before any entry can carry that label.

## 2. Commands run

| Command | Result |
| --- | --- |
| `npm test` | 47 tests, 47 pass, 0 fail |
| `npm run check` | 41 JavaScript files, 85 relative imports, 7 HTML pages, 57 linked assets; no problems |
| `npm run smoke` | 40/40 checks, 0 console errors (with the local server running) |
| `npm run data` | 3,000 entries; 3,000 unique headwords; 3,000 unique ids; 0 errors / 0 warnings |
| `node scripts/audit-lint.js --verbose` | 95 findings |
| Correction verification script | 58 rows; 58 present in generated data; 54 also part-backed; 4 letter-only by design; 0 genuine failures |
| Uniqueness/structure script | 3,000 unique words and ids; no structural anomaly |

The first `npm run smoke` attempt failed because the static server was not
running. The server was started with `node scripts/serve.js`, the suite then
passed 40/40, and the server was stopped afterwards. This is an environment
prerequisite, not an application defect.

## 3. The 95 mechanical lint findings

Full per-finding table: `FINAL_QA_LINT.md`.

| Kind | Count | Classification | Content fix |
| --- | ---: | --- | --- |
| `shared-bengali-meaning` | 35 | Allowed pattern — true synonyms | None |
| `example-missing-headword` | 31 | Allowed pattern — valid inflection | None |
| `shared-synonym-set` | 11 | Allowed pattern — true synonyms/variants | None |
| `shared-english-meaning` | 10 | Allowed pattern — true synonyms | None |
| `short-explanation` | 8 | False positive — under 100 chars but clear | None |

### 3.1 Shared Bengali meanings (35)

Each pair or group was read against its English definitions. They are genuine
same-sense synonyms, for example `abduct`/`kidnap`, `banal`/`hackneyed`,
`belligerent`/`warlike`, `beseech`/`entreat`, `chary`/`wary`,
`clandestine`/`furtive`, `deleterious`/`detrimental`, `ephemeral`/`fleeting`,
`garrulous`/`loquacious`, `immutable`/`unalterable`,
`obstinate`/`stubborn`, `vigilant`/`watchful`. A shared Bengali gloss is
expected for a true synonym and is not a copy-paste defect.

### 3.2 Examples without the exact headword (31)

All 31 examples contain a valid inflected form of the headword, not a different
word. Twenty-eight are regular inflections allowed by `CONTENT_GUIDE.md` rule 6
(for example `adulterating`, `calcified`, `embodies`, `gentrified`,
`idiosyncrasies`, `nullified`, `parried`). Three are irregular but still valid
forms: `gainsaid`, `waylaid` and `withdrew`. The lint rule is literal; no example
was rewritten.

### 3.3 Shared synonym sets (11)

The shared sets belong to true synonyms or spelling variants:
`abstruse`/`arcane`, `abysmal`/`horrendous`, `beseech`/`supplicate`,
`dally`/`tarry`, `gabble`/`yabber`/`yatter`, `gall`/`temerity`,
`krypton`/`xenon`, `naught`/`zilch`, `yeti`/`yowie`,
`ytterbium`/`yttrium`, `zephyrean`/`zephyrous`. The noble-gas and rare-earth
sets are category-level but accurate for both headwords.

### 3.4 Shared English meanings (10)

The identical definitions belong to true synonyms: `baffle`/`perplex`,
`concise`/`succinct`, `debacle`/`fiasco`, `deceive`/`delude`,
`despot`/`tyrant`, `encomium`/`panegyric`, `ephemeral`/`fleeting`,
`eradicate`/`obliterate`, `obsequious`/`servile`, `teeter`/`totter`.
No definition was copied onto a wrong-sense headword.

### 3.5 Short explanations (8)

`betoken` (95 chars), `brigand` (91), `embark` (97), `enmity` (98), `hurl` (89),
`upbraid` (89), `walk` (98) and `yammer` (90) are below the 100-character lint
threshold. Each was read in full; each is clear, teaches the sense and is
supported by its example. The threshold is a style signal, not a defect, and the
text was not padded.

### 3.6 Lint conclusion

No lint finding required a content edit. The 95 findings are 87 allowed patterns
and 8 false positives. The lint is useful for spotting copy-paste, but its
literal headword and length rules produce expected noise.

## 4. Verification of the 57 logged corrections

The audit report contains 58 correction table rows representing 57 logical
corrections. `decibel` has two field rows (example and sentence explanation)
counted as one logical correction. Every row was checked against:

1. the generated letter file used by the app, and
2. the part-file source that supplies the content.

| Source | Rows |
| --- | ---: |
| Backed by `data/vocabulary/parts/*.json` | 54 |
| Letter-file-only (no part contains the headword) | 4 |
| **Total rows** | **58** |
| Genuine failures | **0** |

The verification script reports four part-source misses; they are exactly the
four letter-file-only rows below and are expected, not failures.

The four letter-file-only corrections are `ascribe` (`w-a-0125`), `abridge`
(`w-a-0010`), `adhere` (`w-a-0043`) and `aplomb` (`w-a-0103`). No part file
contains these headwords, so `A.json` is the source of truth; the plan permits a
direct letter-file fix in that case. All four values are present in the generated
`A.json`.

The QA pass added one further correction, `mutable` (`w-m-0038`), to
`data/vocabulary/parts/M1.json`; it is present in both `M1.json` and `M.json`.

## 5. Uniqueness and structural integrity

| Check | Result |
| --- | --- |
| Duplicate headwords | 0 |
| Duplicate ids | 0 |
| Id format `w-<letter>-####` | 3,000 / 3,000 valid |
| Id letter matches headword | 3,000 / 3,000 |
| Lower-case single-word headwords | 3,000 / 3,000 |
| Required 17 fields | Present in every entry |
| Unexpected fields | 0 |
| Part-of-speech enum | All valid |
| Difficulty / GRE relevance / status enums | All valid |
| Category enum | All valid |
| `Partially Verified` entries with a source | 236 / 236 |
| `Needs Review` entries with an empty source | 2,764 / 2,764 |
| `Verified` entries | 0 |
| Duplicate examples | 0 |
| Duplicate detailed explanations | 0 |

## 6. Content integrity review

### 6.1 Bengali meanings

- 3,000 / 3,000 contain Bengali script.
- 0 contain Latin text.
- 0 contain a wrong-script block.
- 2 contain only punctuation outside the Bengali block: `litotes` uses ASCII
  single quotes around a quoted phrase, and `queer` uses `+` in a transliterated
  identity term. Both are intentional and not defects.
- The 35 shared glosses are true synonyms (section 3.1).
- Human nuance review is still outstanding for all 3,000 entries.

### 6.2 IPA

- 3,000 / 3,000 have a non-empty transcription wrapped in `/slashes/`.
- 0 contain `?` or replacement characters.
- 6 use the standard optional `(r)` notation: `sober`, `spectacular`, `spur`,
  `squander`, `stellar`, `swagger`.
- 1 uses ASCII `g` instead of IPA `ɡ` (`stagnant`); this is a style
  inconsistency, not a wrong transcription.
- `aberrant` uses `ɛ`, `denouement` uses nasalisation, and `quaich` uses `x`;
  all are valid IPA symbols.
- No invented or empty transcription was found.

### 6.3 Examples

- 0 examples exceed 20 words.
- 603 examples are under 8 words (1 at 3 words, 3 at 4, 36 at 5, 162 at 6,
  401 at 7), below the 8-word guidance. They are natural and illustrate the
  taught sense; they were flagged, not mass-rewritten, because padding 603
  sentences would be a broad stylistic change with little learning benefit.
- 31 examples use an inflected form (allowed; section 3.2).
- 1 example used the antonym instead of the headword: `mutable` said "not
  immutable", so `mutable` appeared only as a substring. This was a genuine
  defect and was fixed to "The constitution was designed to be stable yet mutable
  when needed."
- 0 duplicate examples across entries.

### 6.4 Synonyms

- 0 duplicate synonyms within an entry.
- 0 self-synonyms.
- 0 synonym/antonym overlaps.
- 268 synonyms are multi-word phrases (for example `counting frame`,
  `speed up`); the schema allows this and they are valid same-sense phrases.
- 5 synonyms are capitalised proper nouns/acronyms: `SUV` (`jeep`),
  `New Zealander` (`kiwi`), `Christmas` (`yule` and `yuletide`) and `Roma`
  (`zingaro`). These are acceptable labels but a style review is worthwhile.
- Semantic sampling found one clear multiplicity error: `quadruplet` lists
  `twin`, `triplet` and `sibling`. A twin is one of two and a triplet one of
  three; they are not synonyms of a quadruplet. This is flagged for a human
  editor because a three-item accurate replacement is not obvious.
- Other sampled near-matches are flagged in section 9.

### 6.5 Antonyms

- 0 duplicate antonyms within an entry.
- 0 self-antonyms.
- 0 synonym/antonym overlaps.
- 108 antonyms are multi-word phrases (for example `leave alone`,
  `natural object`); these are valid contrasts.
- Semantic sampling found loose or non-opposite sets on `effigy` (`original`,
  `person`), `gargoyle` (`plain wall`, `blank surface`, `minimalism`), `grisly`
  (`innocuous`), `hanker` (`reject`), `impersonate` (`reveal oneself`,
  `be authentic`, `confess`), `antithesis` (`equivalent`, `counterpart`, `same`),
  `travesty` (`tribute`, `honour`) and `vernacular` (`Latin`, `jargon`). These
  are flagged, not mass-edited, because several are defensible contrasts and the
  guide asks for genuine opposites only.
- `precocious` still lists `retarded`, a dated and offensive usage; this remains
  an open human-review item.

### 6.6 Categories

- All 3,000 use a valid enum value.
- The distribution is broad but plausible: Attitude & Emotion 243,
  Appearance & Quality 219, Society & Politics 205, Behavior & Character 186,
  Nature & Science 186, Change & Movement 183, Conflict & Power 173,
  Health & Body 159, Communication 157, Time & Order 144, and the remaining
  categories between 82 and 139.
- The enum is coarse, so some entries sit in a catch-all category. Flagged for
  human review: `marshal` (Time & Order for arranging resources), `nautical`
  (Change & Movement for sea-related vocabulary), `jambalaya` (Health & Body for
  a rice dish), and the previously noted `verge`, `welter` and `watch`
  (Time & Order).
- No category change was made; the schema has no closer enum and a change would
  be a judgement call, not a confirmed defect.

### 6.7 Verification status and sources

- 236 `Partially Verified` entries each have a real dictionary API URL.
- 2,764 `Needs Review` entries have `sources: []`.
- 0 entries are `Verified`.
- No source was invented or strengthened during QA.

## 7. Pronunciation and speech audit

### 7.1 Data

- Every entry has an IPA transcription; no entry relies on an empty value.
- The IPA is displayed on word details, daily cards, revision cards and word
  cards, with `IPA unavailable` as a defensive fallback.

### 7.2 Code

`assets/js/core/speech.js` was reviewed:

- Feature-detects `speechSynthesis` and `SpeechSynthesisUtterance`.
- Caches voices, listens for `voiceschanged`, and prefers English voices.
- Prefers a short list of known good voices, then `en-GB`, `en-US`, then the
  first English voice.
- Cancels the previous utterance before speaking.
- Clamps rate to 0.5–1.4 and fixes pitch at 1.
- Fires `onStart`/`onEnd` callbacks and handles errors.
- Returns `false` when speech is unsupported or the text is empty; the caller
  then shows `speechStatusMessage()`.
- If voices exist but none are English, it falls back to the browser's default
  voice with `lang` set to `en-US` rather than failing.
- Minor messaging gap: `speak()` returns true whenever the speech API exists, so
  `speechStatusMessage()`'s "no voice installed" branch is not reached through
  the current click handler. This does not stop pronunciation, but the message
  may not appear on a device with zero voices. Flagged for human review; no code
  change was made during QA.

`assets/js/shell.js` delegates clicks on `[data-speak]`, reads the text from the
button, applies the saved speech rate, toggles an `is-speaking` class and shows a
toast on failure. `speakButton()` supplies an accessible name and a visible
label. Speak controls appear on word details, daily cards, revision cards and
word cards.

### 7.3 Result

No confirmed defect in the pronunciation data or the core speak path. One minor
messaging gap is noted above (the zero-voice message is not reachable through the
current handler). The known limitation is environmental: there are no bundled
recordings, so quality and availability depend on the device's installed voices.
The manual checklist covers voice availability, rapid clicks, rate changes,
unsupported browsers and offline behaviour.

## 8. Application features and manual testing

The application surface was inspected without changing UI or application code.
Automated coverage already exists for dates, SRS, storage, search, all seven quiz
modes, planner determinism, responsive rendering, library search, daily reveal,
practice feedback, service worker, manifest and offline library rendering.

A complete human pass is prepared in `MANUAL_TESTING_CHECKLIST.md`, covering:

- setup and data pre-checks;
- dashboard, library, word details, daily learning, revision, practice and
  progress;
- settings, export/import/reset, corrupt storage and quota handling;
- pronunciation and speech;
- responsive layout, keyboard, screen reader and reduced motion;
- PWA installation, service worker and offline behaviour;
- cross-browser and device checks;
- regression checks after content changes.

No confirmed UI defect and no confirmed pronunciation-data defect were found, so
no UI or application code was changed. One minor speech-messaging gap is flagged
in section 7.2 for a human decision.

## 9. Open items for human review

1. **Bengali nuance** — all 3,000 entries still need a fluent speaker's review.
2. **`quadruplet` synonyms** — `twin`, `triplet` and `sibling` are not
   same-multiplicity synonyms; an accurate three-item replacement is needed.
3. **Other sampled synonym near-matches** — `kilt` (`tartan`), `liaison`
   (`affair`), `jambalaya` (`stew`, `pilaf`), `xeriscape` (`landscape`,
   `conserve`, `plant`), `ziggurat` (`sanctuary`).
4. **Loose antonyms** — `effigy`, `gargoyle`, `grisly`, `hanker`, `impersonate`,
   `antithesis`, `travesty`, `vernacular`.
5. **Category fit** — `marshal`, `nautical`, `jambalaya`, `verge`, `welter`,
   `watch`.
6. **`precocious`** — the antonym `retarded` is dated and offensive; replace it
   after human review.
7. **603 short examples** — under 8 words (mostly 6–7) instead of 8–20; a style
   decision, not a factual defect.
8. **Capitalised synonyms** — `SUV`, `New Zealander`, `Christmas` (twice),
   `Roma`; style review only.
9. **IPA style** — 6 optional `(r)` transcriptions and 1 ASCII `g`; no wrong
   transcription found.
10. **Bengali punctuation** — `litotes` ASCII quotes and `queer` `+`; both
    intentional.
11. **No human verification** — 0 entries are `Verified`; this audit does not
    create verification evidence.
12. **Speech zero-voice message** — `speak()` returns true whenever the speech
    API exists, so the "no voice installed" message is not reached through the
    current click handler. Confirm the desired behaviour on a device with no
    voices before changing code.

## 10. Corrections made during QA

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-m-0038 | mutable | example | `The constitution was designed to be stable but not immutable.` | `The constitution was designed to be stable yet mutable when needed.` | major | The old example contained only the antonym `immutable`; `mutable` appeared only as a substring. The new sentence uses the headword and still matches the sentence explanation. |

This is the only content edit made during final QA. It is logged in
`CONTENT_AUDIT_REPORT.md` and merged with `npm run data`.

## 11. Honest limits

- This is an AI-assisted audit. It can catch structural, factual and clear
  language problems, but it cannot certify Bengali idiom, nuance or naturalness.
- The semantic review used a stratified sample plus all 95 lint findings and the
  entries touched by corrections; it is not a line-by-line human read of all
  3,000 entries.
- The mechanical checks prove structure, uniqueness, script, length and
  duplicate absence; they cannot prove that every synonym or antonym is perfect.
- The browser smoke suite is automated; the manual checklist has not been
  executed by a human in this pass.
- Absence of a finding means no defect was identified, not that an entry is
  perfect.
- No entry was marked `Verified`.

## 12. Navigation Phase 1 addendum (2026-12-02)

This addendum is separate from the vocabulary QA above. Phase 1 of the approved
app-like navigation was implemented after that QA pass, without changing data,
content or visual design. The app remains a multi-page site: seven documents,
real URLs, normal history and the existing service worker.

Verified after the implementation:

| Check | Result |
| --- | --- |
| `npm test` | 47 / 47 pass, 0 fail |
| `npm run check` | Clean — 43 JS files, 86 relative imports, 7 pages, 183 assets |
| `npm run smoke` | 40 / 40 pass, 0 console errors |
| `npm run data` | 3,000 entries, 3,000 unique headwords/ids, 0 errors, 0 warnings |
| `npm run shell:check` | 7 / 7 pages up to date |
| Navigation suite | 26 / 26 pass, 0 console errors |
| Layout stability | CLS 0 on all seven pages at 390 px and 1280 px |

The navigation suite also confirmed static header paint, pinned
`site-header` / `mobile-nav` snapshots, forward/Back direction, Back scroll
restoration (`700 → 700`), direct word URL plus refresh, reduced motion, and
navigation without JavaScript. Keyboard focus + Enter activated a nav link, and
the skip link remains focusable. Full details, limitations and rollback steps:
`NAVIGATION_REPORT.md`.

Phase 2 speculative prerendering was not shipped; no `speculationrules` script
exists in any page.

## 13. Files updated

- `FINAL_QA_REPORT.md` (this report)
- `FINAL_QA_LINT.md` (all 95 findings and classifications)
- `MANUAL_TESTING_CHECKLIST.md`
- `CONTENT_AUDIT_REPORT.md` (QA correction, checkpoint, open items)
- `PROJECT_STATUS.md` (final QA results and navigation status)
- `NAVIGATION_REPORT.md` (Phase 1 navigation implementation and verification)
- `NEEDS_REVIEW_AUDIT_PLAN.md` (final QA note)
- `AUDIT_PLAN.md` (final QA result)
- `README.md` (final QA summary)
- `DATABASE_REPORT.md`, `data/metadata/validation-report.json`,
  `data/metadata/database-report.json`, `data/metadata/index.json` (regenerated
  by `npm run data`)

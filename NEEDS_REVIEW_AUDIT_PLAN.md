# Needs Review Audit Plan

Status: complete — Needs Review Batches 1–111 done (2,764/2,764); first AI-assisted content pass and final QA finished
Created: 2026-12-01
Scope: the **2,764** entries whose `verificationStatus` is `Needs Review`
Predecessor: `CONTENT_AUDIT_REPORT.md` (all 236 `Partially Verified` entries
have had an AI-assisted content pass)
Owner: content audit (AI-assisted; human review still required for `Verified`)

## Why this is a separate plan

The `Partially Verified` pass had external dictionary evidence for spelling,
IPA, part of speech and a rough meaning. The `Needs Review` entries have no
recorded source, so this phase has to check the written content on its own
terms. It is a larger and slower job: **2,764 entries, about 111 batches of 25**.

This plan does not authorise new words, schema changes, UI changes, or automatic
promotion to `Verified`.

## Current baseline

| Measure | Value |
| --- | ---: |
| Total words | 3,000 |
| `Partially Verified` (content pass complete) | 236 |
| `Needs Review` (this plan) | 2,764 |
| `Verified` | 0 |
| Validation | 0 errors / 0 warnings |
| Mechanical lint findings | 95 (mostly notes; see below) |

Current lint composition:

- 35 shared Bengali meanings (often legitimate true synonyms)
- 31 examples using a regular inflection (allowed by `CONTENT_GUIDE.md` rule 6;
  the lint rule is too literal and should not trigger rewrites by itself)
- 11 shared synonym sets
- 10 shared English meanings
- 8 short explanations

These categories account for all 95 current findings.

## Progress checkpoint

- Date: 2026-12-02
- Phase A finished.
- Reviewed: **2,764 of 2,764** `Needs Review` entries (offsets 0–2,763).
- Remaining: **0**.
- Corrections in this phase: **45** (`abridge`, `adhere`, `aplomb`, `abstinence`,
  `bemused`, `braggart`, `bravado`, `badinage`, `barometer`, `bayou`,
  `cessation`, `chronic`, `compelling`, `caviar`, `didactic`, `damask`,
  `decibel`, `exhaustive`, `fawn`, `ferret`, `glib`, `impetuous`, `jejune`,
  `kangaroo`, `lout`, `malevolent`, `malevolence`, `myopic`, `obituary`,
  `predicament`, `reckon`, `tendency`, `verdure`, `warrant`, `wont`,
  `wasteland`, `warden`, `wean`, `warrior`, `xylophagous`, `xylem`, `yeasayer`,
  `yale`, `zoospore`, `zebrass`).
- Validation: 0 errors / 0 warnings; 3,000 unique words.
- Mechanical lint: 95 findings (unchanged; same composition as the baseline).
- Final QA added 1 correction (`mutable`, example) and verified all 57 logical
  corrections. Total project corrections logged: 57.
- Next batch: **none** — the first pass is complete.

## Workload by letter

| Letter | Needs Review | 25-entry batches |
| --- | ---: | ---: |
| A | 123 | 5 |
| B | 135 | 6 |
| C | 208 | 9 |
| D | 130 | 6 |
| E | 125 | 5 |
| F | 120 | 5 |
| G | 125 | 5 |
| H | 120 | 5 |
| I | 100 | 4 |
| J | 100 | 4 |
| K | 100 | 4 |
| L | 100 | 4 |
| M | 100 | 4 |
| N | 100 | 4 |
| O | 100 | 4 |
| P | 117 | 5 |
| Q | 82 | 4 |
| R | 100 | 4 |
| S | 102 | 5 |
| T | 118 | 5 |
| U | 92 | 4 |
| V | 86 | 4 |
| W | 86 | 4 |
| X | 25 | 1 |
| Y | 91 | 4 |
| Z | 79 | 4 |
| **Total** | **2,764** | **111** if batches cross letter boundaries; 118 if strictly letter-aligned |

## Order of work

### Phase A — mechanical hotspots first

Use the existing lint output to inspect entries most likely to contain a real
defect:

1. **Shared English meanings** — check whether two headwords are genuinely
   interchangeable or whether one definition has been copied onto the wrong
   word.
2. **Shared synonym sets** — check whether the set fits both taught senses.
3. **Short explanations** — expand only when the explanation is too thin to
   teach the sense; do not pad for length.
4. **Shared Bengali meanings** — usually legitimate for true synonyms; inspect
   the pair, not the string in isolation.
5. **Inflected examples** — treat as a false positive when the inflection is
   regular, as the content guide allows. Rewrite only if the example is also
   unnatural or illustrates the wrong sense.

### Phase B — high-value vocabulary

Within each letter, prioritise:

1. `greRelevance: High` and `difficulty: Advanced`
2. entries with an empty or weak `detailedExplanation`
3. entries whose synonyms or antonyms look like different senses
4. entries with unusual IPA, part of speech, or category choices

### Phase C — remaining alphabetical sweep

Review the rest letter by letter, 25 entries per batch, using the stable
id-sorted order produced by `scripts/audit-export.js`. Do not skip an entry
because an earlier phase touched a neighbouring word.

## Per-entry checklist

1. **Bengali meaning** — Bengali script, natural phrasing, correct sense, no
   Latin text, no transliteration.
2. **English meaning** — accurate, plain, original, consistent with the
   explanation.
3. **Detailed explanation** — teaches the sense, does not invent facts, does not
   contradict the definition.
4. **Example** — natural, 8–20 words, contains the headword or a regular
   inflection, demonstrates the taught sense.
5. **Sentence explanation** — matches the example and adds no new claim.
6. **Synonyms** — same sense only; no self-reference; no word that is also an
   antonym; no invented words.
7. **Antonyms** — genuine opposites only; `[]` when there is no true opposite.
8. **Metadata** — difficulty, GRE relevance, category and usage context are
   plausible; change only when clearly wrong.
9. **Duplicates** — exact or near-duplicate headwords, identical examples,
   copied explanations.

## Correction rules

- **Source of truth:** fix `data/vocabulary/parts/*.json` first. Some part files
  are compact one-line JSON (`"word":"..."`), so search for both compact and
  pretty-printed forms. If no part contains the word, fix the letter file
  directly.
- Never edit only a generated artifact that a later merge will overwrite.
- Keep the schema at 17 fields and the existing enums.
- Keep the database at 3,000 unique words. Do not add words. Remove a word only
  if a genuine duplicate or invalid entry is proven and documented first.
- Log every correction with id, word, field, old value, new value, severity and
  reason in `CONTENT_AUDIT_REPORT.md`.
- Preserve all corrections from the `Partially Verified` pass.

## Verification policy

- This phase may improve content, but it **must not mark entries `Verified`**.
  `Verified` requires documented human review of Bengali nuance and examples.
- Do not invent sources or strengthen `sources` to look verified.
- If external evidence is collected later, run the existing
  `npm run verify` workflow separately and record what it actually proves. API
  evidence can support at most `Partially Verified` under the current guide.
- A content pass is not human verification. Say so in every report.

## Batch workflow

1. Export the next 25 entries:
   ```bash
   node scripts/audit-export.js --status="Needs Review" --offset=0 --limit=25
   ```
2. Review against the checklist above.
3. Apply safe corrections at the part/letter source.
4. Run:
   ```bash
   npm run data
   ```
5. Confirm `3,000` entries, `0` errors, `0` warnings.
6. Update `CONTENT_AUDIT_REPORT.md` with the batch number, range, corrections,
   notes and validation result.
7. Update the checkpoint in this plan and in `PROJECT_STATUS.md`.

## Quality control

- Re-read 5 random entries from every 10th batch as a second pass.
- Keep a running count of corrections by severity.
- If a batch produces no findings, record that honestly; do not invent edits to
  look productive.
- If a suspected defect cannot be resolved without a fluent Bengali speaker,
  record it as an open question rather than guessing.

## Definition of done for this phase

- All 2,764 `Needs Review` entries have been read at least once against the
  checklist.
- Every safe correction is merged, validated and logged.
- The database still has 3,000 unique words and 0 validation errors.
- No entry is marked `Verified`.
- The report states clearly that human review is still outstanding.

## Estimated effort

At 25 entries per batch, the phase is **111 batches** if batches cross letter
boundaries. At a realistic pace of 3–5 batches per working session, that is
roughly **22–37 sessions**. The estimate is deliberately conservative because
Bengali nuance and synonym/antonym review take longer than structural checks.

## First actions

1. Run `node scripts/audit-lint.js --verbose` and extract the `Needs Review`
   entries from the major categories.
2. Start Phase A with the first shared-definition or shared-synonym cluster.
3. Then start the alphabetical sweep at offset 0:
   ```bash
   node scripts/audit-export.js --status="Needs Review" --offset=0 --limit=25
   ```

## Do not

- Do not add vocabulary or change the schema.
- Do not rebuild the application or touch working UI features.
- Do not overwrite valid corrections from earlier sessions.
- Do not mark anything `Verified` without documented human review and reliable
  evidence.
- Do not treat a clean lint run as proof of content quality.

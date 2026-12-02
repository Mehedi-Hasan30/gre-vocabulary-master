# Content Quality Audit Plan

Status: complete — all 236 `Partially Verified` entries reviewed and the
`Needs Review` first pass finished (2,764 of 2,764) under
`NEEDS_REVIEW_AUDIT_PLAN.md`; final QA finished; human verification still
outstanding
Started: 2026-12-01
Scope: all 3,000 entries in `data/vocabulary/*.json`
Owner: content audit (AI-assisted, human review still required for `Verified`)

## Goal

Improve the accuracy and naturalness of the existing database without changing
its size, schema, or the working application. This is a review-and-correct
project, not an authoring project. No new headwords are added.

## What is reviewed

For every entry, in this order of importance:

1. **Bengali meaning** — correct script, natural phrasing, matches the taught
   sense, not a transliteration, not a different sense of the English word.
2. **English meaning and explanation** — accurate, plain, original, and
   consistent with each other; no encyclopedic errors or invented facts.
3. **Example sentence** — contains the headword, sounds natural, and actually
   demonstrates the taught sense rather than another sense.
4. **Sentence explanation** — matches the example and does not introduce a new
   claim.
5. **Synonyms and antonyms** — same sense only, no self-reference, no
   synonym listed as an antonym, no invented words.
6. **Usage context, difficulty, GRE relevance, category** — plausible and
   internally consistent; only changed when clearly wrong.
7. **Duplicates** — exact or near-duplicate headwords, identical examples,
   copy-paste explanations.

## Order of work

1. The 236 `Partially Verified` entries first. These have API evidence for
   spelling, IPA, part of speech and rough meaning, so a mismatch between the
   evidence and the written content is the highest-value finding.
2. The 2,764 `Needs Review` entries next, letter by letter.

Batches are 25 entries. A batch is finished only after its corrections are
merged, validated, and written into `CONTENT_AUDIT_REPORT.md`.

## Severity levels

| Level | Meaning | Action |
| --- | --- | --- |
| Critical | Wrong word sense, invalid headword, false claim, fabricated source, duplicate entry | Correct immediately; document; remove only if genuinely invalid |
| Major | Misleading definition, example illustrates the wrong sense, wrong synonym/antonym, Bengali says something different | Correct immediately |
| Minor | Awkward but understandable phrasing, weak example, unnatural Bengali, inconsistent metadata | Correct in the same batch when safe |
| Note | Acceptable but worth a second opinion (e.g., a synonym that is only near-equivalent) | Record for human review |

## Correction rules

- **Source of truth:** if a word exists in `scripts/batches/*.json` or
  `data/vocabulary/parts/*.json`, fix the part/batch source and re-expand it.
  Otherwise fix the letter file directly. Never edit only a generated file that
  a later merge will overwrite.
- **Schema is frozen.** Keep exactly 17 fields and the existing enums.
- **Count is frozen at 3,000.** Do not add words. Do not delete a word unless a
  genuine duplicate or invalid entry is proven and documented first.
- **Verification status is evidence-based.** This audit does not mark anything
  `Verified`: that label needs documented human review of Bengali nuance and
  examples, which an automated audit cannot supply. Do not invent sources or
  edit `sources` to look stronger.
- If a correction changes IPA or part of speech on a `Partially Verified`
  entry, the old API evidence no longer supports the new form. Downgrade that
  entry to `Needs Review` and record why.
- Every correction is logged with: id, word, field, old value, new value,
  severity, reason.

## Mechanical checks (run on every batch)

- 17 fields exactly; valid enums; id format; unique id and headword.
- Example contains the headword (case-insensitive).
- No Latin text in `bengaliMeaning`.
- No duplicate synonym within an entry; no synonym also listed as an antonym.
- No identical example shared by two entries.
- No identical `detailedExplanation` shared by two entries.
- Flag identical Bengali meanings across different headwords for manual review
  (often legitimate for true synonyms, but worth checking).

## Reporting

`CONTENT_AUDIT_REPORT.md` is the living log. After each batch it records:

- batch number, date, filter (status/letters), entries reviewed;
- corrections table (id, word, field, severity, change, reason);
- entries needing further investigation;
- validation result and current database counts.

## Limits stated honestly

- This audit is AI-assisted. It can catch factual, structural, and obvious
  language problems, but it cannot replace a fluent Bengali speaker's judgment
  on nuance and idiom.
- Absence of a finding in a batch does not mean an entry is perfect; it means
  no defect was identified in that pass.
- No entry becomes `Verified` through this audit.

## Final QA result (2026-12-02)

- 95 mechanical lint findings classified; 0 genuine issues, no lint-driven edit.
- 57 logical corrections verified in source and generated data (58 table rows;
  `decibel` has two field rows counted as one correction).
- 3,000 entries, 3,000 unique headwords, 3,000 unique ids.
- `npm test` 47/47, `npm run check` clean, `npm run smoke` 40/40, `npm run data`
  0 errors / 0 warnings.
- One separate example defect (`mutable`) fixed and logged.
- One minor speech-messaging gap flagged for a human decision; no code change.
- Full results: `FINAL_QA_REPORT.md`; per-finding table: `FINAL_QA_LINT.md`;
  manual pass: `MANUAL_TESTING_CHECKLIST.md`.
- No entry is `Verified`; human review of Bengali nuance and examples is still
  required.

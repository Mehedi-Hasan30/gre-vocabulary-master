# Content Quality Audit Report

Living log for the review of all 3,000 vocabulary entries.

- Plan: `AUDIT_PLAN.md`
- Started: 2026-12-01
- Method: read-only export (`scripts/audit-export.js`) plus mechanical lint
  (`scripts/audit-lint.js`), corrections applied at the part/batch source and
  re-merged with `npm run data`.
- Verification policy: this audit never marks an entry `Verified`. Human review
  of Bengali nuance is still required for that status.

## Baseline (before content review)

| Metric | Value |
| --- | --- |
| Total entries | 3,000 |
| Verified | 0 |
| Partially Verified | 236 |
| Needs Review | 2,764 |
| Validation errors / warnings | 0 / 0 |
| Mechanical lint findings | 98 |

Mechanical findings at baseline: 35 shared Bengali meanings (mostly true
synonyms), 31 examples using an inflected form rather than the exact headword,
11 shared synonym sets, 10 shared English meanings, 1 shared example, and a
small number of Bengali/Latin and synonym/antonym conflicts.

### Pre-batch corrections

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-a-0125 | ascribe | bengaliMeaning | `আরোপ করা; কোনো কারণ বা ব্যক্তির প্রতি ascribed করা` | `আরোপ করা; কোনো কারণ বা ব্যক্তির প্রতি আরোপ করা` | major | Latin text inside a Bengali field. |
| w-f-0109 | felony | synonyms / antonyms | `misdemeanour` listed in both | synonyms `crime, offence, misdeed`; antonyms `misdemeanour` | major | A word cannot be both a synonym and an antonym. |
| w-j-0052 | jury | example / sentenceExplanation / antonyms | shared example with `verdict`; antonyms `single judge, individual` | new example about deliberation; antonyms `[]` | major | Duplicate example and non-word antonyms. |

## Batch 1 — Partially Verified, offset 0

- Date: 2026-12-01
- Entries reviewed: 25 (`abate` … `allude`)
- Corrections: 0
- Notes for later human review:
  - `accost`: synonym `hail` is only a near-match (friendly greeting vs.
    abrupt approach).
  - `allocate`: antonym `misallocate` is a derived negative, not a clean
    opposite; acceptable but worth a second opinion.
- Result: no factual, structural, or language defect found in this pass.

## Batch 2 — Partially Verified, offset 25

- Date: 2026-12-01
- Entries reviewed: 25 (`aloof` … `caucus`)
- Corrections: 0
- Notes for later human review:
  - `aloof`: Bengali `অসংলগ্ন` leans toward “incoherent”; `নির্লিপ্ত` would be
    more precise for emotional distance.
  - `ambiguous`: synonym `cryptic` is a near-match, not an exact synonym.
  - `ambivalent`: synonym `equivocal` describes ambiguity, not mixed feelings.
  - `antithesis`: antonyms `equivalent, counterpart, same` are loose.
  - `arduous`: category `Quantity & Degree` is the closest available enum value
    but not a perfect fit.
- Result: no correction required in this pass.

## Batch 3 — Partially Verified, offset 50

- Date: 2026-12-01
- Entries reviewed: 25 (`catalyst` … `clutter`)
- Corrections: 3

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-c-0026 | catalyst | bengaliMeaning | `পরিবর্তনের প্রেরণা; অনুঘটক` | `পরিবর্তনের ত্বরক; অনুঘটক` | minor | `প্রেরণা` means motivation; a catalyst speeds change. |
| w-c-0051 | chasten | bengaliMeaning | `শিক্ষা দেওয়া; বিনয়ী করে তোলা` | `শায়েস্তা করা; বিনয়ী করে তোলা` | major | `শিক্ষা দেওয়া` means to teach, not to humble through correction. |
| w-c-0092 | clumsy | bengaliMeaning | `এলোমেলো; অসামঞ্জস্যপূর্ণ` | `আনাড়ি; চলাফেরায় অদক্ষ` | major | The old gloss described messiness/inconsistency, not physical awkwardness. |

- Notes: `calamity` category `Nature & Science` is acceptable for the harvest
  example but the word is broader; `clamor` synonym `hue and cry` is a phrase.
- Validation after batch: 0 errors, 0 warnings (re-run 2026-12-01; the three
  corrections were confirmed present in `parts/C1.json`, `C.json` and the index).

## Batch 4 — Partially Verified, offset 75

- Date: 2026-12-01
- Entries reviewed: 25 (`calcify` … `copious`)
- Corrections: 0
- Notes for later human review:
  - `calcify`: the example uses the regular inflection `calcified`. This is
    allowed by `CONTENT_GUIDE.md` rule 6; the lint's
    `example-missing-headword` finding is a false positive for regular
    inflections, not a content defect.
  - `contiguous`: category `Time & Order` is a poor fit for a spatial sense;
    a geography/quality category would be better if the enum allowed one.
  - `complacent`: synonym `contented` is neutral, while `complacent` is a
    criticism; it is a near-match only.
  - `cant`: `hypocrisy` and `platitude` are near-equivalents, not exact
    synonyms of the “insincere moral talk” sense.
  - `causal`: `productive` and `generative` are near-matches; `causative` is
    the exact synonym.
  - `collusion`: Bengali `ষড়যন্ত্রমূলক মিল` is understandable, but
    `সহযোগিতা` would be more idiomatic.
- Result: no factual, structural, or clear language defect found in this pass.

## Batch 5 — Partially Verified, offset 100

- Date: 2026-12-01
- Entries reviewed: 25 (`cosmopolitan` … `pitfall`)
- Corrections: 3

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-c-0245 | culpable | bengaliMeaning | `দোষারোপযোগ্য, অপরাধী` | `দোষারোপযোগ্য; দোষী` | minor | `অপরাধী` means criminal; culpable means deserving blame, not necessarily criminal. |
| w-p-0020 | paean | bengaliMeaning | `প্রশংসাগীতি; বিজয়গান` | `প্রশংসাগীতি; স্তুতিগান` | minor | A paean is a hymn of praise, not specifically a victory song. |
| w-p-0082 | phobia | antonyms | `attraction, courage` | `attraction` | minor | `courage` is not a genuine opposite of `phobia`; CONTENT_GUIDE rule 8 says to use only true opposites. |

- Notes for later human review:
  - `philistine`: synonym `ignoramus` describes ignorance, not hostility to
    culture; near-match only.
  - `cunning`: synonym `shrewd` is neutral; `cunning` carries deception.
  - `pauper`: antonym `wealthy` is an adjective while the headword is a noun.
  - `passive`: antonym `aggressive` is looser than `assertive`.
  - `particular`: category `Quantity & Degree` is a loose fit.
- Result: three minor corrections merged and validated; no major defect found.

## Batch 6 — Partially Verified, offset 125

- Date: 2026-12-01
- Entries reviewed: 25 (`pittance` … `spasmodic`)
- Corrections: 0
- Notes for later human review:
  - `pittance`: synonym `trifle` means a small thing, not specifically a small
    sum of money; near-match only.
  - `plight`: `dilemma` and `quandary` imply a choice between options, while
    `plight` is a broader difficult situation.
  - `plunder`: synonym `ravage` means devastate rather than steal.
  - `somnolent`: `lethargic` and `sluggish` stress low energy more than
    drowsiness.
  - `quaver`: antonyms `steady` and `firm` are adjectives, not clean verb
    opposites; acceptable but worth a second opinion.
  - `specious`: synonym `plausible but false` is a phrase, not a single word.
- Result: no factual, structural, or clear language defect found in this pass.

## Batch 7 — Partially Verified, offset 150

- Date: 2026-12-01
- Entries reviewed: 25 (`spur` … `swagger`)
- Corrections: 0
- Notes for later human review:
  - `spur`: Bengali `ত্বরান্বিত করা` means accelerate; `উদ্দীপিত করা` is the
    primary sense, and both are acceptable for the taught meaning.
  - `squeamish`: synonym `fastidious` describes pickiness, not disgust.
  - `stoic`: antonym `sentimental` is loose.
  - `supplant`: synonym `usurp` is stronger and implies illegal seizure.
  - `surly`: synonym `sullen` is silent, while `surly` is openly rude.
  - `swagger`: `boast` and `flaunt` describe behaviour, not the gait.
- Result: no factual, structural, or clear language defect found in this pass.

## Batch 8 — Partially Verified, offset 175

- Date: 2026-12-01
- Entries reviewed: 25 (`swamp` … `vast`)
- Corrections: 0
- Notes for later human review:
  - `sweeping`: Bengali `সর্বগ্রাসী` is stronger than the English “broad”.
  - `terse`: antonym `courteous` is not a true opposite; a terse reply can be
    polite.
  - `unabashed`: Bengali `নির্লজ্জভাবে` adds a negative tone that the English
    does not always carry.
  - `usurp`: synonym `overthrow` is broader than seizing a position.
  - `utter` and `vain`: synonyms mix the adjective and verb senses; the
    examples make the intended sense clear.
- Result: no factual, structural, or clear language defect found in this pass.

## Batch 9 — Partially Verified, offset 200

- Date: 2026-12-01
- Entries reviewed: 25 (`vaunt` … `woo`)
- Corrections: 2

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-w-0003 | wanton | bengaliMeaning | `উদ্দেশ্যহীনভাবে ক্ষতিকর; উচ্ছৃঙ্খল` | `ইচ্ছাকৃত ও অপ্ররোচিত ক্ষতিকর; উচ্ছৃঙ্খল` | minor | `উদ্দেশ্যহীন` means purposeless, but the English definition says deliberate and unprovoked. |
| w-w-0021 | wince | bengaliMeaning | `ব্যথায় বা লজ্জায় মুখ চেপে ধরা` | `ব্যথায় বা লজ্জায় মুখ বিকৃত করা; সংকুচিত হওয়া` | minor | A wince is a flinch or grimace, not necessarily covering the face. |

- Notes for later human review:
  - `venial`: synonym `trivial` is weaker; venial means forgivable, not merely
    unimportant.
  - `vernacular`: antonym `Latin` is a historical contrast, not a general
    opposite.
  - `waft`: antonym `remain` is loose.
  - `waylay`: synonym `accost` is close but less hostile.
- Result: two minor corrections merged and validated; no major defect found.

## Batch 10 — Partially Verified, offset 225

- Date: 2026-12-01
- Entries reviewed: 11 (`yearn` … `zeugma`)
- Corrections: 0
- Notes for later human review:
  - `yearn`: antonym `forget` is loose.
  - `yield`: antonym `fail` is loose for the production sense.
  - `yonder`: category `Time & Order` is a poor fit for a spatial word.
  - `yammer`: synonym `whine` describes complaint rather than noisy chatter.
  - `yeoman`: antonym `aristocrat` is a social contrast, not a direct opposite.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 1 — Phase A, offset 0

- Date: 2026-12-01
- Entries reviewed: 25 (`aberrant` … `adept`)
- Corrections: 1
- Phase A hotspot check: only `abstruse` appeared in the mechanical findings
  (shared synonym set with `arcane`); the set fits both taught senses.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-a-0010 | abridge | bengaliMeaning | `সংক্ষেপ করা; সারাংশে পরিণত করা` | `সংক্ষেপ করা; মূল বিষয় রেখে ছোট করা` | minor | Abridging shortens a text; it does not turn it into a summary, and the old gloss contradicted the explanation. |

- Notes for later human review:
  - `aberrant`: category `Behavior & Character` is narrower than the data and
    results sense illustrated by the example.
  - `abrupt`: synonym `curt` covers only the blunt-manner sense.
  - `accessible`: synonym `available` is broader; accessible also implies
    reachability or usability.
  - `acquiesce`: synonym `concede` is close but usually means admitting a point.
  - `acquisitive`: antonym `indifferent` is loose.
  - `accelerate`: antonym `retard` is dated and has an offensive noun use;
    consider replacing it in a later pass.
  - `abstruse`: shares its synonym set with `arcane`; both fit, but the pair
    should be watched if either definition changes.
- Result: one minor correction merged and validated; no major defect found.

## Needs Review Batch 2 — Phase A, offset 25

- Date: 2026-12-01
- Entries reviewed: 25 (`adequate` … `ameliorate`)
- Corrections: 1
- Phase A hotspot check: `adulterate` was flagged only for its regular
  inflection `adulterating` in the example, which `CONTENT_GUIDE.md` rule 6
  allows.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-a-0043 | adhere | bengaliMeaning | `লেগে থাকা; অনুগত থাকা` | `লেগে থাকা; মেনে চলা` | minor | Adhering to a rule means following it, not remaining personally loyal; `অনুগত থাকা` points to loyalty to a person. |

- Notes for later human review:
  - `adjacent`: category `Time & Order` is a poor fit for a spatial word; the
    schema has no dedicated place category.
  - `adroit`: category `Knowledge & Learning` is loose for a skill/tact word.
  - `altercation`: Bengali `বিতর্ক` often means debate or controversy, which is
    quieter than a noisy altercation.
  - `adhere`: synonyms `stick` and `cling` cover only the physical sense.
- Result: one minor correction merged and validated; no major defect found.

## Needs Review Batch 3 — Phase A, offset 50

- Date: 2026-12-01
- Entries reviewed: 25 (`amenable` … `archetype`)
- Corrections: 1
- Phase A hotspot check: no mechanical finding for this batch.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-a-0103 | aplomb | bengaliMeaning | `আত্মবিশ্বাসী শান্তি; ধৈর্যশীল দৃঢ়তা` | `শান্ত আত্মবিশ্বাস; কঠিন পরিস্থিতিতে দৃঢ়তা` | minor | The old first phrase reads as “confident peace”, which is not natural Bengali for poise under pressure. |

- Notes for later human review:
  - `anecdote`: antonyms `data`, `statistic`, `abstraction` are contrasts in
    evidence type, not direct opposites.
  - `antecedent`: synonym `cause` is narrower than “something that comes
    before”.
  - `anomaly`: category `Argument & Logic` is acceptable but broader than the
    scientific examples.
- Result: one minor correction merged and validated; no major defect found.

## Needs Review Batch 4 — Phase A, offset 75

- Date: 2026-12-01
- Entries reviewed: 25 (`ardent` … `abreast`)
- Corrections: 0
- Phase A hotspot check: `abduct` shares its Bengali gloss with `kidnap` and
  `alienate` with `estrange`; both pairs are true synonyms, so no change.

- Notes for later human review:
  - `abet`: synonym `incite` means provoke or stir up, not assist.
  - `abound`: antonym `scarce` is an adjective while the headword is a verb;
    `lack` carries the verb sense.
  - `abrasion`: Bengali `ঘষা লেগে ক্ষয় বা ঘা` is colloquial but understandable.
  - `ardent`: Bengali `অগ্নিময় আবেগপূর্ণ` is literary; acceptable.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 5 — Phase A, offset 100

- Date: 2026-12-01
- Entries reviewed: 25 (`abscess` … `balk`)
- Corrections: 1
- Phase A hotspot check: `appropriate` was flagged only for its regular
  inflection `appropriating` in the example, which rule 6 allows.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-a-0149 | abstinence | bengaliMeaning | `সংযম; বিরতি` | `সংযম; বিরত থাকা` | minor | `বিরতি` means a break or interval, not the practice of abstaining. |

- Notes for later human review:
  - `accomplice`: antonym `victim` is a role contrast, not a true opposite.
  - `abyss`: antonyms `peak` and `summit` are loose for the figurative sense.
  - `abscess`: synonym `infection` is broader; an abscess is one kind of
    infection.
  - `abstention`: Bengali `বিরত থাকা` is a verbal phrase used for a noun;
    acceptable but worth a fluent speaker’s check.
- Result: one minor correction merged and validated; no major defect found.

## Needs Review Batch 6 — Phase A, offset 125

- Date: 2026-12-01
- Entries reviewed: 25 (`banal` … `breach`)
- Corrections: 1
- Phase A hotspot check: `banal`, `belligerent`, `beseech`, `bombastic`,
  `boorish` and `burlesque` share Bengali glosses only with true synonyms.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-b-0008 | bemused | bengaliMeaning | `বিভ্রান্ত; হতবাক` | `বিভ্রান্ত; কিংকর্তব্যবিমূঢ়` | minor | `হতবাক` means stunned or astonished; bemused is a quieter, milder confusion. |

- Notes for later human review:
  - `bane`: category `Conflict & Power` is loose for a cause of ruin.
  - `benefactor`: antonyms `beneficiary` and `recipient` are counterparts,
    not opposites.
  - `boisterous`: synonym `unruly` is slightly more negative than the
    affectionate tone of the entry.
- Result: one minor correction merged and validated; no major defect found.

## Needs Review Batch 7 — Phase A, offset 150

- Date: 2026-12-01
- Entries reviewed: 25 (`brevity` … `belabor`)
- Corrections: 0
- Phase A hotspot check: no mechanical finding for this batch.

- Notes for later human review:
  - `badger`: antonym `leave alone` is a phrase rather than a single word.
  - `bard`: antonyms `prose writer`, `novelist`, `critic` are role contrasts,
    not true opposites.
  - `bathetic`: synonym `sentimental` overlaps only with the anticlimactic
    sense.
  - `banter`: antonyms `seriousness`, `formality`, `silence` are loose.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 8 — Phase A, offset 175

- Date: 2026-12-01
- Entries reviewed: 25 (`bellicose` … `brigand`)
- Corrections: 2

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-b-0074 | braggart | bengaliMeaning | `বড়াইকারী; ডাহুক` | `বড়াইকারী; আত্মপ্রশংসাকারী` | major | `ডাহুক` is a waterbird, not a braggart; the gloss named the wrong thing. |
| w-b-0076 | bravado | bengaliMeaning | `বীরত্বের ভান; সাহসের দেখানো` | `বীরত্বের ভান; সাহস প্রদর্শন` | minor | `সাহসের দেখানো` is ungrammatical; `সাহস প্রদর্শন` expresses the display naturally. |

- Notes for later human review:
  - `blanch`: synonym `start` is unusual and only fits the flinch sense.
  - `boggle`: synonym `flabbergast` is transitive while `boggle` is usually
    intransitive.
  - `brigand`: antonym `lawkeeper` is not a standard word.
  - `bludgeon`: antonym `debate` is a method contrast, not an opposite.
- Result: two corrections merged and validated; no major defect found.

## Needs Review Batch 9 — Phase A, offset 200

- Date: 2026-12-01
- Entries reviewed: 25 (`brisk` … `bacchanal`)
- Corrections: 0
- Phase A hotspot check: no mechanical finding for this batch.

- Notes for later human review:
  - `buffoon`: antonyms `sage`, `statesman`, `intellectual` are role
    contrasts.
  - `burlesque`: antonym `serious treatment` is a phrase, not a single word.
  - `byzantine`: Bengali `ষড়যন্ত্রমূলক` narrows the sense to conspiracy,
    while the English stresses excessive complexity.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 10 — Phase A, offset 225

- Date: 2026-12-01
- Entries reviewed: 25 (`backslide` … `beatitude`)
- Corrections: 3

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-b-0104 | badinage | bengaliMeaning | `রসিকতাপূর্ণ ঠাট্টা-বার্তা` | `রসিকতাপূর্ণ ঠাট্টা-মশকরা` | minor | `ঠাট্টা-বার্তা` is not a natural Bengali compound; `ঠাট্টা-মশকরা` means playful teasing. |
| w-b-0116 | barometer | englishMeaning | `... or a indicator of change.` | `... or an indicator of change.` | minor | Article agreement error. |
| w-b-0125 | bayou | bengaliMeaning | `দক্ষিণ আমেরিকার জলাভূমির ধীর নদী` | `যুক্তরাষ্ট্রের দক্ষিণাঞ্চলের জলাভূমির ধীর নদী` | major | A bayou is in the southern United States, not South America; the Bengali named the wrong continent. |

- Notes for later human review:
  - `bagatelle`: antonym `fortune` is an odd contrast for a trifle.
  - `ballast`: antonym `cargo` is not an opposite.
  - `barbarian`: antonym `native` is not a true opposite.
  - `barter`: synonym `haggle` is negotiation, not direct exchange.
- Result: three corrections merged and validated; no major defect found.

## Needs Review Batch 11 — Phase A, offset 250

- Date: 2026-12-01
- Entries reviewed: 25 (`bedlam` … `carnal`)
- Corrections: 0
- Phase A hotspot check: `chary` and `clandestine` share Bengali glosses only
  with true synonyms (`wary`, `furtive`).

- Notes for later human review:
  - `bicameral`: synonym `legislative` is broader; bicameral is one type of
    legislature.
  - `bigot`: antonyms `tolerant` and `liberal` are adjectives against a noun
    headword.
  - `calamitous`: category `Conflict & Power` is loose.
  - `camaraderie`: Bengali narrows the group to colleagues.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 12 — Phase A, offset 275

- Date: 2026-12-01
- Entries reviewed: 25 (`catholic` … `cherubic`)
- Corrections: 2

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-c-0042 | cessation | bengaliMeaning | `বিরতি; বন্ধ হওয়া` | `বন্ধ হওয়া; সমাপ্তি` | minor | `বিরতি` suggests a temporary pause, but cessation is often permanent. |
| w-c-0058 | chronic | bengaliMeaning | `দীর্ঘস্থায়ী; 만성` | `দীর্ঘস্থায়ী; দীর্ঘমেয়াদি` | major | `만성` is Korean, not Bengali; the second gloss was in the wrong language and script. |

- Notes for later human review:
  - `cessation`: synonym `suspension` is temporary, unlike the usual permanence
    of cessation.
  - `cession`: antonym `annexation` reverses the direction of the transfer.
  - `charisma`: antonym `repellence` is rare.
  - `chasm`: category `Quantity & Degree` is loose.
- Result: two corrections merged and validated; no major defect found.

## Needs Review Batch 13 — Phase A, offset 300

- Date: 2026-12-01
- Entries reviewed: 25 (`chivalrous` … `cataclysm`)
- Corrections: 0
- Phase A hotspot check: no mechanical finding for this batch.

- Notes for later human review:
  - `chivalrous`: antonym `cowardly` is not a direct opposite of courteous
    conduct.
  - `clemency`: synonym `indulgence` is not quite mercy.
  - `classify`: antonyms `confuse` and `mix` are loose.
  - `cataclysm`: category `Conflict & Power` covers only the political sense.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 14 — Phase A, offset 325

- Date: 2026-12-01
- Entries reviewed: 25 (`cautionary` … `connoisseur`)
- Corrections: 1

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-c-0163 | compelling | bengaliMeaning | `অত্যন্ত বিশ্বাসযোগ্য, বাধ্যকারীভাবে আকর্ষণীয়` | `অত্যন্ত বিশ্বাসযোগ্য; মনোযোগ আকর্ষণকারী` | minor | `বাধ্যকারীভাবে আকর্ষণীয়` is an awkward literal compound; the replacement reads naturally. |

- Notes for later human review:
  - `commiserate`: synonym `empathize` is close but broader.
  - `compromise`: antonyms `stalemate` and `deadlock` are outcomes, not
    opposites.
  - `conducive`: category `Change & Movement` is loose for a condition that
    supports an outcome.
  - `consternation`: synonym `bewilderment` underplays the alarm.
- Result: one minor correction merged and validated; no major defect found.

## Needs Review Batch 15 — Phase A, offset 350

- Date: 2026-12-01
- Entries reviewed: 25 (`conscientious` … `correlate`)
- Corrections: 0
- Phase A hotspot check: `concise` shares a synonym set with `succinct`; both
  fit.

- Notes for later human review:
  - `consummate`: antonym `amateur` is a noun against an adjective headword.
  - `corollary`: antonyms `cause` and `origin` are not true opposites.
  - `conundrum`: synonym `dilemma` is narrower, since a conundrum need not
    involve a choice.
  - `consternation`: synonym `bewilderment` stresses confusion more than alarm.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 16 — Phase A, offset 375

- Date: 2026-12-01
- Entries reviewed: 25 (`corroborate` … `crucible`)
- Corrections: 0
- Phase A hotspot check: no mechanical finding for this batch.

- Notes for later human review:
  - `crafty`: synonym `shrewd` is neutral, while crafty implies deception.
  - `cronyism`: synonym `nepotism` is specifically family favouritism.
  - `criterion`: synonym `test` is broader.
  - `cringe`: antonyms are empty, which is appropriate.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 17 — Phase A, offset 400

- Date: 2026-12-01
- Entries reviewed: 25 (`culprit` … `candelabra`)
- Corrections: 0
- Phase A hotspot check: `betoken` and `brigand` were flagged for short
  explanations (95 and 91 characters); both still teach the sense, so no
  padding was added.

- Notes for later human review:
  - `culprit`: antonym `innocent` is an adjective against a noun headword.
  - `curmudgeon`: synonym `misanthrope` is stronger and broader.
  - `cursory`: synonym `brief` is neutral; cursory is critical.
  - `curt`: antonym `verbose` is not the opposite of rude brevity.
  - `cairn`: category `Society & Politics` is a poor fit for a stone marker.
  - `calamari`: synonym `octopus` is a different animal.
  - `candelabra`: synonym `chandelier` is a different fixture.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 18 — Phase A, offset 425

- Date: 2026-12-01
- Entries reviewed: 25 (`canine` … `census`)
- Corrections: 1
- Phase A hotspot check: no mechanical finding for this batch.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-c-0294 | caviar | detailedExplanation | `served as a expensive delicacy` | `served as an expensive delicacy` | minor | Article agreement error. |

- Notes for later human review:
  - `canine`: synonym `dental` is a related adjective, not a synonym;
    antonym `feline` is a counterpart.
  - `canister`: second Bengali gloss `ক্যানিস্টার` is a transliteration rather
    than a meaning.
  - `cantata`: synonyms `oratorio` (a longer form) and `chorale` (a hymn tune)
    are not true synonyms.
  - `canter`: synonyms `gallop` and `trot` are different gaits.
  - `capillary`: synonyms `arteriole` and `venule` are different vessel types.
  - `carrion`: synonyms `carcass`, `decay`, `rot` are related but not
    interchangeable.
  - `catacomb`: category `Society & Politics` is loose for a burial site.
  - `cavity`: antonym `solid` is an adjective against a noun headword.
  - `celibate`: synonym `unmarried` is not implied by celibacy.
- Result: one minor correction merged and validated; no major defect found.

## Needs Review Batch 19 — Phase A, offset 450

- Date: 2026-12-01
- Entries reviewed: 25 (`centaur` … `deadpan`)
- Corrections: 0
- Phase A hotspot check: no mechanical finding for this batch.

- Notes for later human review:
  - `centaur`: synonyms `mythical creature`, `half-horse`, `beast` are
    descriptive phrases, not synonyms.
  - `chaff`: synonym `bran` is a different milling product.
  - `cicada`: synonyms `cricket` and `locust` are different insects.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 20 — Phase A, offset 475

- Date: 2026-12-01
- Entries reviewed: 25 (`dearth` … `demise`)
- Corrections: 0
- Phase A hotspot check: no mechanical finding for this batch.

- Notes for later human review:
  - `deign`: antonyms `refuse`, `disdain`, `scorn` are loose; deign means to
    condescend to act.
  - `deluge`: Bengali `ভিড় বা বর্ষণ` uses `ভিড়` (crowd) for the quantity
    sense, which a flood or rush image would express better.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 21 — Phase A, offset 500

- Date: 2026-12-01
- Entries reviewed: 25 (`demur` … `demeanor`)
- Corrections: 0
- Phase A hotspot check: no mechanical finding for this batch.

- Notes for later human review:
  - `debonair`: Bengali `রসিক` (witty) only loosely fits charm and style.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 22 — Phase A, offset 525

- Date: 2026-12-01
- Entries reviewed: 25 (`demented` … `deviate`)
- Corrections: 0
- Phase A hotspot check: no mechanical finding for this batch.

- Notes for later human review:
  - `depredation`: usually plural in use, as the explanation notes.
  - `derelict`: the noun sense for a destitute person is flagged as harsh in
    the entry itself; no change.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 23 — Phase A, offset 550

- Date: 2026-12-01
- Entries reviewed: 25 (`devious` … `damask`)
- Corrections: 2

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-d-0093 | didactic | detailedExplanation | `It can also neutral describe educational method.` | `It can also neutrally describe educational method.` | minor | Adverb form error. |
| w-d-0109 | damask | bengaliMeaning | `নকশাদার মখমল বা সিল্কের কাপড়` | `নকশাদার বোনা কাপড় (সিল্ক বা লিনেন)` | moderate | `মখমল` is velvet; damask is a reversible woven fabric, not velvet. |

- Notes for later human review:
  - `damask`: synonym `brocade` is a different patterned fabric.
  - `dachshund`: synonyms `hound` and `terrier` are different breed groups.
- Result: two corrections merged and validated; no major defect found.

## Needs Review Batch 24 — Phase A, offset 575

- Date: 2026-12-01
- Entries reviewed: 25 (`dandelion` … `ecstasy`)
- Corrections: 1

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-d-0125 | decibel | example | `The concert reached over a hundred decibel at the front row.` | `The concert reached over a hundred decibels in the front row.` | minor | Plural noun and preposition errors. |
| w-d-0125 | decibel | sentenceExplanation | `The concert was extremely loud at the front row.` | `The concert was extremely loud in the front row.` | minor | Preposition error. |

- Notes for later human review:
  - `decapitate`: the example applies the verb to a statue, illustrating the
    figurative sense the entry explains; acceptable.
- Result: one correction (two fields) merged and validated; no major defect
  found.

## Needs Review Batch 25 — Phase A, offset 600

- Date: 2026-12-01
- Entries reviewed: 25 (`edify` … `embolden`)
- Corrections: 0
- Phase A hotspot check: `effectual` shares a Bengali gloss only with its true
  synonym `efficacious`.

- Notes for later human review:
  - `elegy`: antonym `ode of joy` is a phrase, not a single word.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 26 — Phase A, offset 625

- Date: 2026-12-01
- Entries reviewed: 25 (`embrace` … `elocution`)
- Corrections: 0
- Phase A hotspot check: no mechanical finding for this batch.

- Notes for later human review:
  - `effeminate`: the entry already flags the term as dated and insulting; no
    change.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 27 — Phase A, offset 650

- Date: 2026-12-01
- Entries reviewed: 25 (`embark` … `equivocal`)
- Corrections: 0
- Phase A hotspot check: `ephemeral` shares a Bengali gloss only with its true
  synonym `fleeting`.

- Notes for later human review:
  - `epitome`: Bengali `সারাংশ` (summary) is loose for the "perfect example"
    sense; the first gloss is accurate.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 28 — Phase A, offset 675

- Date: 2026-12-01
- Entries reviewed: 25 (`equivocate` … `exasperate`)
- Corrections: 0
- Phase A hotspot check: no mechanical finding for this batch.

- Notes for later human review:
  - `exacting`: antonym `easygoing` is looser than `lenient`; both are
    acceptable.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 29 — Phase A, offset 700

- Date: 2026-12-01
- Entries reviewed: 25 (`excavate` … `fallacious`)
- Corrections: 1
- Phase A hotspot check: the `example-missing-headword` flags on `dally`,
  `decry`, `defame`, `defile`, `degrade`, `desecrate`, `embezzle` and `embody`
  are regular inflections allowed by `CONTENT_GUIDE.md` rule 6; false positives.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-e-0121 | exhaustive | bengaliMeaning | `সবদিক ব্যাপক` | `সর্বাঙ্গীণ; সম্পূর্ণ` | minor | The old compound is awkward; the replacement is the natural Bengali for "comprehensive". |

- Notes for later human review:
  - `exchequer`: category `Economy & Work` fits the treasury sense.
  - `excerpt`: antonym `whole` is a noun against a noun, acceptable.
- Result: one minor correction merged and validated; no major defect found.

## Needs Review Batch 30 — Phase A, offset 725

- Date: 2026-12-01
- Entries reviewed: 25 (`fallible` … `fissure`)
- Corrections: 1
- Phase A hotspot check: `fawn` was flagged by the article check; the remaining
  flags in this batch were short-example style notes only.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-f-0012 | fawn | detailedExplanation | `To fawn is to behave like a eager subordinate, ...` | `To fawn is to behave like an eager subordinate, ...` | minor | Article agreement: `eager` begins with a vowel sound. |

- Notes for later human review:
  - `fiasco` shares its English definition with `debacle`; the two are true
    synonyms and the wording fits both.
- Result: one grammar correction merged and validated.

## Needs Review Batch 31 — Phase A, offset 750

- Date: 2026-12-01
- Entries reviewed: 25 (`flag` … `fictitious`)
- Corrections: 1
- Phase A hotspot check: the Bengali animal gloss on `ferret` was checked
  against dictionary sources and found to name the wrong animal family.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-f-0049 | ferret | bengaliMeaning | `খুঁজে বের করা; নেউলজাতীয় প্রাণী` | `খুঁজে বের করা; ফেরেট (বেজিজাতীয় ছোট মাংসাশী প্রাণী)` | moderate | `নেউলজাতীয়` means mongoose-like; a ferret is a mustelid (weasel family), not a mongoose. |

- Notes for later human review:
  - `fictitious` has a short example (six words) but it is grammatical and
    illustrates the sense.
- Result: one factual correction merged and validated.

## Needs Review Batch 32 — Phase A, offset 775

- Date: 2026-12-01
- Entries reviewed: 25 (`filibuster` … `formidable`)
- Corrections: 0
- Phase A hotspot check: no shared-definition or synonym/antonym conflict in
  this batch; short-example flags are style notes only.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 33 — Phase A, offset 800

- Date: 2026-12-01
- Entries reviewed: 25 (`fortitude` … `fallacy`)
- Corrections: 0
- Phase A hotspot check: `fable` and `parable` share a Bengali gloss but are
  true near-synonyms; no copied definition found.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 34 — Phase A, offset 825

- Date: 2026-12-01
- Entries reviewed: 25 (`famine` … `generic`)
- Corrections: 0
- Phase A hotspot check: no structural finding in this batch.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 35 — Phase A, offset 850

- Date: 2026-12-01
- Entries reviewed: 25 (`genesis` … `gumption`)
- Corrections: 1
- Phase A hotspot check: `glib` carried a Bengali first gloss meaning
  shy/withdrawn, which contradicts the taught sense.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-g-0020 | glib | bengaliMeaning | `মুখচোরা; সহজে কিন্তু ভাসাভাসা কথা বলা` | `চটপটে কিন্তু ভাসাভাসা কথা বলা; আন্তরিকতাহীন` | major | `মুখচোরা` means shy or withdrawn, the opposite of glib; the replacement gives the fluent-but-shallow sense. |

- Notes for later human review:
  - `gargantuan`/`mammoth` and `garrulous`/`loquacious` share Bengali glosses
    as true synonyms.
- Result: one meaning correction merged and validated.

## Needs Review Batch 36 — Phase A, offset 875

- Date: 2026-12-01
- Entries reviewed: 25 (`gustatory` … `glimmer`)
- Corrections: 0
- Phase A hotspot check: `gainsay` and `gentrify` were flagged for inflected
  examples; both are regular inflections allowed by `CONTENT_GUIDE.md` rule 6.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 37 — Phase A, offset 900

- Date: 2026-12-01
- Entries reviewed: 25 (`gloat` … `gourmet`)
- Corrections: 0
- Phase A hotspot check: `gratify` uses the regular past participle
  `gratified`; a false positive.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 38 — Phase A, offset 925

- Date: 2026-12-01
- Entries reviewed: 25 (`grandeur` … `gazette`)
- Corrections: 0
- Phase A hotspot check: `glamorize` uses the regular `-ing` form;
  `gigantic`/`titanic` share a Bengali gloss as true synonyms.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 39 — Phase A, offset 950

- Date: 2026-12-01
- Entries reviewed: 25 (`generosity` … `harrowing`)
- Corrections: 0
- Phase A hotspot check: no structural finding in this batch.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 40 — Phase A, offset 975

- Date: 2026-12-01
- Entries reviewed: 25 (`haughty` … `hybrid`)
- Corrections: 0
- Phase A hotspot check: no structural finding in this batch.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 41 — Phase A, offset 1000

- Date: 2026-12-01
- Entries reviewed: 25 (`hyperbole` … `heedless`)
- Corrections: 0
- Phase A hotspot check: `harry` uses the regular past form `harried`; a false
  positive.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 42 — Phase A, offset 1025

- Date: 2026-12-01
- Entries reviewed: 25 (`heft` … `hospitable`)
- Corrections: 0
- Phase A hotspot check: the article regex flagged `gestalt` (`a unified`) and
  `immaculate` (`an almost`); both are correct because of the initial sounds.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 43 — Phase A, offset 1050

- Date: 2026-12-01
- Entries reviewed: 25 (`hostility` … `harmony`)
- Corrections: 0
- Phase A hotspot check: `hurdle`/`obstacle` share a Bengali gloss as true
  synonyms; no defect.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 44 — Phase A, offset 1075

- Date: 2026-12-01
- Entries reviewed: 25 (`harsh` … `immolate`)
- Corrections: 0
- Phase A hotspot check: `idiosyncrasy` uses the regular plural
  `idiosyncrasies`; `immoral`/`unethical` and `immortal`/`undying` share
  Bengali glosses as true synonyms.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 45 — Phase A, offset 1100

- Date: 2026-12-01
- Entries reviewed: 25 (`immune` … `impudent`)
- Corrections: 1
- Phase A hotspot check: `impetuous` carried a second Bengali gloss meaning
  arrogant/insolent, which is not part of the taught sense.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-i-0029 | impetuous | bengaliMeaning | `আবেগবশে দ্রুত সিদ্ধান্তগ্রহণকারী; উদ্ধত` | `আবেগবশে দ্রুত সিদ্ধান্তগ্রহণকারী; হঠকারী` | moderate | `উদ্ধত` means arrogant or insolent; `হঠকারী` is the standard Bengali gloss for acting rashly without thought. |

- Notes for later human review:
  - `impervious` lists `immune` as a synonym; acceptable for the figurative
    "unaffected" sense.
- Result: one meaning correction merged and validated.

## Needs Review Batch 46 — Phase A, offset 1125

- Date: 2026-12-01
- Entries reviewed: 25 (`impulse` … `imperil`)
- Corrections: 0
- Phase A hotspot check: `immutable`/`unalterable` and
  `imperil`/`jeopardize` share Bengali glosses as true synonyms.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 47 — Phase A, offset 1150

- Date: 2026-12-01
- Entries reviewed: 25 (`impersonate` … `incandescent`)
- Corrections: 0
- Phase A hotspot check: `impersonate` and `imply` use regular inflected forms;
  both are false positives.

- Notes for later human review:
  - `importune`: the example says "Beginners importuned the manager", while the
    sentence explanation says "unsuccessful applicants ... supervisor". The
    example still illustrates the sense, but the two should be aligned if the
    entry is edited later.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 48 — Phase A, offset 1175

- Date: 2026-12-01
- Entries reviewed: 25 (`incantation` … `jurisdiction`)
- Corrections: 0
- Phase A hotspot check: `incessant`/`unceasing` share a Bengali gloss as true
  synonyms.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 49 — Phase A, offset 1200

- Date: 2026-12-01
- Entries reviewed: 25 (`juxtapose` … `jovial`)
- Corrections: 1
- Phase A hotspot check: `jejune` repeated the same Bengali adjective in two
  spellings; `jabber`/`gabble` share a gloss as true synonyms.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-j-0024 | jejune | bengaliMeaning | `শিশুসুলভ; নিরস ও নীরস` | `শিশুসুলভ; নীরস ও একঘেয়ে` | minor | `নিরস` and `নীরস` are variant spellings of the same word; the duplicate was replaced with `একঘেয়ে` (dull, boring). |

- Result: one language correction merged and validated.

## Needs Review Batch 50 — Phase A, offset 1225

- Date: 2026-12-01
- Entries reviewed: 25 (`jubilation` … `jade`)
- Corrections: 0
- Phase A hotspot check: the mechanical pass raised only example-length style
  notes in this batch; no shared-definition or inflection defect.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 51 — Phase A, offset 1250

- Date: 2026-12-01
- Entries reviewed: 25 (`jag` … `jiffy`)
- Corrections: 0
- Phase A hotspot check: `jail` and `jam` are ordinary beginner words with
  short but grammatical examples.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 52 — Phase A, offset 1275

- Date: 2026-12-01
- Entries reviewed: 25 (`jig` … `kaleidoscopic`)
- Corrections: 0
- Phase A hotspot check: `joint`, `keen`, and `kindle` carry two senses each;
  both senses are explained and illustrated coherently.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 53 — Phase A, offset 1300

- Date: 2026-12-01
- Entries reviewed: 25 (`killjoy` … `kinship`)
- Corrections: 0
- Phase A hotspot check: `kidnap` shares its Bengali gloss with `abduct`; the
  two are close synonyms and the shared gloss is accurate.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 54 — Phase A, offset 1325

- Date: 2026-12-01
- Entries reviewed: 25 (`kitsch` … `karma`)
- Corrections: 1
- Phase A hotspot check: the synonym list on `kangaroo` contained `joey`, which
  names a baby kangaroo rather than a synonym for the animal.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-k-0059 | kangaroo | synonyms | `marsupial, wallaby, joey` | `marsupial, wallaby, macropod` | minor | `joey` is the young of a kangaroo, not another word for the animal; replaced with the family term `macropod`. |

- Result: one synonym correction merged and validated.

## Needs Review Batch 55 — Phase A, offset 1350

- Date: 2026-12-01
- Entries reviewed: 25 (`karst` … `kindergarten`)
- Corrections: 0
- Phase A hotspot check: `keel` lists `spine` and `backbone` as figurative
  synonyms; both are standard for the ship sense.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 56 — Phase A, offset 1375

- Date: 2026-12-01
- Entries reviewed: 25 (`kinfolk` … `lavish`)
- Corrections: 0
- Phase A hotspot check: `kite` and `kiwi` each explain two unrelated senses
  clearly, so the shared Bengali strings are not defects.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 57 — Phase A, offset 1400

- Date: 2026-12-01
- Entries reviewed: 25 (`lax` … `lurid`)
- Corrections: 0
- Phase A hotspot check: `loath`/`loathe` are correctly distinguished as
  adjective and verb.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 58 — Phase A, offset 1425

- Date: 2026-12-01
- Entries reviewed: 25 (`lyric` … `libertine`)
- Corrections: 0
- Phase A hotspot check: `lambast`, `lampoon`, and `languorous` were checked for
  Bengali sense accuracy; all match their English definitions.

- Notes for later human review:
  - `latitude` defines only the figurative sense (freedom to act) and omits the
    geographic sense, which is the word's primary everyday meaning. Adding a
    second sense would be a content expansion rather than a correction, so it is
    left for an editorial decision.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 59 — Phase A, offset 1450

- Date: 2026-12-01
- Entries reviewed: 25 (`libidinous` … `lustrous`)
- Corrections: 1
- Phase A hotspot check: the Bengali gloss on `lout` carried a trailing word
  meaning "powder", which does not describe a person.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-l-0082 | lout | bengaliMeaning | `রুক্ষ ও অভদ্র ব্যক্তি; গুঁড়ো` | `রুক্ষ ও অভদ্র ব্যক্তি; অশিষ্ট ব্যক্তি` | moderate | `গুঁড়ো` means "powder" and is not a sense of `lout`; replaced with `অশিষ্ট ব্যক্তি` (ill-mannered person), matching the English definition. |

- Result: one meaning correction merged and validated.

## Needs Review Batch 60 — Phase A, offset 1475

- Date: 2026-12-01
- Entries reviewed: 25 (`luxuriant` … `manifold`)
- Corrections: 1
- Phase A hotspot check: the Bengali gloss on `malevolent` began with
  `পরশ্রীকাতর` (envious), which is a different emotion from wishing harm.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-m-0008 | malevolent | bengaliMeaning | `পরশ্রীকাতর; অন্যের ক্ষতি কামনা করে এমন` | `অন্যের ক্ষতি কামনা করে এমন; দুষ্টবুদ্ধিসম্পন্ন` | moderate | Envy is not malevolence; the replacement keeps the accurate clause and adds `দুষ্টবুদ্ধিসম্পন্ন` (evil-minded). |

- Result: one meaning correction merged and validated.

## Needs Review Batch 61 — Phase A, offset 1500

- Date: 2026-12-01
- Entries reviewed: 25 (`manipulate` … `myopic`)
- Corrections: 1
- Phase A hotspot check: the synonym list on `myopic` ended with
  `unfarsighted`, which is not an established English word.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-m-0039 | myopic | synonyms | `short-sighted, narrow-minded, imprudent, unfarsighted` | `short-sighted, narrow-minded, imprudent, improvident` | minor | `unfarsighted` is not standard English; `improvident` (lacking foresight about the future) fits the sense without duplicating `short-sighted`. |

- Result: one synonym correction merged and validated.

## Needs Review Batch 62 — Phase A, offset 1525

- Date: 2026-12-01
- Entries reviewed: 25 (`myriad` … `manacle`)
- Corrections: 1
- Phase A hotspot check: `malevolence` repeated the same envious gloss found on
  `malevolent`, which misstates the noun's meaning.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-m-0056 | malevolence | bengaliMeaning | `অন্যের ক্ষতি করার ইচ্ছা; পরশ্রীকাতরতা` | `অন্যের ক্ষতি করার ইচ্ছা; দ্বেষ` | moderate | `পরশ্রীকাতরতা` means envy; `দ্বেষ` (spite, ill will) matches the English definition and the settled-hatred sense. |

- Result: one meaning correction merged and validated.

## Needs Review Batch 63 — Phase A, offset 1550

- Date: 2026-12-01
- Entries reviewed: 25 (`mandarin` … `maximize`)
- Corrections: 0
- Phase A hotspot check: `marshal`/`martial` and `masterful`/`masterly` are
  explicitly contrasted in their explanations, with no confusion in the entries.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 64 — Phase A, offset 1575

- Date: 2026-12-01
- Entries reviewed: 25 (`mayhem` … `nihilism`)
- Corrections: 0
- Phase A hotspot check: `naive` and `nascent` were checked for Bengali sense
  accuracy; both glosses are correct.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 65 — Phase A, offset 1600

- Date: 2026-12-01
- Entries reviewed: 25 (`nocturnal` … `nonplus`)
- Corrections: 0
- Phase A hotspot check: `nervy` correctly records its two opposite
  English-variety senses and does not present one as the only meaning.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 66 — Phase A, offset 1625

- Date: 2026-12-01
- Entries reviewed: 25 (`notorious` … `nevertheless`)
- Corrections: 0
- Phase A hotspot check: `natal`/`native` are explicitly distinguished, and the
  `naught`/`nought` spelling note is accurate.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 67 — Phase A, offset 1650

- Date: 2026-12-01
- Entries reviewed: 25 (`newfangled` … `nub`)
- Corrections: 0
- Phase A hotspot check: `niggardly` carries the needed usage warning about its
  similarity to a racial slur, and the definition itself is correct.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 68 — Phase A, offset 1675

- Date: 2026-12-01
- Entries reviewed: 25 (`nubile` … `obstreperous`)
- Corrections: 0
- Phase A hotspot check: `nubile` correctly marks the word as dated and
  objectifying; `obdurate`/`obstinate` are differentiated in their notes.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 69 — Phase A, offset 1700

- Date: 2026-12-01
- Entries reviewed: 25 (`obtrusive` … `obliging`)
- Corrections: 1
- Phase A hotspot check: the synonym list on `obituary` included `eulogy`,
  which is a funeral speech of praise, not a published death notice.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-o-0037 | obituary | synonyms | `death notice, eulogy, memorial, life notice` | `death notice, obit, memorial, life notice` | minor | A eulogy is spoken praise at a funeral; `obit` is the standard short form of obituary and matches the published-notice sense. |

- Notes for later human review:
  - `onerous` glosses the word as `ভারসাধ্য; কষ্টকর`. `কষ্টকর` is correct, but
    `ভারসাধ্য` is not a standard Bengali formation (the usual options are
    `দুর্বহ` or `কষ্টসাধ্য`). It is understandable and was left unchanged pending
    a fluent speaker's preference.
- Result: one synonym correction merged and validated.

## Needs Review Batches 70–99 — cross-batch hotspot review

- Date: 2026-12-01
- Scope: offsets 1,725–2,474 (Batches 70–99), **750 entries**.
- The mechanical duplicate-definition pass found shared English meanings in
  `baffle`/`perplex`, `concise`/`succinct`, `despot`/`tyrant`,
  `encomium`/`panegyric`, `obsequious`/`servile`, and `teeter`/`totter`. Each
  pair was read in context: the overlap reflects genuine near-synonymy and the
  definitions remain distinguishable, so no edit was made.
- Shared Bengali glosses (`burlesque`/`parody`, `exceed`/`transcend`,
  `fable`/`parable`, `futile`/`unavailing`, `hurdle`/`obstacle`,
  `immoral`/`unethical`, `immortal`/`undying`, `immutable`/`unalterable`,
  `incessant`/`unceasing`, `odd`/`peculiar`, `query`/`question`,
  `stifle`/`suppress`, `tedious`/`wearisome`, `unadorned`/`unembellished`,
  `vengeful`/`vindictive`) were checked against the English definitions. All are
  true-synonym pairs, so the shared glosses were left unchanged.
- Shared synonym sets on `dally`/`tarry` and `gall`/`temerity` were accepted as
  legitimate overlaps.
- No doubled words, double spaces, or duplicate examples were found in the
  range. The `a-vowel` lint hits (`a European`, `a unit`, `a solo`, `a utopian`,
  etc.) are false positives caused by the article rule looking only at the first
  letter.
- A targeted structural pass over all 750 ids found no duplicate synonym,
  synonym/antonym overlap, self-reference, Latin text in a Bengali field, empty
  required field, or sentence explanation copied from its example.

## Needs Review Batch 70 — Phase A, offset 1725

- Date: 2026-12-01
- Entries reviewed: 25 (`obverse` … `ocean`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 71 — Phase A, offset 1750

- Date: 2026-12-01
- Entries reviewed: 25 (`odd` … `orator`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 72 — Phase A, offset 1775

- Date: 2026-12-01
- Entries reviewed: 25 (`ordeal` … `parry`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 73 — Phase A, offset 1800

- Date: 2026-12-01
- Entries reviewed: 25 (`partial` … `perceptive`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 74 — Phase A, offset 1825

- Date: 2026-12-01
- Entries reviewed: 25 (`peremptory` … `pecuniary`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 75 — Phase A, offset 1850

- Date: 2026-12-01
- Entries reviewed: 25 (`phenomenon` … `poignant`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 76 — Phase A, offset 1875

- Date: 2026-12-01
- Entries reviewed: 25 (`polemic` … `presumptuous`)
- Corrections: 1
- Phase A hotspot check: `precocious` and `predicament` were read together
  because both begin with the same cluster; the sentence explanation for
  `predicament` contained a double adjective.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-p-0129 | predicament | sentenceExplanation | `The lost hikers were in a serious difficult situation.` | `The lost hikers were in a very difficult situation.` | minor | `serious difficult` is ungrammatical; `very difficult` keeps the emphasis and matches `serious predicament` in the example. |

- Notes for later human review:
  - `precocious` lists `retarded` as an antonym. That use is dated and is widely
    considered offensive in modern English; a human editor should choose a
    neutral replacement such as `slow` rather than have the audit make a
    sensitivity decision unilaterally.
- Result: one sentence-explanation correction merged and validated.

## Needs Review Batch 77 — Phase A, offset 1900

- Date: 2026-12-01
- Entries reviewed: 25 (`pretentious` … `query`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 78 — Phase A, offset 1925

- Date: 2026-12-01
- Entries reviewed: 25 (`quest` … `queenly`)
- Corrections: 0
- Phase A hotspot check: `query`/`question` and `quest`/`query` were checked for
  sense overlap; the entries keep the “ask” and “search” senses distinct.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 79 — Phase A, offset 1950

- Date: 2026-12-01
- Entries reviewed: 25 (`quinine` … `quarter`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 80 — Phase A, offset 1975

- Date: 2026-12-01
- Entries reviewed: 25 (`quartet` … `reconcile`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 81 — Phase A, offset 2000

- Date: 2026-12-01
- Entries reviewed: 25 (`rectitude` … `respite`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 82 — Phase A, offset 2025

- Date: 2026-12-01
- Entries reviewed: 25 (`rancid` … `rebate`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 83 — Phase A, offset 2050

- Date: 2026-12-01
- Entries reviewed: 25 (`rebel` … `redeem`)
- Corrections: 1
- Phase A hotspot check: `reckon` was checked against its example; the sentence
  explanation had changed “take six months” into “last six months”.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-r-0075 | reckon | sentenceExplanation | `Experts estimate that the repairs will last six months.` | `Experts estimate that the repairs will take six months.` | major | The example says the repairs will *take* six months (duration of the work). “Last six months” describes how long the finished result endures, which is a different claim. |

- Result: one sentence-explanation correction merged and validated.

## Needs Review Batch 84 — Phase A, offset 2075

- Date: 2026-12-01
- Entries reviewed: 25 (`redemption` … `spectral`)
- Corrections: 0
- Phase A hotspot check: `regime`/`regimen` are explicitly distinguished
  (government system vs health routine), and the r→s transition in id order
  (`regimen` → `w-s-0152 soporific`) was confirmed to be expected, not a gap in
  the export.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 85 — Phase A, offset 2100

- Date: 2026-12-01
- Entries reviewed: 25 (`spirited` … `strife`)
- Corrections: 0
- Phase A hotspot check: `stifle`/`suppress` share a Bengali gloss but are kept
  apart by their definitions and explanations (expression blocked vs force used).

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 86 — Phase A, offset 2125

- Date: 2026-12-01
- Entries reviewed: 25 (`striking` … `syndrome`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 87 — Phase A, offset 2150

- Date: 2026-12-01
- Entries reviewed: 25 (`systematic` … `sedulous`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 88 — Phase A, offset 2175

- Date: 2026-12-01
- Entries reviewed: 25 (`seethe` … `tepid`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 89 — Phase A, offset 2200

- Date: 2026-12-01
- Entries reviewed: 25 (`terminate` … `taint`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 90 — Phase A, offset 2225

- Date: 2026-12-01
- Entries reviewed: 25 (`talent` … `teem`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 91 — Phase A, offset 2250

- Date: 2026-12-01
- Entries reviewed: 25 (`teeter` … `thesis`)
- Corrections: 1
- Phase A hotspot check: `teeter`/`totter` share a definition but were accepted
  as a true near-synonym pair; `tendency` had an adjective in its antonym list.

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-t-0083 | tendency | antonyms | `aversion, unlikely` | `aversion, disinclination` | minor | `unlikely` is an adjective and cannot stand as a noun antonym of `tendency`; `disinclination` is the matching noun. |

- Result: one antonym correction merged and validated.

## Needs Review Batch 92 — Phase A, offset 2275

- Date: 2026-12-01
- Entries reviewed: 25 (`thicket` … `trite`)
- Corrections: 0
- Phase A hotspot check: `despot`/`tyrant` share a definition but the entries
  differentiate the general ruler sense from the cruel-abuse sense.

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 93 — Phase A, offset 2300

- Date: 2026-12-01
- Entries reviewed: 25 (`triumph` … `unmitigated`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 94 — Phase A, offset 2325

- Date: 2026-12-01
- Entries reviewed: 25 (`unprepossessing` … `unbiased`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 95 — Phase A, offset 2350

- Date: 2026-12-01
- Entries reviewed: 25 (`unblemished` … `undivided`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 96 — Phase A, offset 2375

- Date: 2026-12-01
- Entries reviewed: 25 (`undoubted` … `valiant`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 97 — Phase A, offset 2400

- Date: 2026-12-01
- Entries reviewed: 25 (`validate` … `vaccination`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 98 — Phase A, offset 2425

- Date: 2026-12-01
- Entries reviewed: 25 (`vacuity` … `vascular`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 99 — Phase A, offset 2450

- Date: 2026-12-01
- Entries reviewed: 25 (`vase` … `verbalize`)
- Corrections: 0

- Result: no factual, structural, or clear language defect found in this pass.

## Recovery note — interrupted session (2026-12-02)

The previous session exported the final 12 batches (offsets 2,475–2,763) at
18:10–18:12 and applied four corrections to part files at 18:18, then re-merged
the database, but stopped before writing batch logs or the checkpoint. The four
corrections were recovered by comparing the pre-edit export with the current
data: `wasteland` (Bengali), `wean`, `xylophagous` and `yeasayer` (synonyms).
This session re-read all 289 remaining entries, confirmed those four edits,
applied nine further corrections, and logged batches 100–111 below. No entry
was promoted and no word was added.

## Needs Review Batch 100 — Phase A, offset 2475

- Date: 2026-12-02
- Entries reviewed: 25 (`verbatim` … `worldly`)
- Corrections: 3

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-v-0095 | verdure | antonyms | `barrenness, winter` | `barrenness` | minor | `winter` is a season, not a genuine opposite of green vegetation; `barrenness` carries the contrast. |
| w-w-0004 | warrant | antonyms | `forbid, prohibit, disqualify` | `forbid, prohibit` | minor | `disqualify` means make ineligible, not the opposite of justify or authorise. |
| w-w-0029 | wont | antonyms | `unaccustomed, unused, unlikely` | `unaccustomed, unused` | minor | `unlikely` is not an opposite of accustomed or habitual; it was the same adjective/noun mismatch corrected for `tendency` in Batch 91. |

- Phase A hotspot check: `chary`/`wary` share a Bengali gloss as true synonyms.
  The only mechanical finding in this batch was `withdraw`, whose example uses
  the regular inflection `withdrew`; `CONTENT_GUIDE.md` rule 6 allows it.
- Notes for later human review:
  - `vermin`: synonym `scum` is harsh but fits the figurative “despised people”
    sense.
  - `verge` and `welter`: category `Time & Order` is a poor fit for an edge and
    for a confused mass respectively; the schema has no closer enum.
  - `warrant`: the synonym list mixes the verb sense (`justify`, `merit`,
    `authorise`, `permit`) and the noun sense.
  - `wont`: `unaccustomed` and `unused` are the clean adjectival opposites.
- Result: three minor corrections merged and validated; no major defect found.

## Needs Review Batch 101 — Phase A, offset 2500

- Date: 2026-12-02
- Entries reviewed: 25 (`wrangle` … `wander`)
- Corrections: 0

- Phase A hotspot check: no shared definition, example or explanation touches
  this batch. `walk` is the only short-explanation finding in the remaining 289
  (98 characters); the two sentences are clear and sufficient for a beginner
  word, so it was not padded.
- Notes for later human review:
  - `wager`: synonym `pledge` is a near-match, not a bet in every context.
  - `writhe`: antonym `still` is an adjective while the headword is a verb.
  - `wake` and `waken` are separate headwords, not inflected forms; the overlap
    is acceptable under the guide.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 102 — Phase A, offset 2525

- Date: 2026-12-02
- Entries reviewed: 25 (`wangle` … `waver`)
- Corrections: 2

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-w-0076 | wasteland | bengaliMeaning | `উদ্বাস্তু ভূমি; অনুর্বর এলাকা` | `পরিত্যক্ত ভূমি; অনুর্বর এলাকা` | minor | `উদ্বাস্তু` means a displaced person or refugee; the land is abandoned, not refugee. Recovered from the interrupted session. |
| w-w-0062 | warden | antonyms | `prisoner, inmate` | `[]` | minor | A warden supervises prisoners; the roles are relational, not opposites, so the entry should have no antonym. |

- Phase A hotspot check: `vigilant`/`watchful` share a Bengali gloss as true
  synonyms; no shared example or explanation.
- Notes for later human review:
  - `water`: synonym `rain` is a form of water rather than a synonym of the
    substance; `liquid` is broader still.
  - `waver`: antonym `decide` is a verb of action, not a clean opposite of
    hesitating.
  - `watch`: category `Time & Order` is a loose fit for observation.
- Result: two minor corrections merged and validated; no major defect found.

## Needs Review Batch 103 — Phase A, offset 2550

- Date: 2026-12-02
- Entries reviewed: 25 (`wax` … `xenon`)
- Corrections: 2

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-w-0087 | wean | synonyms | `detach, disengage, withdraw, reconcile` | `detach, disengage, withdraw, separate` | minor | `reconcile` means restore harmony, the opposite of gradually separating someone from a habit. Recovered from the interrupted session. |
| w-w-0072 | warrior | synonyms | `fighter, soldier, combatant, savage` | `fighter, soldier, combatant, serviceman` | major | `savage` is a derogatory label for a fierce or “uncivilised” person, not a same-sense synonym of warrior. |

- Phase A hotspot check: `belligerent`/`warlike` and `tedious`/`wearisome` share
  Bengali glosses as true synonyms; `xenon`/`krypton` share a synonym set because
  both are noble gases.
- Notes for later human review:
  - `wean`: antonym `accustom` overlaps with the “accustom to solid food” sense,
    so it is not a clean opposite in every use.
  - `weapon`: synonym list contains both `arm` and `arms`.
- Result: two corrections merged and validated; no major defect found.

## Needs Review Batch 104 — Phase A, offset 2575

- Date: 2026-12-02
- Entries reviewed: 25 (`xylem` … `yesteryear`)
- Corrections: 2

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-x-0023 | xylophagous | synonyms | `wood-eating, borings, termite-like` | `wood-eating, wood-boring, termite-like` | minor | `borings` are the holes or shavings left by insects, not an adjective describing a wood-eating organism. Recovered from the interrupted session. |
| w-x-0007 | xylem | antonyms | `phloem` | `[]` | minor | Xylem and phloem are complementary transport tissues, not opposites; the guide asks for genuine opposites or an empty list. |

- Phase A hotspot check: no shared definition, example or explanation touches
  this batch; `yard` and `yeld` produced only false-positive “a + vowel”
  warnings.
- Notes for later human review:
  - `xylophone`: `marimba` and `glockenspiel` are related percussion instruments,
    not exact synonyms.
  - `xylitol`: `sugar` is a contrast, not an antonym.
  - `xeriscape`: `landscape`, `conserve` and `plant` are related actions, not
    synonyms.
  - `xanthic`: `blue` is a different colour, not an opposite.
  - `xeroderma`: `dermatitis` is inflammation, not the same as dryness.
- Result: two minor corrections merged and validated; no major defect found.

## Needs Review Batch 105 — Phase A, offset 2600

- Date: 2026-12-02
- Entries reviewed: 25 (`yaw` … `yip`)
- Corrections: 0

- Phase A hotspot check: no shared definition, example or explanation touches
  this batch; `yard` produced only a false-positive “a + vowel” warning.
- Notes for later human review:
  - `yawl`: `ketch` and `sloop` are different rigs, not synonyms.
  - `yearling`: `stripling` normally means a young man, not a young animal.
  - `yearlong`: `annual` means recurring each year and `protracted` means merely
    prolonged; neither is exact.
  - `yearly`: `daily` and `monthly` are different frequencies, not opposites.
  - `yesterday`: `formerly` is broader than the immediately preceding day.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 106 — Phase A, offset 2625

- Date: 2026-12-02
- Entries reviewed: 25 (`yodel` … `yahoo`)
- Corrections: 0

- Phase A hotspot check: `gabble`/`yabber`/`yatter` share a synonym set as true
  near-synonyms; `ytterbium`/`yttrium` share “element, metal, rare earth”, which
  is accurate for both.
- Notes for later human review:
  - `yoga`: `meditation`, `discipline` and `stretching` are related practices,
    not synonyms of the whole tradition.
  - `yuppie`: `professional`, `urbanite` and `careerist` are broader labels.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 107 — Phase A, offset 2650

- Date: 2026-12-02
- Entries reviewed: 25 (`yajna` … `yodeler`)
- Corrections: 2

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-y-0084 | yeasayer | synonyms | `optimist, supporter, agreeer` | `optimist, supporter, assenter` | minor | `agreeer` is not an established English word; `assenter` is the matching noun for someone who agrees. Recovered from the interrupted session. |
| w-y-0068 | yale | bengaliMeaning | `কাঁকড়া শিংওয়ালা কাল্পনিক পশু` | `বাঁকা শিংওয়ালা কাল্পনিক পশু` | minor | `কাঁকড়া` means crab; the heraldic yale has curved horns, so `বাঁকা` (curved) is the correct description. |

- Phase A hotspot check: `yeti`/`yowie` share “bigfoot, creature, monster” as
  legendary creatures; `gabble`/`yabber`/`yatter` share a synonym set as true
  near-synonyms.
- Notes for later human review:
  - `yardarm`: `spar`, `boom` and `mast` are related ship parts, not synonyms.
  - `yeld`: the “a + vowel” warning is a false positive (“a dialect adjective”
    is correct English).
- Result: two minor corrections merged and validated; no major defect found.

## Needs Review Batch 108 — Phase A, offset 2675

- Date: 2026-12-02
- Entries reviewed: 25 (`yogini` … `zenithal`)
- Corrections: 0

- Phase A hotspot check: `yeti`/`yowie` share a synonym set as legendary
  creatures; no shared example or explanation.
- Notes for later human review:
  - `yogini`: synonym `yogi` is conventionally male; the female term is the
    headword itself.
  - `zebra`: `stallion` and `mare` are sex-specific horse terms, not synonyms
    for the species; `equine` is the broader family.
  - `zenithal`: `summit` and `peak` are nouns while the headword is an
    adjective.
- Result: no factual, structural, or clear language defect found in this pass.

## Needs Review Batch 109 — Phase A, offset 2700

- Date: 2026-12-02
- Entries reviewed: 25 (`zeolite` … `zwieback`)
- Corrections: 1

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-z-0040 | zoospore | synonyms | `spore, gamete, cell` | `spore, swimming spore, cell` | minor | A gamete is a sexual reproductive cell; a zoospore is a motile asexual spore. `swimming spore` describes the actual sense. |

- Phase A hotspot check: `naught`/`zilch` share “nil, none, nothing, zero” as
  true synonyms; `zephyrean`/`zephyrous` are variant adjectives with the same
  meaning.
- Notes for later human review:
  - `zeolite`: `absorbent` is an adjective, not a synonym of the mineral.
  - `zigzag`: `crank`, `twist`, `weave` and `serpentine` are loose.
  - `zither`: `lyre` and `harp` are different instruments.
  - `zoetrope`: `animation`, `illusion` and `projector` describe related ideas,
    not the device.
  - `zodiac`: `horoscope` and `astrology` are related practices, not synonyms of
    the belt of constellations.
- Result: one minor correction merged and validated; no major defect found.

## Needs Review Batch 110 — Phase A, offset 2725

- Date: 2026-12-02
- Entries reviewed: 25 (`zygote` … `zigzagger`)
- Corrections: 1

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-z-0059 | zebrass | synonyms | `hybrid, crossbreed, mule` | `hybrid, crossbreed, zebra-donkey hybrid` | minor | A mule is a horse-donkey hybrid; a zebrass is a zebra-donkey hybrid. The replacement names the correct cross. |

- Phase A hotspot check: no shared definition, example or explanation touches
  this batch.
- Notes for later human review:
  - `zygote`: `embryo` is the later developmental stage, not a synonym.
  - `zaffre`: `cobalt` is the source element, not the pigment itself.
  - `zenana`: `harem` belongs to a different cultural context; the words are
    near-equivalents, not exact synonyms.
- Result: one minor correction merged and validated; no major defect found.

## Needs Review Batch 111 — Phase A, offset 2750

- Date: 2026-12-02
- Entries reviewed: 14 (`zillah` … `zori`)
- Corrections: 0

- Phase A hotspot check: no shared definition, example or explanation touches
  this final partial batch.
- Notes for later human review:
  - `zinfandel`: synonym `red` names a colour/style, not the grape or wine.
  - `zoochore`: `disperser` is the animal and `seed` is the unit dispersed; the
    zoochore is the plant itself, so neither is a true synonym.
  - `zori`: `flip-flop` is a near-equivalent footwear type, not an exact synonym.
- Result: no factual, structural, or clear language defect found in this pass.

## Final QA correction — 2026-12-02

| id | word | field | old | new | severity | reason |
| --- | --- | --- | --- | --- | --- | --- |
| w-m-0038 | mutable | example | `The constitution was designed to be stable but not immutable.` | `The constitution was designed to be stable yet mutable when needed.` | major | The old example contained only the antonym `immutable`; `mutable` appeared only as a substring. The new sentence uses the headword and still matches the sentence explanation. Found during the final QA integrity pass; the mechanical lint missed it because its substring check passed. |

- Result: one correction merged and validated. This is the only content edit made
  during final QA.

## Quality control — second pass

- Date: 2026-12-02
- Re-read five entries from Batch 100 (`verdict`, `vermilion`, `watershed`,
  `whet`, `wont`) and five from Batch 110 (`zygote`, `zemstvo`, `zaffre`,
  `zazen`, `zebrass`).
- Result: no new defect. The second pass confirmed the `wont` and `zebrass`
  corrections and found no contradiction between definition, example and
  sentence explanation.

## Validation log

| After | Command | Errors | Warnings | Total |
| --- | --- | --- | --- | --- |
| Baseline | `npm run data` | 0 | 0 | 3,000 |
| Batch 3 (re-run) | `npm run data` | 0 | 0 | 3,000 |
| Batch 4 | `npm run data` | 0 | 0 | 3,000 |
| Batch 5 | `npm run data` | 0 | 0 | 3,000 |
| Batch 6 | `npm run data` | 0 | 0 | 3,000 |
| Batch 7 | `npm run data` | 0 | 0 | 3,000 |
| Batch 8 | `npm run data` | 0 | 0 | 3,000 |
| Batch 9 | `npm run data` | 0 | 0 | 3,000 |
| Batch 10 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 1 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 2 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 3 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 4 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 5 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 6 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 7 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 8 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 9 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 10 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 11 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 12 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 13 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 14 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 15 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 16 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 17 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 18 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 19 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 20 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 21 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 22 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 23 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 24 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 25 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 26 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 27 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 28 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batch 29 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batches 30–49 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batches 50–69 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batches 70–99 | `npm run data` | 0 | 0 | 3,000 |
| Needs Review Batches 100–111 | `npm run data` | 0 | 0 | 3,000 |
| Final QA | `npm run data` | 0 | 0 | 3,000 |

## Progress checkpoint

- Date: 2026-12-02
- `Partially Verified`: **236 of 236** reviewed (100%, offsets 0–235); remaining 0.
- `Needs Review`: **2,764 of 2,764** reviewed (Phase A, offsets 0–2,763);
  remaining **0**.
- Total content-reviewed: **3,000 of 3,000**.
- `Verified`: **0** (unchanged; this audit does not create verification evidence).
- Total words: **3,000**; validation 0 errors / 0 warnings.
- Corrections logged so far: **57** (3 pre-batch, 3 in Batch 3, 3 in Batch 5,
  2 in Batch 9, 1 in Needs Review Batch 1, 1 in Batch 2, 1 in Batch 3,
  1 in Batch 5, 1 in Batch 6, 2 in Batch 8, 3 in Batch 10, 2 in Batch 12,
  1 in Batch 14, 1 in Batch 18, 2 in Batch 23, 1 in Batch 24, 1 in Batch 29,
  1 in Batch 30, 1 in Batch 31, 1 in Batch 35, 1 in Batch 45, 1 in Batch 49,
  1 in Batch 54, 1 in Batch 59, 1 in Batch 60, 1 in Batch 61, 1 in Batch 62,
  1 in Batch 69, 1 in Batch 76, 1 in Batch 83, 1 in Batch 91, 3 in Batch 100,
  2 in Batch 102, 2 in Batch 103, 2 in Batch 104, 2 in Batch 107,
  1 in Batch 109, 1 in Batch 110, 1 in Final QA).
- Next batch: **none** — all `Needs Review` entries have had a first content pass.

## Open items for human review

- Bengali nuance in the notes above.
- All 236 `Partially Verified` entries have now had an AI-assisted content pass,
  but still need a fluent speaker’s sign-off before any could become `Verified`.
- All 2,764 `Needs Review` entries have now had a first AI-assisted content pass,
  including the final 289 (Batches 100–111). None was promoted to `Verified`;
  a fluent speaker still has to sign off every entry.
- `precocious` still lists `retarded` as an antonym. That usage is dated and
  widely considered offensive; replacing it is left to a human editor (candidate:
  `slow`).
- Final QA (2026-12-02) classified all 95 mechanical lint findings as allowed
  patterns or false positives; no lint-driven content edit was needed. The QA
  pass did fix one separate example defect (`mutable`).
- Final QA flagged, but did not change, these semantic items for a fluent human:
  `quadruplet` (synonyms `twin`, `triplet` are different birth multiplicities),
  `kilt` (`tartan` is a pattern, not a garment), `liaison` (`affair` is a
  different sense), `jambalaya` (`stew`, `pilaf` are related dishes), `xeriscape`
  (`landscape`, `conserve`, `plant` are related actions), `ziggurat`
  (`sanctuary` is a part, not a synonym), and the loose antonyms on `effigy`,
  `gargoyle`, `grisly`, `hanker`, `impersonate`, `antithesis`, `travesty` and
  `vernacular`.
- Final QA also flagged the broad category choices for `marshal`, `nautical`,
  `jambalaya`, `verge`, `welter` and `watch`. The schema has no closer enum, so
  these are notes, not edits.
- 603 examples are under 8 words (mostly 6–7), below the 8-word guidance in
  `CONTENT_GUIDE.md`. They are natural and illustrate the sense; they were not
  mass-rewritten for padding. See `FINAL_QA_REPORT.md`.

## Limits

This is an AI-assisted audit. It catches factual, structural, and clear language
problems. It cannot certify Bengali idiom or nuance, and it does not create
verification evidence. Absence of a finding means no defect was identified in
that pass, not that the entry is perfect.

# Vocabulary content guide

This file explains how the word database is built. It is used by the people
(and AI writing batches) who add words, and by the validation script.

The machine-readable schema is in `data/metadata/schema.json`.

## File layout

```
data/vocabulary/A.json   -> array of entries whose headword starts with "a"
data/vocabulary/B.json
...
data/vocabulary/Z.json
```

Every file is a single JSON array. One object per entry. The file name must
match the first letter of every headword inside it.

## Entry shape

```json
{
  "id": "w-a-0001",
  "word": "abate",
  "pronunciation": "/əˈbeɪt/",
  "partOfSpeech": ["verb"],
  "englishMeaning": "To become less strong or intense.",
  "bengaliMeaning": "কমে যাওয়া বা হ্রাস পাওয়া",
  "detailedExplanation": "Abate describes something losing force or intensity over time, especially storms, pain, noise, or strong feelings. It is more formal than 'decrease' and usually suggests a gradual calming rather than a sudden stop.",
  "example": "The storm began to abate after midnight.",
  "sentenceExplanation": "The storm became less powerful after midnight.",
  "synonyms": ["diminish", "subside", "lessen"],
  "antonyms": ["intensify", "increase"],
  "difficulty": "Intermediate",
  "usageContext": "Commonly used for storms, pain, noise, anger, and tension that slowly become weaker.",
  "greRelevance": "High",
  "category": "Change & Movement",
  "verificationStatus": "Needs Review",
  "sources": []
}
```

## Rules

1. **One headword, one sense.** Lower-case, single word, no phrases and no
   proper nouns. Do not add inflected forms as separate entries (`abate` and
   `abated` are duplicates of the same learning item).
2. **Real words only.** No invented words, no archaic words that only appear
   in old dictionaries, no offensive slang. Prefer words that actually appear
   in GRE-style academic reading.
3. **IPA must be real.** Use slashes, e.g. `/ɪˈfemərəl/`. If you are not
   certain of the exact transcription, use `""`. An empty value is honest and
   the verification script can fill it from a dictionary API. An invented
   transcription is not acceptable.
4. **Bengali must be Bengali script**, natural and accurate for the sense being
   taught. Do not transliterate the English into Bengali letters.
5. **Definitions are original.** Explain in plain English. Never copy a
   dictionary definition word for word.
6. **Examples are original.** 8–20 words, natural, and containing the headword
   or a regular inflection.
7. **Synonyms must fit the taught sense.** 3 or more where possible. Do not
   list a word that only matches a different meaning of the headword.
8. **Antonyms must be genuine opposites.** If there is no true opposite, use
   `[]`. Never write "not X".
9. **Difficulty** is about how hard the word is for an adult learner:
   - `Beginner`: common in everyday academic English (e.g. *obvious*).
   - `Intermediate`: solid GRE vocabulary (e.g. *abate*, *candid*).
   - `Advanced`: rare or nuanced (e.g. *perspicacious*, *obstreperous*).
10. **GRE relevance**:
    - `High`: very likely to appear in Verbal Reasoning or be useful in essays.
    - `Medium`: useful academic vocabulary.
    - `Low`: foundational word kept for completeness.
11. **Category** must be one of the values in the schema.
12. **Verification status** is set by evidence, not optimism:
    - `Needs Review`: written from general lexical knowledge, not cross-checked.
    - `Partially Verified`: headword, spelling, part of speech and IPA checked
      against an external dictionary, but the definition has not been reviewed.
    - `Verified`: headword, IPA, part of speech and meaning cross-checked
      against at least one external reference, with the reference recorded.
    - `Verified` and `Partially Verified` entries **must** have a source.
13. **No duplicate headwords** anywhere in the database, not just in one file.

## Current status

All entries written by a generation batch start as `Needs Review` with
`sources: []`. `scripts/verify-vocabulary.js` then checks each headword against
`https://api.dictionaryapi.dev` and promotes entries only when the external
data actually supports it. The database report records the real counts.

## Adding words by hand

1. Open the letter file, e.g. `data/vocabulary/C.json`.
2. Add an object with the next free id for that letter.
3. Run:
   ```bash
   node scripts/validate-vocabulary.js
   node scripts/build-index.js
   ```
4. Fix every error before committing the change. Warnings are allowed but
   should be reviewed.

## Adding words with AI assistance

Use the same schema, assign one letter per batch, and never let two batches
write the same letter file. Always run validation and deduplication after a
batch. Do not trust the batch's own claim about its quality.

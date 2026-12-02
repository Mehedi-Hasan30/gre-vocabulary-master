# Manual testing checklist — GRE Vocabulary Master

Date prepared: 2026-12-02
Scope: the existing application and the 3,000-entry database. This checklist does
not authorise UI, schema or vocabulary changes.

Legend:

- `[x]` covered by the automated unit/smoke suite on 2026-12-02.
- `[ ]` still needs a human pass in a real browser.
- "Expected" is the pass condition. Record the browser, viewport, OS and result.

## 0. Setup

- [ ] Start the app with `node scripts/serve.js` and open `http://localhost:4173`.
- [ ] Confirm the page loads with no console errors and no failed network requests.
- [ ] Confirm `file://` shows the friendly explanation, not a broken app.
- [ ] Confirm Node 18+ is used for the scripts.

## 1. Data integrity before UI testing

- [x] `npm run data` reports 3,000 entries, 3,000 unique headwords, 3,000 unique ids, 0 errors, 0 warnings.
- [x] `npm test` reports 47/47 passing.
- [x] `npm run check` reports no syntax, import or asset-link problems.
- [x] `npm run smoke` reports 40/40 checks and 0 console errors with the server running.
- [ ] Spot-check ten random word pages against `data/vocabulary/*.json`: word, IPA, Bengali, definition, example, synonyms, antonyms and category must match.
- [ ] Confirm no entry is labelled `Verified` without a recorded human review.

## 2. Dashboard (`index.html`)

- [ ] Greeting and date are correct for the device timezone.
- [ ] Today's plan shows the selected target and a sensible new/due split.
- [ ] Progress ring and stat cards match the saved progress.
- [ ] Due-review count opens Revision and the queue is not empty when due cards exist.
- [ ] Streak and recent-activity values survive a reload.
- [ ] "Continue learning" resumes the current daily plan.
- [ ] Recent words open the correct word page.
- [ ] Empty/new-user state is clear and has a working call to action.
- [ ] No horizontal overflow at 375, 430, 768, 1024 and 1440 px.
- [x] All five widths render with no data-load error (smoke).

## 3. Library (`pages/library.html`)

- [ ] Search by exact word, prefix and partial word returns ranked results.
- [ ] Search by English meaning returns relevant words.
- [ ] Search by Bengali text returns relevant words.
- [ ] Search by synonym and by antonym returns relevant words.
- [ ] Search is case-insensitive and tolerates leading/trailing spaces.
- [ ] No-result state is clear and the clear-filters control works.
- [ ] Letter A–Z filter shows the correct count for each letter.
- [ ] Difficulty, GRE relevance and category filters combine correctly.
- [ ] Sort options (A–Z, Z–A, difficulty, relevance, random) behave as labelled.
- [ ] "Random word" opens a valid word page.
- [ ] Load-more appends results without duplicates and preserves filters.
- [ ] Bookmark toggle persists after reload and is reflected on the word page.
- [ ] Word cards show word, IPA, Bengali, definition and status without truncation.
- [x] Search narrows results to the expected set (smoke).

## 4. Word details (`pages/word.html`)

- [ ] Opening by `?id=` and by `?word=` both work.
- [ ] Invalid or missing id/word shows a useful not-found state, not a crash.
- [ ] All 17 fields render: id, word, IPA, part of speech, English meaning, Bengali, explanation, example, sentence explanation, synonyms, antonyms, difficulty, usage context, GRE relevance, category, status, sources.
- [ ] Example highlights the headword or its inflection.
- [ ] Synonyms and antonyms link to sensible library searches.
- [ ] Related words and previous/next navigation open valid entries.
- [ ] Mark learned toggles state, persists, and updates the dashboard/progress.
- [ ] Bookmark toggles state, persists, and updates the library card.
- [ ] Source list shows the real URL for `Partially Verified` entries and the honest empty message for `Needs Review`.
- [ ] Verification badge matches the stored status.
- [ ] Deep link to a word with spaces/apostrophes/accents works.
- [x] `w-a-0001` (`abate`) renders at all five widths (smoke).

## 5. Daily learning (`pages/daily.html`)

- [ ] Target selector offers 10/15/20/30 and persists the choice.
- [ ] Plan is deterministic for the same date and target after reload.
- [ ] New words appear before due reviews, then older words, as documented.
- [ ] Reveal-first card hides the meaning until the reveal control is used.
- [ ] Keyboard controls work: ←/→ navigate, Space reveals, L marks learned, B bookmarks.
- [ ] Mark learned advances the card and updates progress.
- [ ] Bookmark advances or stays consistently without losing the card.
- [ ] "Resume later" preserves the position and restores it on return.
- [ ] Completing the plan shows a clear summary and a route to Revision/Practice.
- [ ] Changing the target mid-plan does not corrupt saved progress.
- [x] Reveal shows the meaning and Bengali (smoke).

## 6. Revision (`pages/revision.html`)

- [ ] Due queue contains only cards whose due date is today or earlier.
- [ ] Again, Difficult, Good and Easy apply the documented interval changes.
- [ ] Again counts a lapse and moves back one step.
- [ ] Difficult repeats the current interval.
- [ ] Good moves forward one step; Easy moves forward two.
- [ ] First-review Easy starts at 3 days, as documented.
- [ ] Next-interval previews match the rating actually applied.
- [ ] Keyboard controls work: Space reveals, 1–4 rate.
- [ ] Empty queue state is clear and does not show stale cards.
- [ ] Queue survives a reload and does not double-count a rating.
- [ ] Mastered words still return for maintenance reviews.

## 7. Practice (`pages/practice.html`) — seven modes

For each mode: question is unambiguous, exactly one answer is correct, distractors are real entries, feedback explains the answer, score/history updates, and reload does not duplicate the attempt.

- [ ] 1. Word to Meaning.
- [ ] 2. Meaning to Word.
- [ ] 3. Synonym Selection.
- [ ] 4. Antonym Selection.
- [ ] 5. Fill in the Blank.
- [ ] 6. Sentence Completion.
- [ ] 7. Mixed Vocabulary Quiz.
- [ ] A distractor that is a synonym of the answer is rejected.
- [ ] Blanking never removes the target word or leaves an unusable sentence.
- [ ] "Mixed" rotates modes without repeating the same question immediately.
- [ ] Seeded/deterministic mode produces the same set for the same seed.
- [ ] Correct/wrong feedback uses text and icons, not colour alone.
- [ ] `aria-live` announces feedback to a screen reader.
- [x] One practice answer and feedback path works (smoke).

## 8. Progress (`pages/progress.html`)

- [ ] 14-day activity chart matches the stored activity.
- [ ] Mastery buckets (new/learning/reviewing/mastered) add up to the saved words.
- [ ] Category coverage matches the database counts.
- [ ] Difficult words are the ones with the expected lapses/ratings.
- [ ] Quiz history lists recent attempts with mode, score and date.
- [ ] Data-quality panel reports 3,000 words, 0 errors and the real status split.
- [ ] Empty state for a new user is clear.
- [ ] Charts remain readable in light and dark themes.
- [ ] No horizontal overflow at all five widths.

## 9. Settings, storage and portability

- [ ] Theme Light/Dark/System changes immediately and persists after reload.
- [ ] `theme-init.js` prevents a flash of the wrong theme.
- [ ] Daily target persists.
- [ ] Speech rate persists and changes playback speed.
- [ ] Export downloads a JSON file with the app marker, schema version, summary and data.
- [ ] Import of a valid export restores progress after confirmation.
- [ ] Import of an invalid file is rejected with a readable reason.
- [ ] Import of a newer schema is refused.
- [ ] Import of another app's file is refused.
- [ ] Import asks before overwriting current progress.
- [ ] Reset asks for confirmation and clears progress.
- [ ] Corrupt `localStorage` is backed up and the app recovers.
- [ ] Storage quota failure shows a useful message, not a silent loss.
- [ ] Export → reset → import round-trips bookmarks, learned words, SRS, activity, recent words and quiz history.

## 10. Pronunciation and speech

- [ ] Speak button appears on word details, daily cards, revision cards and word cards where expected.
- [ ] Clicking Speak pronounces the headword with an English voice.
- [ ] The button shows a speaking state and clears it when playback ends.
- [ ] Clicking another Speak button cancels the previous utterance.
- [ ] Rapid repeated clicks do not queue overlapping audio.
- [ ] Speech rate setting is respected and clamped to a sane range.
- [ ] In a browser with no speech support, a clear message appears and the IPA remains usable.
- [ ] In a browser with no installed voices, a clear message appears; with voices but no English voice, record which fallback voice is used.
- [ ] The speak control has an accessible name and is keyboard operable.
- [ ] Speech does not break when the device is offline (device-dependent; record the result).
- [ ] IPA is visible wherever audio is unavailable.

## 11. Responsive and accessibility

- [ ] No horizontal overflow at 375, 430, 768, 1024 and 1440 px.
- [ ] Bottom navigation on mobile and full navigation on desktop.
- [ ] Skip link moves focus to main content.
- [ ] Every interactive control is reachable by keyboard and has a visible focus style.
- [ ] Headings form a sensible outline; landmarks are present.
- [ ] Images/icons have appropriate alt text or are decorative.
- [ ] Form controls have labels; errors are announced.
- [ ] Reduced-motion preference disables transitions and smooth scrolling.
- [ ] Light and dark themes meet readable contrast.
- [ ] Zoom to 200% does not clip content.
- [ ] Screen-reader pass on Dashboard, Library, Word, Daily and Practice.
- [x] All seven pages render at five widths with no overflow (smoke).

## 12. PWA and offline

- [ ] `manifest.webmanifest` loads and the app is installable.
- [ ] 192/512 PNG, SVG and apple-touch-icon resolve.
- [ ] Service worker registers and becomes active.
- [ ] App shell and search index are precached.
- [ ] Letter files are cached on first use.
- [ ] Offline navigation to the dashboard, library and a previously opened word works.
- [ ] Offline library still renders cached cards.
- [ ] A word not previously cached shows a useful offline message, not a crash.
- [ ] Updating the service worker does not leave a stuck old cache.
- [x] Service worker active, manifest loaded, offline library rendered 24 cards (smoke).

## 13. Cross-browser and device pass

- [ ] Chrome/Edge desktop.
- [ ] Firefox desktop.
- [ ] Safari desktop (if available).
- [ ] Chrome Android.
- [ ] Safari iOS.
- [ ] Tablet portrait and landscape.
- [ ] Record any browser-specific speech, PWA or storage behaviour.

## 14. Regression after content changes

- [ ] `npm run data` → 3,000 entries, 0 errors, 0 warnings.
- [ ] `npm test` → 47/47.
- [ ] `npm run check` → no problems.
- [ ] `npm run smoke` → 40/40 with the server running.
- [ ] `node scripts/audit-lint.js` → review any change from the 95-finding baseline.
- [ ] Spot-check the entries touched by the change on their word pages.

## 14a. Navigation and transitions (2026-12-02)

- [x] Static header exists in the HTML and renders at `readyState=interactive`, in the first animation frame, and with JavaScript disabled.
- [x] Header height stays 67px and the mobile tab bar stays flush to the bottom on all seven pages.
- [x] Forward navigation across Dashboard → Library → Daily → Review → Practice → Progress reports `forward` and plays the forward animation.
- [x] Back and Forward report `back` / `forward` from real history indexes (`navigationType="traverse"`).
- [x] Back restores the previous scroll position (verified 700 → 700).
- [x] Direct `word.html?id=…` URL and refresh still load the correct word.
- [x] Reduced motion skips the transition and still navigates.
- [x] No console errors and no layout shift (CLS 0 at 390px and 1280px).
- [x] No Phase 2 `speculationrules` script is present.
- [ ] Human visual pass in Chrome, Safari and Firefox; confirm the motion feels subtle and the header does not move.
- [ ] Physical mobile device: tab bar pinned, no overscroll gap, safe-area inset respected.
- [ ] Keyboard-only pass: Tab to a nav link, activate with Enter, confirm focus and Back behaviour.
- [ ] After changing navigation labels or links, run `npm run shell` and `npm run shell:check`.

## 15. Sign-off

- [ ] All critical and major items pass.
- [ ] Any remaining failures are recorded with browser, viewport, steps and evidence.
- [ ] No entry is marked `Verified` unless a named human reviewer and a real source are recorded.
- [ ] The final status report states honestly that AI-assisted review is not human verification.

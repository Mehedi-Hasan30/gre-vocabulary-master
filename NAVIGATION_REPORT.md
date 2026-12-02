# Navigation Implementation Report

Date: 2026-12-02
Scope: Phase 1 app-like navigation, implemented from the approved isolated
prototype. No vocabulary, data or visual design changes.

## 1. Result

The application is still a **static multi-page site**. Each of the seven pages
is a separate document with its own URL; links, refresh, history and the service
worker behave exactly as before.

Navigation now has an app-like feel:

- the outgoing and incoming documents cross-fade with a small directional drift;
- the header and mobile tab bar are pinned and do not flash or cross-fade;
- forward navigation moves one way, Back moves the other;
- Back/Forward and reload restore the scroll position correctly after async
  content has rendered;
- reduced-motion users get instant navigation with no animation;
- browsers without cross-document View Transitions navigate exactly as before.

There is no router, no framework, no `pushState` interception and no partial
page swap.

## 2. Files changed

| File | Change |
| --- | --- |
| `assets/css/navigation.css` | New. Pinned chrome snapshots, directional keyframes, reduced-motion opt-out. Loads after `pages.css`. |
| `assets/js/nav-transition.js` | New. Direction detection (`pageswap`/`pagereveal`), scroll restoration, prefetch fallback for browsers without Speculation Rules. |
| `scripts/build-shell.js` | New. Generates the static header, mobile nav and footer into every page; `--check` mode detects drift. |
| `assets/js/shell.js` | 6 added / 2 removed lines. Adopts existing static `.site-header` / `.site-footer` instead of replacing them. |
| `index.html` + `pages/*.html` (7) | Static shell markup, `navigation.css` link, `nav-transition.js` script. |
| `service-worker.js` | Version `gvm-v1.0.1` → `gvm-v1.0.2`; the two new assets added to the precache shell list. |
| `package.json` | `npm run shell` and `npm run shell:check`. |
| `NAVIGATION_REPORT.md` | This report. |
| `PROJECT_STATUS.md`, `README.md`, `MANUAL_TESTING_CHECKLIST.md`, `FINAL_QA_REPORT.md` | Status, scripts, checklist and QA addendum updated. |

No other production file was modified. `assets/css/base.css` keeps its original
120/180 ms root crossfade, which now acts as the fallback if
`navigation.css` is missing on a page.

## 3. How it works

### 3.1 Static shell

`scripts/build-shell.js` reads `data-page` and `data-base` from each page and
writes the header, mobile navigation and footer between HTML comments
(`<!-- shell:header -->`, etc.). The markup uses the same structure, classes,
icons and `aria-current` state as the runtime templates in `shell.js`.

Because the header is part of the document, it is painted with the first frame.
The page no longer shows an empty reserved strip and then a header.

The script is idempotent: running it twice changes nothing. `npm run shell:check`
exits non-zero if any page is out of date, so a navigation edit cannot silently
drift from the seven documents.

`shell.js` still renders the shell when a page has no static markup, which keeps
the old behaviour as a safety net for future pages created before the script is
run.

### 3.2 Direction

`nav-transition.js` runs in `<head>` so its `pagereveal` listener is registered
before the destination document renders. It reads
`navigation.activation`:

- history traversal uses the real `from.index` / `entry.index`;
- pushes use the section order
  `home 0 → library 1 → word 1.5 → daily 2 → revision 3 → practice 4 → progress 5`;
- unknown pages, and first loads, fall back to a plain fade.

The chosen direction is written to `<html data-nav-direction>` before first
paint. `navigation.css` selects the matching keyframes. Movement is 14 px over
110 ms out / 190 ms in, with a 30 ms delay on the incoming page.

### 3.3 Pinned chrome

`.site-header` and `.mobile-nav` have `view-transition-name` values. Their group
animations are disabled and the old snapshot is hidden, so the destination
chrome is shown immediately and the body animates underneath it.

### 3.4 Scroll restoration

Cross-document View Transitions made Chrome restore Back/Forward scroll before
the asynchronous page content existed, which clamped Back to the top on short
skeletons. The new script sets `history.scrollRestoration = "manual"`, saves
positions per `pathname + search` in `sessionStorage`, and restores after
`[aria-busy="false"]` on traverse and reload only. The 2.5 s safety timeout
prevents a page that never clears `aria-busy` from pinning the user at the top.

The feature is only enabled where `CSSViewTransitionRule` and
`history.scrollRestoration` exist, so browsers without View Transitions keep
their native scroll restoration.

### 3.5 Reduced motion and fallbacks

`prefers-reduced-motion: reduce` sets `@view-transition { navigation: none; }`
and removes the pseudo-element animations. The page changes instantly and scroll
restoration still works.

Browsers without cross-document View Transitions simply perform a normal
navigation. Browsers without the Speculation Rules API get a
`<link rel="prefetch" as="document">` hint on pointer hover and keyboard focus.

## 4. Test results

All commands were executed on 2026-12-02 against the production project with the
local server running on `http://localhost:4173`.

| Command | Result |
| --- | --- |
| `npm test` | **47 / 47 pass**, 0 fail |
| `npm run check` | **Clean** — 43 JS files, 86 relative imports, 7 HTML pages, 183 linked assets |
| `npm run smoke` | **40 / 40 pass**, 0 console errors, 7 pages × 5 widths plus library, daily, practice, service worker and offline |
| `npm run data` | **3,000 entries**, 3,000 unique headwords, 3,000 unique ids, 0 errors, 0 warnings |
| `npm run shell:check` | **7 / 7 pages up to date** |
| Navigation suite (`production-nav-test.cjs`) | **26 / 26 pass**, 0 console errors |

The navigation suite verified, in a real headless Chrome with emulated
`prefers-reduced-motion: no-preference`:

- static header present at first paint, `readyState=interactive` and first
  animation frame; height 67 px on every page;
- `view-transition-name` = `site-header` and `mobile-nav`;
- header and mobile-nav snapshots have no running animation;
- all five forward nav transitions report `forward` and apply
  `gvm-nav-in-forward` / `gvm-nav-out-forward`;
- Back reports `back` and Forward reports `forward`, with
  `navigationType="traverse"` and real history indexes
  (`fromIndex 5 → toIndex 4`, then `4 → 5`);
- direct `word.html?id=w-a-0001` URL and refresh;
- Back restores scroll `700 → 700`;
- reduced motion still navigates;
- header and mobile nav render with JavaScript disabled;
- no `speculationrules` script is present (Phase 2 not shipped);
- repeat navigation with 120 ms latency: 426 ms first, 391 ms repeat (no added
  delay);
- no console errors.

Additional checks:

- **Layout stability:** 0 cumulative layout shift on all seven pages at 390 px
  and 1280 px, header top 0 and height 67 px, mobile nav flush to the viewport
  bottom (844 px) with height 65 px, no horizontal overflow.
- **Raw HTML:** each page contains `<header class="site-header">` before
  `<main>`, with the correct `aria-current` (2 on every page — desktop and mobile
  links; the word page highlights Library, matching `word.js`).
- **Visual:** screencast frames of Dashboard → Library show the header already
  pinned with the destination state while the body cross-fades with the 14 px
  drift.
- **Keyboard:** focusing the Library nav link and pressing Enter navigates to
  `/pages/library.html`; the skip link is focusable. Links remain native
  anchors, so Tab/Enter, middle-click and open-in-new-tab are unchanged.

## 5. Browser support

| Feature | Chrome/Edge | Safari | Firefox |
| --- | --- | --- | --- |
| Cross-document View Transitions | 126+ | 18.2+ | 162+ |
| `view-transition-name` chrome | 126+ | 18.2+ | 162+ |
| Speculation Rules prefetch path | 109+ | 27.3+ | preview |

≈88 % of global users get the directional transition. Everyone else gets an
instant, fully working navigation.

## 6. Limitations and open items

- **Phase 2 (prerendering) is not implemented.** There is no
  `speculationrules` script in any page. The prefetch branch in
  `nav-transition.js` only runs in browsers that do not support the API, so
  Chrome currently gets no hover warm-up. This is intentional.
- **Prerender behaviour could not be verified in this environment** during the
  prototype: this Chrome reports Speculation Rules support but performs no
  preload, even for an eager minimal rule. Re-test in a normal browsing profile
  before starting Phase 2.
- **Shell markup is generated.** After changing `NAV_ITEMS`, a label, an icon or
  footer links, run `npm run shell`. `npm run shell:check` reports drift.
- **Direction order** is a table in `nav-transition.js`; adding a page to the
  navigation requires adding it there to get the right forward/back feel.
- **Travel between pages outside the nav** (for example two word pages) uses the
  same-section fade rather than a directional move.
- **The service worker version was bumped** so returning users receive the new
  shell and assets. Offline navigation remains network-first with cached
  fallback.

## 7. Rollback

1. Run `npm run shell` after restoring the previous page markup, or delete the
   `<!-- shell:* -->` regions and the two asset tags.
2. Remove `assets/css/navigation.css` and `assets/js/nav-transition.js`.
3. Revert the six lines in `assets/js/shell.js`.
4. Delete `scripts/build-shell.js` and the two package scripts.
5. Bump the service-worker version.

No data migration or storage reset is involved.

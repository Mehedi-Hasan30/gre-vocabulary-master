/* Navigation bootstrap.
   Classic script, loaded in <head> before the page body, so the pagereveal
   listener is registered before the destination document is first rendered.

   It does three things:
     1. Chooses forward / back / same for the incoming document.
     2. Restores scroll after async page content exists, on Back/Forward and
        reload, instead of letting the browser clamp to the top.
     3. Warms destination documents on hover/focus in browsers without the
        Speculation Rules API.
   It leaves all normal link, history and focus behaviour untouched. */

(function () {
  "use strict";

  var ORDER = {
    home: 0,
    library: 1,
    word: 1.5,
    daily: 2,
    revision: 3,
    practice: 4,
    progress: 5,
  };

  function sectionOf(url) {
    if (!url) return null;
    var path;
    try {
      path = new URL(url, location.href).pathname;
    } catch (error) {
      return null;
    }
    if (/\/pages\/word\.html$/.test(path)) return ORDER.word;
    if (/\/pages\/library\.html$/.test(path)) return ORDER.library;
    if (/\/pages\/daily\.html$/.test(path)) return ORDER.daily;
    if (/\/pages\/revision\.html$/.test(path)) return ORDER.revision;
    if (/\/pages\/practice\.html$/.test(path)) return ORDER.practice;
    if (/\/pages\/progress\.html$/.test(path)) return ORDER.progress;
    if (/\/index\.html$/.test(path) || /\/$/.test(path)) return ORDER.home;
    return null;
  }

  function chooseDirection(activation) {
    if (!activation) return "none";

    var from = activation.from;
    var to = activation.entry || activation.to;

    // Browser Back/Forward: use the real history indexes when available.
    if (
      activation.navigationType === "traverse" &&
      from &&
      to &&
      typeof from.index === "number" &&
      typeof to.index === "number" &&
      from.index !== to.index
    ) {
      return to.index > from.index ? "forward" : "back";
    }

    var fromSection = sectionOf(from && from.url);
    var toSection = sectionOf(to && to.url);
    if (fromSection === null || toSection === null) return "none";
    if (toSection > fromSection) return "forward";
    if (toSection < fromSection) return "back";
    return "same";
  }

  function apply(activation) {
    var direction = chooseDirection(activation);
    document.documentElement.dataset.navDirection = direction;
    return direction;
  }

  /* ---------------------------------------------------------------------
     Scroll restoration
     ---------------------------------------------------------------------
     Chrome restores the scroll position before an async page has rendered
     its content. On a short skeleton that clamps Back to the top. Taking
     restoration into our own hands lets us wait for [aria-busy="false"]. */

  var SCROLL_KEY = "gvm.nav.scroll.v1";
  var restoring = false;
  var saveFrame = 0;

  function scrollKey() {
    return location.pathname + location.search;
  }

  function readScrollMap() {
    try {
      return JSON.parse(sessionStorage.getItem(SCROLL_KEY) || "{}") || {};
    } catch (error) {
      return {};
    }
  }

  function writeScrollMap(map) {
    try {
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify(map));
    } catch (error) {
      /* storage may be unavailable in private mode */
    }
  }

  function saveScroll() {
    if (restoring) return;
    var map = readScrollMap();
    var value = Math.round(window.scrollY || 0);
    if (map[scrollKey()] === value) return;
    map[scrollKey()] = value;
    writeScrollMap(map);
  }

  function applyScroll(y) {
    var root = document.documentElement;
    var previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
    root.style.scrollBehavior = previous;
  }

  function restoreWhenReady(y) {
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      applyScroll(y);
      // One more pass after the browser has laid out the final content.
      requestAnimationFrame(function () {
        if (Math.abs(window.scrollY - y) > 2) applyScroll(y);
        restoring = false;
        saveScroll();
      });
    }

    function whenIdle() {
      var busy = document.querySelector('[aria-busy="true"]');
      if (!busy) {
        requestAnimationFrame(finish);
        return;
      }
      var observer = new MutationObserver(function () {
        if (!document.querySelector('[aria-busy="true"]')) {
          observer.disconnect();
          requestAnimationFrame(finish);
        }
      });
      observer.observe(document.body, {
        attributes: true,
        subtree: true,
        attributeFilter: ["aria-busy"],
      });
      // Never leave the user pinned at the top if a page forgets to clear it.
      setTimeout(function () {
        observer.disconnect();
        finish();
      }, 2500);
    }

    if (document.readyState === "loading") {
      document.addEventListener(
        "DOMContentLoaded",
        function () {
          requestAnimationFrame(whenIdle);
        },
        { once: true }
      );
    } else {
      requestAnimationFrame(whenIdle);
    }
  }

  function planScrollRestore(activation) {
    var type = activation && activation.navigationType;
    if (!type) {
      var entry = performance.getEntriesByType("navigation")[0];
      if (entry && entry.type === "back_forward") type = "traverse";
      if (entry && entry.type === "reload") type = "reload";
    }
    if (type !== "traverse" && type !== "reload") return;

    var saved = readScrollMap()[scrollKey()];
    if (typeof saved !== "number" || saved <= 0) return;
    restoring = true;
    restoreWhenReady(saved);
  }

  if (typeof CSSViewTransitionRule !== "undefined" && "scrollRestoration" in history) {
    // The view transition snapshots the new page before async content exists.
    // Restore after [aria-busy="false"] instead of letting the browser clamp.
    history.scrollRestoration = "manual";
    addEventListener(
      "scroll",
      function () {
        if (saveFrame) return;
        saveFrame = requestAnimationFrame(function () {
          saveFrame = 0;
          saveScroll();
        });
      },
      { passive: true }
    );
    addEventListener("pageswap", saveScroll);
    addEventListener("pagereveal", function () {
      planScrollRestore(window.navigation && window.navigation.activation);
    });
    addEventListener("load", function () {
      if (!restoring) saveScroll();
    });
  }

  window.addEventListener("pagereveal", function () {
    apply(window.navigation && window.navigation.activation);
  });

  window.addEventListener("pageswap", function (event) {
    apply(event.activation);
  });

  // Fallback for browsers without Speculation Rules: prefetch the document on
  // hover or keyboard focus. The browser's normal HTTP cache does the rest.
  var supportsSpeculation =
    "supports" in HTMLScriptElement &&
    HTMLScriptElement.supports("speculationrules");

  if (!supportsSpeculation) {
    var seen = Object.create(null);

    function prefetch(link) {
      if (!link || !link.href) return;
      var url = new URL(link.href, location.href);
      if (url.origin !== location.origin) return;
      if (seen[url.href]) return;
      seen[url.href] = true;
      var hint = document.createElement("link");
      hint.rel = "prefetch";
      hint.href = url.href;
      hint.as = "document";
      document.head.appendChild(hint);
    }

    function nearestLink(target) {
      return target && target.closest ? target.closest("a[href]") : null;
    }

    document.addEventListener("pointerover", function (event) {
      prefetch(nearestLink(event.target));
    });

    document.addEventListener("focusin", function (event) {
      prefetch(nearestLink(event.target));
    });
  }
})();

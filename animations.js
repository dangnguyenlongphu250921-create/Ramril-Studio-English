/* ==========================================================================
   RAMRIL ENGLISH — Scroll & Staggered Reveal Controller (js/animations.js)
   Uses IntersectionObserver for one-shot Soft Fade Up reveals.
   ========================================================================== */

(function () {
  const STAGGER_MS = 60;
  const MAX_STAGGER_STEPS = 8; // Cap delay at 480ms so large lists stay snappy
  const DURATION_MS = 600;

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let observer = null;
  let scrollBatchIndex = 0;
  let scrollBatchResetTimer = null;

  function settleElement(el, delayMs) {
    window.setTimeout(() => {
      if (el.isConnected) {
        el.classList.add("is-settled");
      }
    }, DURATION_MS + delayMs + 60);
  }

  function revealElement(el, delayMs) {
    el.style.setProperty("--reveal-delay", `${delayMs}ms`);
    el.classList.add("is-revealed");
    settleElement(el, delayMs);
  }

  function ensureObserver() {
    if (observer) return observer;
    if (!("IntersectionObserver" in window)) return null;

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);

          const step = Math.min(scrollBatchIndex, MAX_STAGGER_STEPS);
          scrollBatchIndex += 1;
          revealElement(el, step * STAGGER_MS);

          clearTimeout(scrollBatchResetTimer);
          scrollBatchResetTimer = window.setTimeout(() => {
            scrollBatchIndex = 0;
          }, 140);
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -20px 0px",
        threshold: 0.04
      }
    );
    return observer;
  }

  function observeCollection(container, selector) {
    if (!container) return;
    const items = Array.from(container.querySelectorAll(selector));
    if (items.length === 0) return;

    // Respect reduced motion or missing IntersectionObserver
    if (prefersReducedMotion() || !ensureObserver()) {
      items.forEach((el) => {
        el.classList.add("is-revealed", "is-settled");
      });
      return;
    }

    const io = ensureObserver();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    let initialStep = 0;
    const toRevealNow = [];

    items.forEach((el) => {
      el.classList.remove("is-revealed", "is-settled");
      el.classList.add("soft-reveal");
      el.style.setProperty("--reveal-delay", "0ms");

      const rect = el.getBoundingClientRect();
      if (rect.top < vh && rect.bottom > 0) {
        const delayMs = Math.min(initialStep, MAX_STAGGER_STEPS) * STAGGER_MS;
        initialStep += 1;
        toRevealNow.push({ el, delayMs });
      } else {
        io.observe(el);
      }
    });

    // Trigger initial viewport items on next animation frame for smooth transition
    if (toRevealNow.length > 0) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          toRevealNow.forEach(({ el, delayMs }) => revealElement(el, delayMs));
        });
      });
    }
  }

  function triggerCrossfade(el) {
    if (!el || prefersReducedMotion()) return;
    el.classList.remove("is-crossfading");
    void el.offsetWidth; // restart animation cleanly
    el.classList.add("is-crossfading");
  }

  window.RamrilAnimations = {
    observeCollection,
    triggerCrossfade
  };
})();

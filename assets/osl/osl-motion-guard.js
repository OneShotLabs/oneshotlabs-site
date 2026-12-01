/* ==========================================================================
   OneShotLines Shared Motion Ethics Guard (Zero Dependencies)
   Handles:
   - User "Pause motion" preference (persisted per session)
   - OS prefers-reduced-motion: reduce reactivity
   - document.visibilitychange (suspends rAF when tab is hidden)
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_KEY = 'osl_motion_paused';
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new Set();

  let userPaused = false;
  try {
    userPaused = sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch (_) {}

  let hidden = document.hidden;

  function state() {
    const reduced = mql.matches;
    const paused = userPaused || reduced;
    return {
      userPaused,
      reduced,
      paused,
      hidden,
      shouldAnimate: !paused && !hidden
    };
  }

  function emit() {
    const s = state();
    document.documentElement.classList.toggle('osl-motion-paused', s.paused);
    for (const fn of listeners) {
      try { fn(s); } catch (_) {}
    }
  }

  function setPaused(next) {
    userPaused = Boolean(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, userPaused ? '1' : '0');
    } catch (_) {}
    emit();
  }

  function togglePaused() {
    setPaused(!userPaused);
    return userPaused;
  }

  function subscribe(fn) {
    listeners.add(fn);
    fn(state());
    return () => listeners.delete(fn);
  }

  function bindPauseButton(btn) {
    if (!btn) return () => {};
    const sync = (s) => {
      // Claude: when the system asks for reduced motion the room is already still,
      // so the pill says so instead of offering a "Resume" it cannot honour.
      btn.setAttribute('aria-pressed', String(s.paused));
      btn.disabled = s.reduced;
      btn.textContent = s.reduced ? 'Motion reduced' : s.paused ? 'Resume motion' : 'Pause motion';
      btn.title = s.reduced ? 'Reduced motion is on in your system settings' : '';
    };
    const unsub = subscribe(sync);
    const onClick = () => togglePaused();
    btn.addEventListener('click', onClick);
    return () => {
      unsub();
      btn.removeEventListener('click', onClick);
    };
  }

  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden;
    emit();
  });

  if (mql.addEventListener) {
    mql.addEventListener('change', emit);
  } else if (mql.addListener) {
    mql.addListener(emit);
  }

  window.OSLMotionGuard = {
    state,
    isPaused: () => state().paused,
    shouldAnimate: () => state().shouldAnimate,
    setPaused,
    togglePaused,
    subscribe,
    bindPauseButton
  };

  emit();
})();

/**
 * streak.js - Daily visit streak for StudentHub (owner: Person 4)
 *
 * Include on EVERY page (after storage.js and xp.js) so any daily visit counts.
 * Storage (sh_streak): { current, best, lastVisit: "YYYY-MM-DD" }
 *
 * Rules:
 *   first ever visit      -> current = 1
 *   same day              -> unchanged
 *   visited yesterday     -> current + 1
 *   missed 1+ days        -> reset to 1
 */
(function (global) {
  "use strict";

  const store = (typeof SH !== "undefined") ? SH : {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem("sh_" + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      localStorage.setItem("sh_" + key, JSON.stringify(value));
      global.dispatchEvent(new Event("sh:update"));
    },
    today() {
      const d = new Date();
      return d.getFullYear() + "-" +
        String(d.getMonth() + 1).padStart(2, "0") + "-" +
        String(d.getDate()).padStart(2, "0");
    }
  };

  function toCount(v) {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }

  function parseDate(str) {
    const p = String(str).split("-").map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }

  // Whole days between two YYYY-MM-DD strings (rounding handles DST shifts)
  function daysBetween(from, to) {
    return Math.round((parseDate(to) - parseDate(from)) / 86400000);
  }

  function getStreak() {
    const raw = store.get("streak", null) || {};
    return {
      current: toCount(raw.current),
      best: toCount(raw.best),
      lastVisit: typeof raw.lastVisit === "string" ? raw.lastVisit : null
    };
  }

  /** Records today's visit and returns the updated streak object. */
  function updateStreak() {
    const today = store.today();
    const s = getStreak();

    if (s.lastVisit === today) return s; // already counted today

    if (!s.lastVisit) {
      s.current = 1;
    } else {
      const gap = daysBetween(s.lastVisit, today);
      if (gap === 1) s.current += 1;       // consecutive day
      else if (gap > 1) s.current = 1;     // missed a day -> reset
      else return s;                       // gap < 0: system clock moved back, ignore
    }

    s.best = Math.max(s.best, s.current);
    s.lastVisit = today;
    store.set("streak", s);

    if (global.StudentHubXP) global.StudentHubXP.checkBadges();
    return s;
  }

  global.StudentHubStreak = { getStreak, updateStreak };
  updateStreak(); // runs automatically on every page load
})(window);

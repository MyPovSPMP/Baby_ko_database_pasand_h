/**
 * xp.js - XP, levels and badges for StudentHub (owner: Person 4)
 *
 * Public API (global):
 *   addXP(amount)            -> adds XP, updates level, checks badges, returns new total
 *   XP_REWARDS               -> { TASK: 10, POMODORO: 20 }
 *   StudentHubXP.*           -> getXP, getLevelInfo, getBadges, checkBadges, renderProfile
 *
 * Storage keys (via SH helper, stored as sh_*): xp, level, badges, username
 * Reads (never writes): tasks, pomodoroCount, streak
 */
(function (global) {
  "use strict";

  // Use the shared SH helper from storage.js; fall back to a minimal copy so
  // this file never crashes if storage.js has not been merged yet.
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

  const XP_REWARDS = Object.freeze({ TASK: 10, POMODORO: 20 });
  const XP_PER_LEVEL = 100;

  /* ---------------- Badges ---------------- */
  const BADGES = [
    { id: "first-task",   icon: "✅", name: "First Step",      desc: "Complete your first task",     test: s => s.tasks >= 1 },
    { id: "ten-tasks",    icon: "📚", name: "Task Crusher",    desc: "Complete 10 tasks",            test: s => s.tasks >= 10 },
    { id: "first-focus",  icon: "🍅", name: "Focused",         desc: "Finish your first Pomodoro",   test: s => s.pomodoros >= 1 },
    { id: "ten-focus",    icon: "🔥", name: "Deep Worker",     desc: "Finish 10 Pomodoros",          test: s => s.pomodoros >= 10 },
    { id: "streak-3",     icon: "📅", name: "On a Roll",       desc: "Reach a 3-day streak",         test: s => s.bestStreak >= 3 },
    { id: "streak-7",     icon: "⚡", name: "Week Warrior",    desc: "Reach a 7-day streak",         test: s => s.bestStreak >= 7 },
    { id: "streak-30",    icon: "👑", name: "Unstoppable",     desc: "Reach a 30-day streak",        test: s => s.bestStreak >= 30 },
    { id: "xp-500",       icon: "💎", name: "XP Hunter",       desc: "Earn 500 XP",                  test: s => s.xp >= 500 },
    { id: "level-5",      icon: "🚀", name: "Level 5",         desc: "Reach level 5",                test: s => s.level >= 5 }
  ];

  /* ---------------- Helpers ---------------- */
  function toCount(v) {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }

  function getXP() { return toCount(store.get("xp", 0)); }

  // Contract formula: level = floor(xp / 100) + 1  (0-99 XP = Level 1)
  function levelFromXP(xp) { return Math.floor(xp / XP_PER_LEVEL) + 1; }

  function getLevelInfo(xp) {
    xp = (xp === undefined) ? getXP() : toCount(xp);
    const into = xp % XP_PER_LEVEL;
    return {
      xp: xp,
      level: levelFromXP(xp),
      xpIntoLevel: into,
      xpForNext: XP_PER_LEVEL,
      percent: Math.round((into / XP_PER_LEVEL) * 100)
    };
  }

  // tasks.js and timer.js predate the SH helper and read/write their own
  // unprefixed keys ("tasks", "pomodoroCount") directly, so stats for them
  // are read straight from localStorage instead of through `store`.
  function readRawTasks() {
    try {
      const parsed = JSON.parse(global.localStorage.getItem("tasks"));
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }

  function readRawPomodoroCount() {
    const raw = global.localStorage.getItem("pomodoroCount");
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }

  function getStats() {
    const tasks = readRawTasks();
    const streak = store.get("streak", {}) || {};
    const xp = getXP();
    return {
      xp: xp,
      level: levelFromXP(xp),
      tasks: tasks.filter(t => t && t.completed).length,
      pomodoros: readRawPomodoroCount(),
      bestStreak: Math.max(toCount(streak.best), toCount(streak.current))
    };
  }

  function getBadges() {
    const owned = store.get("badges", []);
    return Array.isArray(owned) ? owned : [];
  }

  /** Awards any newly earned badges. Returns the array of new badge objects. */
  function checkBadges() {
    const owned = getBadges();
    const stats = getStats();
    const earned = BADGES.filter(b => !owned.includes(b.id) && b.test(stats));
    if (earned.length) {
      store.set("badges", owned.concat(earned.map(b => b.id)));
      global.dispatchEvent(new CustomEvent("sh:badge", { detail: earned }));
    }
    return earned;
  }

  /** Adds XP. Returns the new XP total. */
  function addXP(amount) {
    const n = Math.floor(Number(amount));
    if (!Number.isFinite(n) || n <= 0) return getXP();

    const before = getXP();
    const after = before + n;
    const oldLevel = levelFromXP(before);
    const newLevel = levelFromXP(after);

    store.set("xp", after);
    store.set("level", newLevel);

    if (newLevel > oldLevel) {
      global.dispatchEvent(new CustomEvent("sh:levelup", { detail: { level: newLevel } }));
    }
    checkBadges();
    return after;
  }

  /* ---------------- Profile rendering (only runs on profile.html) ---------------- */
  function renderProfile() {
    const $ = id => document.getElementById(id);
    if (!$("badge-grid")) return; // not on the profile page

    checkBadges();
    const info = getLevelInfo();
    const streak = store.get("streak", {}) || {};
    const owned = getBadges();

    $("stat-streak").textContent = toCount(streak.current);
    $("stat-best").textContent = toCount(streak.best);
    $("stat-xp").textContent = info.xp;
    $("stat-level").textContent = info.level;
    $("level-label").textContent = "Level " + info.level;
    $("xp-progress-text").textContent = info.xpIntoLevel + " / " + info.xpForNext + " XP to Level " + (info.level + 1);
    $("xp-bar-fill").style.width = info.percent + "%";
    $("xp-bar").setAttribute("aria-valuenow", info.percent);
    $("badge-count").textContent = owned.length + " / " + BADGES.length + " unlocked";

    const nameEl = $("username-display");
    if (nameEl) nameEl.textContent = store.get("username", "") || "Student";

    const grid = $("badge-grid");
    grid.textContent = "";
    BADGES.forEach(b => {
      const unlocked = owned.includes(b.id);
      const card = document.createElement("div");
      card.className = "badge" + (unlocked ? " unlocked" : " locked");
      card.title = b.desc;

      const icon = document.createElement("span");
      icon.className = "badge-icon";
      icon.textContent = unlocked ? b.icon : "🔒";

      const name = document.createElement("strong");
      name.textContent = b.name;

      const desc = document.createElement("small");
      desc.textContent = b.desc;

      card.append(icon, name, desc);
      grid.appendChild(card);
    });
  }

  function initProfileEvents() {
    const form = document.getElementById("username-form");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const input = document.getElementById("username-input");
        const name = input.value.trim().slice(0, 20);
        if (name) { store.set("username", name); input.value = ""; }
      });
    }
    global.addEventListener("sh:update", renderProfile);
    global.addEventListener("storage", renderProfile); // updates from other tabs
  }

  /* ---------------- Exports ---------------- */
  global.XP_REWARDS = XP_REWARDS;
  global.addXP = addXP;
  global.StudentHubXP = {
    getXP, getLevelInfo, getBadges, checkBadges, renderProfile, initProfileEvents, BADGES
  };
})(window);

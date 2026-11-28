"use client";

import { useEffect } from "react";
import { loadScriptsInOrder } from "@/components/site/loadScripts";
import "./profile.css";

declare global {
  interface Window {
    StudentHubXP?: {
      initProfileEvents: () => void;
      renderProfile: () => void;
    };
  }
}

export default function ProfilePage() {
  useEffect(() => {
    let cancelled = false;
    loadScriptsInOrder(["/legacy/storage.js", "/legacy/xp.js", "/legacy/streak.js"])
      .then(() => {
        if (cancelled) return;
        window.StudentHubXP?.initProfileEvents();
        window.StudentHubXP?.renderProfile();
      })
      .catch((err) => console.error(err));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="profile">
      <header className="profile-header glass">
        <div className="avatar" aria-hidden="true">
          🎓
        </div>
        <div className="profile-id">
          <h1 id="username-display">Student</h1>
          <p id="level-label">Level 1</p>
        </div>
        <form id="username-form" className="name-form">
          <label htmlFor="username-input" className="sr-only">
            Change display name
          </label>
          <input id="username-input" type="text" maxLength={20} placeholder="Change name" />
          <button type="submit">Save</button>
        </form>
      </header>

      <section className="stats" aria-label="Your stats">
        <div className="stat glass">
          <span className="stat-icon">🔥</span>
          <strong id="stat-streak">0</strong>
          <small>Current streak (days)</small>
        </div>
        <div className="stat glass">
          <span className="stat-icon">🏆</span>
          <strong id="stat-best">0</strong>
          <small>Best streak</small>
        </div>
        <div className="stat glass">
          <span className="stat-icon">⭐</span>
          <strong id="stat-xp">0</strong>
          <small>Total XP</small>
        </div>
        <div className="stat glass">
          <span className="stat-icon">🚀</span>
          <strong id="stat-level">1</strong>
          <small>Level</small>
        </div>
      </section>

      <section className="level-card glass" aria-label="Level progress">
        <div className="level-row">
          <h2>Level progress</h2>
          <span id="xp-progress-text">0 / 100 XP</span>
        </div>
        <div id="xp-bar" className="xp-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
          <div id="xp-bar-fill" className="xp-bar-fill" />
        </div>
      </section>

      <section className="badges-card glass" aria-label="Achievement badges">
        <div className="level-row">
          <h2>Achievement badges</h2>
          <span id="badge-count">0 / 0 unlocked</span>
        </div>
        <div id="badge-grid" className="badge-grid" />
      </section>
    </main>
  );
}

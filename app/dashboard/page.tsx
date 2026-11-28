"use client";

import { useEffect } from "react";
import { loadScript } from "@/components/site/loadScripts";
import "./dashboard.css";

declare global {
  interface Window {
    StudentHubDashboard?: { render: () => void; collectStats: () => unknown };
  }
}

export default function DashboardPage() {
  useEffect(() => {
    let cancelled = false;
    (async () => {
      await loadScript("https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js");
      await loadScript("/legacy/chart.js");
      if (!cancelled) window.StudentHubDashboard?.render();
    })().catch((err) => console.error(err));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="page">
      <div>
        <p className="eyebrow">Your dashboard</p>
        <h1 className="page-title">
          See your progress
          <br />
          <span className="accent">at a glance.</span>
        </h1>
        <p className="lead">Tasks finished, focus time and streaks, all in one calm place.</p>
      </div>

      <section className="card xp-card" aria-labelledby="xp-label">
        <div className="xp-head">
          <div>
            <p className="xp-label" id="xp-label">
              Total XP
            </p>
            <p className="xp-value" id="stat-xp">
              0
            </p>
          </div>
          <p className="level-pill" id="level-text">
            Level 1
          </p>
        </div>
        <div
          className="level-track"
          role="progressbar"
          aria-label="Progress to next level"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          id="level-bar"
        >
          <div className="level-fill" id="level-fill" />
        </div>
        <p className="xp-hint" id="level-hint" />
      </section>

      <section className="dash-stats" aria-label="Summary">
        <article className="card stat">
          <h2>Tasks completed</h2>
          <p className="stat-value" id="stat-tasks">
            0
          </p>
          <p className="stat-note" id="stat-tasks-note" />
        </article>
        <article className="card stat">
          <h2>Current streak</h2>
          <p className="stat-value" id="stat-streak">
            0
          </p>
          <p className="stat-note">days in a row</p>
        </article>
        <article className="card stat">
          <h2>Pomodoro sessions</h2>
          <p className="stat-value" id="stat-pomodoro">
            0
          </p>
          <p className="stat-note" id="stat-pomodoro-note" />
        </article>
      </section>

      <section className="charts" aria-label="Charts">
        <figure className="card chart-card wide">
          <figcaption>Tasks completed in the last 7 days</figcaption>
          <div className="chart-box">
            <canvas id="weekChart" role="img" aria-label="Bar chart of tasks completed per day" />
          </div>
          <p className="empty" id="week-empty" hidden>
            Complete a task to see your week here.
          </p>
        </figure>
        <figure className="card chart-card">
          <figcaption>Done vs. still to do</figcaption>
          <div className="chart-box">
            <canvas id="statusChart" role="img" aria-label="Doughnut chart of completed and pending tasks" />
          </div>
          <p className="empty" id="status-empty" hidden>
            Add a task to get started.
          </p>
        </figure>
      </section>

      <section className="cta-band">
        <div>
          <p className="eyebrow">Start small. Build momentum.</p>
          <h2>Ready for a focused hour?</h2>
        </div>
        <a className="btn btn-primary" href="/timer">
          Start a session
        </a>
      </section>
    </main>
  );
}

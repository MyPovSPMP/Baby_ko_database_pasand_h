"use client";

import { useEffect } from "react";
import { loadScriptsInOrder } from "@/components/site/loadScripts";
import "./timer.css";

export default function TimerPage() {
  useEffect(() => {
    loadScriptsInOrder(["/legacy/xp.js", "/legacy/timer.js"]).catch((err) =>
      console.error(err)
    );
  }, []);

  return (
    <div className="pomodoro-page">
      <main className="pomodoro-timer" data-session="focus" data-state="idle">
        <section className="pomodoro-timer__panel" aria-labelledby="timer-heading">
          <header className="pomodoro-timer__header">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="pomodoro-timer__brand" href="/" aria-label="Kanso home">
              <span className="pomodoro-timer__brand-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" role="img">
                  <circle cx="12" cy="13" r="7.5" />
                  <path d="M12 9v4.5l3 1.75M9.5 2.75h5M12 2.75v2.5" />
                </svg>
              </span>
              <span>
                <strong>Kanso</strong>
                <small>Focus with intention</small>
              </span>
            </a>

            <div className="pomodoro-timer__mode" aria-label="Current timer mode">
              <span className="pomodoro-timer__mode-dot" aria-hidden="true" />
              <span data-pomodoro="status">Focus session</span>
            </div>
          </header>

          <div className="pomodoro-timer__content">
            <p className="pomodoro-timer__eyebrow">One task. One session.</p>
            <h1 id="timer-heading">
              Make space for
              <br />
              <em>deep work.</em>
            </h1>

            <div className="pomodoro-timer__dial">
              <svg className="pomodoro-timer__ring" viewBox="0 0 340 340" aria-hidden="true">
                <circle className="pomodoro-timer__track" cx="170" cy="170" r="152" />
                <circle
                  className="pomodoro-timer__progress"
                  data-pomodoro="progress"
                  cx="170"
                  cy="170"
                  r="152"
                  pathLength={100}
                  strokeDasharray="0 100"
                  transform="rotate(-90 170 170)"
                />
                <g data-pomodoro="ticks" />
              </svg>

              <div className="pomodoro-timer__dial-content">
                <span className="pomodoro-timer__dial-label">Focus</span>
                <p className="pomodoro-timer__time" aria-label="25 minutes remaining">
                  <span className="pomodoro-timer__digit" data-pomodoro="digit">2</span>
                  <span className="pomodoro-timer__digit" data-pomodoro="digit">5</span>
                  <span className="pomodoro-timer__colon" aria-hidden="true">:</span>
                  <span className="pomodoro-timer__digit" data-pomodoro="digit">0</span>
                  <span className="pomodoro-timer__digit" data-pomodoro="digit">0</span>
                </p>
                <span className="pomodoro-timer__dial-caption">minutes remaining</span>
              </div>
            </div>

            <p className="pomodoro-timer__description" data-pomodoro="description">
              Twenty-five minutes on a single task. Press Start when you are ready.
            </p>

            <div className="pomodoro-timer__duration" data-pomodoro="duration-control">
              <label htmlFor="focus-duration">
                <span>Focus length</span>
                <small>Set your own pace</small>
              </label>
              <div className="pomodoro-timer__stepper">
                <button type="button" data-pomodoro="duration-decrease" aria-label="Decrease focus length by 1 minute">
                  −
                </button>
                <span className="pomodoro-timer__duration-value">
                  <input
                    id="focus-duration"
                    type="number"
                    min={1}
                    max={90}
                    step={1}
                    defaultValue={25}
                    inputMode="numeric"
                    data-pomodoro="duration"
                    aria-label="Focus length in minutes"
                  />
                  <span>min</span>
                </span>
                <button type="button" data-pomodoro="duration-increase" aria-label="Increase focus length by 1 minute">
                  +
                </button>
              </div>
            </div>

            <div className="pomodoro-timer__controls" aria-label="Timer controls">
              <button className="pomodoro-timer__button pomodoro-timer__button--primary" type="button" data-pomodoro="start">
                Start
              </button>
              <button className="pomodoro-timer__button pomodoro-timer__button--secondary" type="button" data-pomodoro="pause" disabled>
                Pause
              </button>
              <button className="pomodoro-timer__button pomodoro-timer__button--ghost" type="button" data-pomodoro="reset" disabled>
                Reset
              </button>
            </div>

            <aside className="pomodoro-timer__notice" data-pomodoro="notice" data-visible="false" aria-live="polite">
              <span className="pomodoro-timer__notice-mark" aria-hidden="true" />
              <div>
                <p className="pomodoro-timer__notice-title" data-pomodoro="notice-title" />
                <p className="pomodoro-timer__notice-body" data-pomodoro="notice-body" />
              </div>
            </aside>
          </div>

          <footer className="pomodoro-timer__footer">
            <div>
              <span className="pomodoro-timer__tally-label">Today&rsquo;s rhythm</span>
              <p>Completed focus sessions</p>
            </div>
            <p className="pomodoro-timer__tally-count" data-pomodoro="count">0</p>
          </footer>

          <p className="pomodoro-timer__sr-only" data-pomodoro="announcer" aria-live="assertive" />
        </section>
      </main>
    </div>
  );
}

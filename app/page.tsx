import "./home.css";

export default function Home() {
  return (
    <>
      <main id="main" className="hero-section">
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <p className="eyebrow">Your calm productivity space</p>
              <h1>
                Turn focused hours into <span className="accent">real progress.</span>
              </h1>
              <p className="hero-lede">
                Kanso keeps your tasks, focus sessions and streaks in one calm place — and
                StudyLens checks your work the moment you snap a photo of the page.
              </p>
              <div className="hero-cta">
                <a className="btn btn-primary" href="/tasks">
                  Start planning <span aria-hidden="true">→</span>
                </a>
                <a className="btn btn-ghost" href="/dashboard">
                  Explore the dashboard
                </a>
              </div>
              <ul className="stats">
                <li>
                  <strong>10k+</strong>
                  <span>Students focused</span>
                </li>
                <li>
                  <strong>4.9</strong>
                  <span>Average rating</span>
                </li>
                <li>
                  <strong>2.4m</strong>
                  <span>Tasks completed</span>
                </li>
              </ul>
            </div>

            <div className="preview" aria-hidden="true">
              <div className="float-chip chip-week">
                <small>This week</small>
                <strong>14.5h</strong>
                <em>+8% from last week</em>
              </div>
              <div className="timer-card">
                <div className="timer-head">
                  <span>Focus session</span>
                  <span className="live">Live</span>
                </div>
                <div className="timer-time">18:42</div>
                <p className="timer-left">left</p>
                <p className="timer-subject">Organic chemistry</p>
                <p className="timer-session">Session 2 of 4</p>
                <ul className="timer-tasks">
                  <li className="done">
                    <span className="dot" />
                    Nomenclature chapter 7
                  </li>
                  <li className="done">
                    <span className="dot" />
                    Flashcards: functional groups
                  </li>
                  <li>
                    <span className="dot" />
                    Past paper, questions 1–5
                  </li>
                </ul>
              </div>
              <div className="float-chip chip-streak">
                <span className="flame">✓</span>
                <strong>12</strong> day streak
              </div>
            </div>
          </div>
        </section>

        <section className="features" aria-labelledby="features-title">
          <div className="container">
            <div className="features-head">
              <p className="eyebrow">One workspace, zero clutter</p>
              <h2 id="features-title">Everything you need to do your best work</h2>
              <p>
                Six thoughtful tools that work together, so you spend your time making progress
                rather than organising it.
              </p>
            </div>

            <div className="feature-grid">
              <article className="feature-card f-tasks">
                <span className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 11l3 3 8-8" />
                    <path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" />
                  </svg>
                </span>
                <h3>Tasks</h3>
                <p>Capture assignments with due dates and priorities. Today&apos;s list shows only what matters now.</p>
                <a className="feature-link" href="/tasks">
                  Plan your day <span aria-hidden="true">↗</span>
                </a>
              </article>
              <article className="feature-card f-timer">
                <span className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="12" cy="13" r="8" />
                    <path d="M12 9v4l2.5 2M9 2h6" />
                  </svg>
                </span>
                <h3>Focus timer</h3>
                <p>Work in timed sessions with short breaks. Each session is logged against a task.</p>
                <a className="feature-link" href="/timer">
                  Start a session <span aria-hidden="true">↗</span>
                </a>
              </article>
              <article className="feature-card f-dash">
                <span className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
                  </svg>
                </span>
                <h3>Dashboard</h3>
                <p>See hours studied, tasks finished and upcoming deadlines at a glance.</p>
                <a className="feature-link" href="/dashboard">
                  View progress <span aria-hidden="true">↗</span>
                </a>
              </article>
              <article className="feature-card f-board">
                <span className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3" />
                  </svg>
                </span>
                <h3>Leaderboard</h3>
                <p>Compare weekly focus time with friends and classmates to stay motivated.</p>
                <a className="feature-link" href="/leaderboard">
                  See rankings <span aria-hidden="true">↗</span>
                </a>
              </article>
              <article className="feature-card f-profile">
                <span className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                  </svg>
                </span>
                <h3>Profile</h3>
                <p>Set your goals, track your streak and choose how Kanso looks, in light or dark.</p>
                <a className="feature-link" href="/profile">
                  Make it yours <span aria-hidden="true">↗</span>
                </a>
              </article>
              <article className="feature-card f-studylens">
                <span className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 7l9-4 9 4-9 4-9-4z" />
                    <path d="M3 7v10l9 4 9-4V7" />
                  </svg>
                </span>
                <h3>StudyLens</h3>
                <p>Snap a photo of any notebook or textbook page — StudyLens finds the mistakes and solves the rest.</p>
                <a className="feature-link" href="/studylens">
                  Try StudyLens <span aria-hidden="true">↗</span>
                </a>
              </article>
            </div>
          </div>
        </section>

        <section className="cta">
          <div className="container">
            <div className="cta-panel">
              <div>
                <p className="eyebrow">Start small, build momentum</p>
                <h2>Ready for a focused hour?</h2>
              </div>
              <a className="btn btn-primary" href="/timer">
                Start a session <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <span>© 2026 Kanso</span>
          <span>Calm, focused study.</span>
        </div>
      </footer>
    </>
  );
}

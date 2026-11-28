# Kanso: Dashboard and Leaderboard

Two static pages that read from `localStorage` written by the other StudentHub modules.

## Files

```
dashboard.html      Stats and charts
leaderboard.html    XP ranking
css/base.css        Shared tokens, background glow, nav, buttons, cards
css/dashboard.css
css/leaderboard.css
js/theme.js         Light/dark switch (load in <head>)
js/chart.js         Dashboard logic (storage, stats, Chart.js charts)
js/leaderboard.js   Ranking logic and rendering
```

## Running

Open either HTML file in a browser, or serve the folder (`npx serve .`).
Chart.js 4.4.7 and the Google Fonts load from CDNs, so an internet connection is needed on first load.
`js/chart.js` is the project's own script and expects the Chart.js global (`Chart`) to be loaded before it.

## localStorage contract

| Key | Format | Used by |
| --- | --- | --- |
| `tasks` | JSON array of task objects | Dashboard |
| `xp` | number | Dashboard, Leaderboard |
| `streak` | number | Dashboard, Leaderboard |
| `pomodoroCount` | number | Dashboard |
| `theme` | `"dark"` or `"light"` (set by the nav toggle; default dark) | Both pages |
| `username` | string (optional, defaults to "You") | Leaderboard |
| `leaderboard` | JSON array of `{ name, xp, streak? }` (optional) | Leaderboard |

A task counts as completed when `completed === true`, `done === true` or `status === 'completed'`.
For the 7-day chart, completed tasks need a `completedAt` (or `completedOn`) date string or timestamp.

If `leaderboard` is missing, sample users are shown. The signed-in student is always merged in with their live `xp`.

## Notes

- Level = `floor(xp / 500) + 1`. Change `XP_PER_LEVEL` in both JS files to adjust.
- Both pages refresh automatically when another tab changes the stored values.
- Pomodoro focus hours assume 25-minute sessions.
- The look follows the Kanso home page: dark by default, violet and teal accents, pill nav, glowing background. Colors live in `css/base.css`.
- To match the home page fonts exactly, change `--font-display` and `--font-body` in `css/base.css` (and the Google Fonts link in each HTML file).
- The nav links to `index.html`, `tasks.html`, `timer.html` and `profile.html`, which are assumed to exist.
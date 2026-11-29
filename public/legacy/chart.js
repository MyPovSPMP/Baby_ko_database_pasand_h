/**
 * StudentHub dashboard logic.
 * Reads tasks, xp, streak and pomodoroCount from localStorage,
 * fills the stat tiles and draws the charts (requires the Chart.js CDN script).
 * Exposes one global: StudentHubDashboard.
 */
(function () {
  'use strict';

  // xp.js and streak.js (owner: Person 4) store XP and streak under "sh_"-
  // prefixed keys; tasks.js/storage.js and timer.js predate that convention
  // and use plain keys. Read each from where it's actually written.
  var KEYS = { tasks: 'tasks', xp: 'sh_xp', streak: 'sh_streak', pomodoro: 'pomodoroCount' };
  var XP_PER_LEVEL = 100; // must match xp.js's levelling (floor(xp / 100) + 1)
  var charts = {};

  /* ---------- Storage ---------- */
  var Store = {
    read: function (key, fallback) {
      var raw = null;
      try { raw = localStorage.getItem(key); } catch (e) { return fallback; }
      if (raw === null) return fallback;
      try { return JSON.parse(raw); } catch (e) { return raw; }
    },
    number: function (key) {
      var n = Number(this.read(key, 0));
      return Number.isFinite(n) && n > 0 ? n : 0;
    },
    tasks: function () {
      var list = this.read(KEYS.tasks, []);
      return Array.isArray(list) ? list : [];
    },
    // streak.js stores { current, best, lastVisit }, not a bare number.
    streakCurrent: function () {
      var raw = this.read(KEYS.streak, null);
      var n = Number(raw && typeof raw === 'object' ? raw.current : raw);
      return Number.isFinite(n) && n > 0 ? n : 0;
    }
  };

  /* ---------- Stats ---------- */
  function isDone(task) {
    return !!task && (task.completed === true || task.done === true || task.status === 'completed');
  }

  function dayKey(date) {
    return date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate();
  }

  function lastSevenDays(tasks) {
    var days = [];
    var today = new Date();
    for (var i = 6; i >= 0; i--) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      days.push({
        key: dayKey(d),
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        count: 0
      });
    }
    tasks.forEach(function (task) {
      if (!isDone(task)) return;
      var stamp = task.completedAt || task.completedOn;
      var date = stamp ? new Date(stamp) : null;
      if (!date || isNaN(date)) return;
      var slot = days.find(function (day) { return day.key === dayKey(date); });
      if (slot) slot.count++;
    });
    return days;
  }

  function collectStats() {
    var tasks = Store.tasks();
    var done = tasks.filter(isDone).length;
    return {
      total: tasks.length,
      done: done,
      pending: tasks.length - done,
      xp: Store.number(KEYS.xp),
      streak: Store.streakCurrent(),
      pomodoro: Store.number(KEYS.pomodoro),
      week: lastSevenDays(tasks)
    };
  }

  /* ---------- Rendering ---------- */
  function setText(id, value) {
    var node = document.getElementById(id);
    if (node) node.textContent = value;
  }

  function renderStats(s) {
    var fmt = new Intl.NumberFormat();
    setText('stat-xp', fmt.format(s.xp));
    setText('stat-tasks', fmt.format(s.done));
    setText('stat-tasks-note', s.total ? 'of ' + s.total + ' total' : 'No tasks yet');
    setText('stat-streak', fmt.format(s.streak));
    setText('stat-pomodoro', fmt.format(s.pomodoro));
    setText('stat-pomodoro-note', s.pomodoro ? Math.round(s.pomodoro * 25 / 60 * 10) / 10 + ' focus hours' : 'Start a timer');

    var level = Math.floor(s.xp / XP_PER_LEVEL) + 1;
    var into = s.xp % XP_PER_LEVEL;
    var pct = Math.round((into / XP_PER_LEVEL) * 100);
    setText('level-text', 'Level ' + level);
    setText('level-hint', (XP_PER_LEVEL - into) + ' XP to level ' + (level + 1));

    var bar = document.getElementById('level-bar');
    var fill = document.getElementById('level-fill');
    if (bar) bar.setAttribute('aria-valuenow', String(pct));
    if (fill) requestAnimationFrame(function () { fill.style.width = pct + '%'; });
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function drawChart(id, config) {
    var canvas = document.getElementById(id);
    if (!canvas || typeof Chart === 'undefined') return;
    if (charts[id]) charts[id].destroy();
    charts[id] = new Chart(canvas, config);
  }

  function renderWeekChart(s) {
    var hasData = s.week.some(function (d) { return d.count > 0; });
    document.getElementById('week-empty').hidden = hasData;
    document.getElementById('weekChart').style.visibility = hasData ? 'visible' : 'hidden';
    if (!hasData) return;

    drawChart('weekChart', {
      type: 'bar',
      data: {
        labels: s.week.map(function (d) { return d.label; }),
        datasets: [{
          label: 'Tasks completed',
          data: s.week.map(function (d) { return d.count; }),
          backgroundColor: cssVar('--accent'),
          borderRadius: 8,
          maxBarThickness: 40
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: cssVar('--muted') } },
          y: { beginAtZero: true, ticks: { precision: 0, color: cssVar('--muted') }, grid: { color: cssVar('--line') } }
        }
      }
    });
  }

  function renderStatusChart(s) {
    var hasData = s.total > 0;
    document.getElementById('status-empty').hidden = hasData;
    document.getElementById('statusChart').style.visibility = hasData ? 'visible' : 'hidden';
    if (!hasData) return;

    drawChart('statusChart', {
      type: 'doughnut',
      data: {
        labels: ['Done', 'To do'],
        datasets: [{
          data: [s.done, s.pending],
          backgroundColor: [cssVar('--teal'), cssVar('--line')],
          borderWidth: 0, hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: { legend: { position: 'bottom', labels: { color: cssVar('--muted'), usePointStyle: true } } }
      }
    });
  }

  /* ---------- Init ---------- */
  function render() {
    var stats = collectStats();
    renderStats(stats);
    renderWeekChart(stats);
    renderStatusChart(stats);
  }

  document.addEventListener('DOMContentLoaded', render);
  window.addEventListener('themechange', render); // redraw charts with the new palette
  // Keep the page fresh if another tab (e.g. the task or timer module) updates storage.
  window.addEventListener('storage', function (e) {
    if (!e.key || Object.keys(KEYS).some(function (k) { return KEYS[k] === e.key; })) render();
  });

  window.StudentHubDashboard = { render: render, collectStats: collectStats };
})();

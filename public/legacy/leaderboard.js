/**
 * StudentHub leaderboard.
 *
 * Data sources (localStorage):
 *   leaderboard  -> JSON array of { name: string, xp: number, streak?: number }
 *                   (written by whichever module syncs users; optional)
 *   username     -> display name of the signed-in student (optional, default "You")
 *   xp           -> the signed-in student's XP
 *
 * If no leaderboard data exists, sample users are shown so the page is never empty.
 * The signed-in student is always merged into the list with their live XP.
 */
(function () {
  'use strict';

  var TOP_N = 10;
  var XP_PER_LEVEL = 500;

  var SAMPLE_USERS = [
    { name: 'Aarav Mehta', xp: 2480, streak: 21 },
    { name: 'Priya Nair', xp: 2115, streak: 14 },
    { name: 'Kabir Singh', xp: 1790, streak: 9 },
    { name: 'Ananya Rao', xp: 1420, streak: 6 },
    { name: 'Rohan Verma', xp: 1105, streak: 4 },
    { name: 'Ishita Das', xp: 860, streak: 3 },
    { name: 'Dev Patel', xp: 540, streak: 2 }
  ];

  /* ---------- Data ---------- */
  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function readText(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      try { var parsed = JSON.parse(raw); return typeof parsed === 'string' ? parsed : raw; }
      catch (e) { return raw; }
    } catch (e) {
      return fallback;
    }
  }

  function toNumber(value) {
    var n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function loadUsers() {
    var stored = readJSON('leaderboard', null);
    var users = Array.isArray(stored) && stored.length ? stored : SAMPLE_USERS;
    return users
      .filter(function (u) { return u && typeof u.name === 'string' && u.name.trim(); })
      .map(function (u) {
        return { name: u.name.trim(), xp: toNumber(u.xp), streak: toNumber(u.streak), isYou: false };
      });
  }

  function buildRanking() {
    var myName = readText('username', 'You');
    var me = {
      name: myName,
      xp: toNumber(readJSON('xp', 0)),
      streak: toNumber(readJSON('streak', 0)),
      isYou: true
    };

    var users = loadUsers().filter(function (u) {
      return u.name.toLowerCase() !== myName.toLowerCase();
    });
    users.push(me);

    users.sort(function (a, b) { return b.xp - a.xp || a.name.localeCompare(b.name); });
    users.forEach(function (u, i) { u.rank = i + 1; });
    return users;
  }

  /* ---------- DOM helpers ---------- */
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function initials(name) {
    return name.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
  }

  function youTag() { return el('span', 'you-tag', 'You'); }

  function formatXP(n) { return new Intl.NumberFormat().format(n); }

  /* ---------- Rendering ---------- */
  function podiumItem(user) {
    var li = el('li', 'podium-item' + (user.isYou ? ' is-you' : ''));
    li.dataset.rank = String(user.rank);

    var card = el('div', 'podium-card');
    card.appendChild(el('span', 'podium-rank', String(user.rank)));
    card.appendChild(el('span', 'avatar', initials(user.name)));

    var name = el('span', 'name', user.name);
    if (user.isYou) name.appendChild(youTag());
    card.appendChild(name);

    var xp = el('span', 'xp');
    xp.appendChild(el('strong', '', formatXP(user.xp)));
    xp.appendChild(document.createTextNode(' XP'));
    card.appendChild(xp);

    li.appendChild(card);
    return li;
  }

  function rowItem(user) {
    var li = el('li', 'row' + (user.isYou ? ' is-you' : ''));
    li.appendChild(el('span', 'row-rank', String(user.rank)));
    li.appendChild(el('span', 'avatar', initials(user.name)));

    var main = el('div', 'row-main');
    var name = el('div', 'name', user.name);
    if (user.isYou) name.appendChild(youTag());
    main.appendChild(name);
    main.appendChild(el('div', 'row-meta',
      'Level ' + (Math.floor(user.xp / XP_PER_LEVEL) + 1) +
      (user.streak ? ', ' + user.streak + '-day streak' : '')));
    li.appendChild(main);

    var xp = el('div', 'xp');
    xp.appendChild(el('strong', '', formatXP(user.xp)));
    xp.appendChild(document.createTextNode(' XP'));
    li.appendChild(xp);
    return li;
  }

  function render() {
    var ranking = buildRanking();
    var top = ranking.slice(0, TOP_N);
    var podium = document.getElementById('podium');
    var rows = document.getElementById('rows');
    podium.replaceChildren();
    rows.replaceChildren();

    top.slice(0, 3).forEach(function (u) { podium.appendChild(podiumItem(u)); });
    top.slice(3).forEach(function (u) { rows.appendChild(rowItem(u)); });

    var me = ranking.find(function (u) { return u.isYou; });
    var summary = document.getElementById('rank-summary');
    summary.textContent = me
      ? 'You are ranked ' + me.rank + ' of ' + ranking.length + ' with ' + formatXP(me.xp) + ' XP.'
      : 'Ranked by total XP.';

    // If the current user fell outside the top list, show their row after it.
    if (me && me.rank > TOP_N) rows.appendChild(rowItem(me));
  }

  document.addEventListener('DOMContentLoaded', render);
  window.addEventListener('storage', render);

  window.StudentHubLeaderboard = { render: render, buildRanking: buildRanking };
})();

(() => {
  'use strict';

  /* ---------------------------------------------------------------- config */

  const STORAGE_KEY = 'pomodoroCount';
  const DURATION_STORAGE_KEY = 'pomodoroFocusMinutes';
  const MINUTE_MS = 60 * 1000;
  const DEFAULT_FOCUS_MINUTES = 25;
  const MIN_FOCUS_MINUTES = 1;
  const MAX_FOCUS_MINUTES = 90;
  const MAX_TICK_MS = 250;
  const BASE_TITLE = 'Pomodoro timer';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const SESSIONS = Object.freeze({
    focus: Object.freeze({ label: 'Focus session', durationMs: DEFAULT_FOCUS_MINUTES * MINUTE_MS, next: 'break' }),
    break: Object.freeze({ label: 'Break session', durationMs: 5 * MINUTE_MS, next: 'focus' }),
  });

  const COPY = Object.freeze({
    description: {
      focus: {
        idle: 'Twenty-five minutes on a single task. Press Start when you are ready.',
        running: 'Stay with one task until the ring closes.',
        paused: 'Paused. Your remaining time is kept.',
      },
      break: {
        idle: 'Five minutes away from the screen. Press Start to begin your break.',
        running: 'Stand up, stretch, or look out of a window.',
        paused: 'Break paused. Your remaining time is kept.',
      },
    },
    completion: {
      focus: {
        title: 'Focus session complete',
        body: 'Take a 5-minute break. Press Start when you are ready.',
        notificationTitle: 'Focus session complete',
        notificationBody: 'Time for a short break. Your five minutes begin when you press Start.',
      },
      break: {
        title: 'Break complete',
        body: 'Ready for another focus session? Press Start to begin.',
        notificationTitle: 'Break complete',
        notificationBody: 'Ready for another focus session? Come back and press Start.',
      },
    },
  });

  /* --------------------------------------------------------------- helpers */

  const pad = (n) => String(n).padStart(2, '0');

  const splitSeconds = (ms) => {
    const total = Math.ceil(ms / 1000);
    return { minutes: Math.floor(total / 60), seconds: total % 60 };
  };

  const speakDuration = (ms) => {
    const { minutes, seconds } = splitSeconds(ms);
    const parts = [];
    if (minutes) parts.push(`${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`);
    if (seconds || !minutes) parts.push(`${seconds} ${seconds === 1 ? 'second' : 'seconds'}`);
    return parts.join(' ');
  };

  /* --------------------------------------------------------------- storage */

  const storage = {
    readCount() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw === null || !/^\d+$/.test(raw.trim())) return 0;
        const value = Number(raw.trim());
        return Number.isSafeInteger(value) ? value : 0;
      } catch (error) {
        return 0; // storage blocked or unavailable
      }
    },
    writeCount(count) {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(count));
      } catch (error) {
        // The in-memory count still works for this visit.
      }
    },
    readFocusMinutes() {
      try {
        const value = Number(window.localStorage.getItem(DURATION_STORAGE_KEY));
        return Number.isInteger(value) && value >= MIN_FOCUS_MINUTES && value <= MAX_FOCUS_MINUTES
          ? value
          : DEFAULT_FOCUS_MINUTES;
      } catch (error) {
        return DEFAULT_FOCUS_MINUTES;
      }
    },
    writeFocusMinutes(minutes) {
      try {
        window.localStorage.setItem(DURATION_STORAGE_KEY, String(minutes));
      } catch (error) {
        // The in-memory preference still works for this visit.
      }
    },
  };

  /* --------------------------------------------------------- notifications */

  const notifier = {
    asked: false,
    isSupported() {
      return typeof window.Notification === 'function';
    },
    // Called from the first Start click, and never more than once per page load.
    requestPermissionOnce() {
      if (this.asked || !this.isSupported() || Notification.permission !== 'default') return;
      this.asked = true;
      try {
        const result = Notification.requestPermission();
        if (result && typeof result.catch === 'function') result.catch(() => {});
      } catch (error) {
        // Some browsers throw outside a user gesture; the in-app notice still shows.
      }
    },
    show(title, body) {
      if (!this.isSupported() || Notification.permission !== 'granted') return;
      try {
        const note = new Notification(title, { body, tag: 'pomodoro-session' });
        note.onclick = () => {
          window.focus();
          note.close();
        };
      } catch (error) {
        // Constructor is unavailable in some mobile browsers; ignore.
      }
    },
  };

  /* ------------------------------------------------------------------ view */

  function createView(root) {
    const $ = (name) => root.querySelector(`[data-pomodoro="${name}"]`);
    const els = {
      status: $('status'),
      progress: $('progress'),
      ticks: $('ticks'),
      description: $('description'),
      notice: $('notice'),
      noticeTitle: $('notice-title'),
      noticeBody: $('notice-body'),
      announcer: $('announcer'),
      start: $('start'),
      pause: $('pause'),
      reset: $('reset'),
      count: $('count'),
      time: root.querySelector('.pomodoro-timer__time'),
      duration: $('duration'),
      durationDecrease: $('duration-decrease'),
      durationIncrease: $('duration-increase'),
    };
    const digits = Array.from(root.querySelectorAll('[data-pomodoro="digit"]'));

    // Remembers what was last written so unchanged values never touch the DOM.
    const cache = new Map();
    const changed = (key, value) => {
      if (cache.get(key) === value) return false;
      cache.set(key, value);
      return true;
    };

    let ticks = [];

    // One tick per minute, placed where the progress arc reaches that minute.
    function buildTicks(count) {
      const center = 170;
      const inner = 152;
      const outer = 160;
      const fragment = document.createDocumentFragment();
      ticks = Array.from({ length: count }, (_, i) => {
        const angle = ((i + 1) / count) * 2 * Math.PI - Math.PI / 2;
        const line = document.createElementNS(SVG_NS, 'line');
        line.setAttribute('x1', (center + inner * Math.cos(angle)).toFixed(2));
        line.setAttribute('y1', (center + inner * Math.sin(angle)).toFixed(2));
        line.setAttribute('x2', (center + outer * Math.cos(angle)).toFixed(2));
        line.setAttribute('y2', (center + outer * Math.sin(angle)).toFixed(2));
        line.setAttribute('class', 'pomodoro-timer__tick');
        fragment.appendChild(line);
        return line;
      });
      els.ticks.replaceChildren(fragment);
    }

    function render(s) {
      const totalSeconds = Math.ceil(s.remainingMs / 1000);
      const clock = `${pad(Math.floor(totalSeconds / 60))}${pad(totalSeconds % 60)}`;

      if (changed('session', s.session)) {
        root.dataset.session = s.session;
        els.status.textContent = s.label;
      }
      if (changed('sessionDuration', `${s.session}:${s.durationMs}`)) {
        buildTicks(Math.round(s.durationMs / MINUTE_MS));
        cache.delete('elapsed');
      }
      if (changed('status', s.status)) root.dataset.state = s.status;

      if (changed('clock', clock)) {
        digits.forEach((digit, i) => { digit.textContent = clock[i]; });
        els.time.setAttribute('aria-label', `${speakDuration(s.remainingMs)} remaining`);
      }

      const percent = Math.round(s.progress * 10000) / 100;
      if (changed('progress', percent)) {
        els.progress.setAttribute('stroke-dasharray', `${percent} 100`);
        els.progress.setAttribute('visibility', percent > 0 ? 'visible' : 'hidden');
      }

      const elapsedMinutes = Math.min(ticks.length, Math.floor((s.durationMs - s.remainingMs) / MINUTE_MS));
      if (changed('elapsed', elapsedMinutes)) {
        ticks.forEach((tick, i) => tick.classList.toggle('pomodoro-timer__tick--elapsed', i < elapsedMinutes));
      }

      const description = s.session === 'focus' && s.status === 'idle'
        ? `${s.focusMinutes} ${s.focusMinutes === 1 ? 'minute' : 'minutes'} on a single task. Press Start when you are ready.`
        : COPY.description[s.session][s.status];
      if (changed('description', description)) els.description.textContent = description;

      if (changed('focusMinutes', s.focusMinutes)) els.duration.value = String(s.focusMinutes);
      const durationLocked = s.session !== 'focus' || s.status !== 'idle';
      if (changed('durationLocked', durationLocked)) {
        els.duration.disabled = durationLocked;
        els.durationDecrease.disabled = durationLocked;
        els.durationIncrease.disabled = durationLocked;
      }

      const startLabel = s.status === 'paused' ? 'Resume' : 'Start';
      if (changed('startLabel', startLabel)) els.start.textContent = startLabel;
      if (changed('running', s.running)) {
        els.start.disabled = s.running;
        els.pause.disabled = !s.running;
      }
      const canReset = s.status !== 'idle';
      if (changed('canReset', canReset)) els.reset.disabled = !canReset;

      if (changed('count', s.completed)) els.count.textContent = String(s.completed);

      const title = s.status === 'idle'
        ? `${BASE_TITLE} - ${s.label}`
        : `${clock.slice(0, 2)}:${clock.slice(2)} - ${s.label}`;
      if (changed('title', title)) document.title = title;
    }

    function showNotice({ title, body }) {
      els.noticeTitle.textContent = title;
      els.noticeBody.textContent = body;
      els.notice.dataset.visible = 'true';
    }

    function clearNotice() {
      if (els.notice.dataset.visible !== 'true') return;
      els.notice.dataset.visible = 'false';
      els.noticeTitle.textContent = '';
      els.noticeBody.textContent = '';
    }

    function announce(message) {
      els.announcer.textContent = message;
    }

    return { els, render, showNotice, clearNotice, announce };
  }

  /* ------------------------------------------------------------ controller */

  function init() {
    const root = document.querySelector('.pomodoro-timer');
    if (!root) return;

    const view = createView(root);

    const state = {
      session: 'focus',
      durationMs: 0,
      remainingMs: 0,   // authoritative while paused or idle
      running: false,
      endTime: null,    // timestamp the session finishes at, authoritative while running
      completed: storage.readCount(),
      focusDurationMs: storage.readFocusMinutes() * MINUTE_MS,
    };

    let timeoutId = null;

    function loadSession(type) {
      state.session = type;
      state.durationMs = type === 'focus' ? state.focusDurationMs : SESSIONS[type].durationMs;
      state.remainingMs = state.durationMs;
      state.running = false;
      state.endTime = null;
    }

    function getRemainingMs(now = Date.now()) {
      if (!state.running) return state.remainingMs;
      return Math.min(state.durationMs, Math.max(0, state.endTime - now));
    }

    function snapshot() {
      const remainingMs = getRemainingMs();
      let status = 'idle';
      if (state.running) status = 'running';
      else if (remainingMs < state.durationMs) status = 'paused';
      return {
        session: state.session,
        label: SESSIONS[state.session].label,
        durationMs: state.durationMs,
        remainingMs,
        progress: 1 - remainingMs / state.durationMs,
        running: state.running,
        status,
        completed: state.completed,
        focusMinutes: state.focusDurationMs / MINUTE_MS,
      };
    }

    const refresh = () => view.render(snapshot());

    /* Timing loop: one timeout at a time, always recalculated from the clock. */

    function stopLoop() {
      clearTimeout(timeoutId);
      timeoutId = null;
    }

    function scheduleTick(remainingMs) {
      stopLoop();
      // Wake just after the displayed second changes, at least every MAX_TICK_MS for a smooth ring.
      const delay = Math.min(MAX_TICK_MS, remainingMs % 1000 || MAX_TICK_MS) + 1;
      timeoutId = setTimeout(tick, delay);
    }

    function tick() {
      stopLoop();
      if (!state.running) return;
      const remainingMs = getRemainingMs();
      if (remainingMs <= 0) {
        completeSession();
        return;
      }
      view.render(snapshot());
      scheduleTick(remainingMs);
    }

    /* Actions */

    function startTimer() {
      if (state.running) return;
      state.endTime = Date.now() + state.remainingMs;
      state.running = true;
      view.clearNotice();
      notifier.requestPermissionOnce();
      view.announce(`${SESSIONS[state.session].label} started. ${speakDuration(state.remainingMs)} remaining.`);
      refresh();
      scheduleTick(state.remainingMs);
    }

    function pauseTimer() {
      if (!state.running) return;
      const remainingMs = getRemainingMs();
      if (remainingMs <= 0) {
        completeSession();
        return;
      }
      stopLoop();
      state.remainingMs = remainingMs;
      state.running = false;
      state.endTime = null;
      view.announce(`Paused. ${speakDuration(remainingMs)} remaining.`);
      refresh();
    }

    function resetTimer() {
      stopLoop();
      loadSession(state.session);
      view.clearNotice();
      view.announce(`${SESSIONS[state.session].label} reset to ${speakDuration(state.durationMs)}.`);
      refresh();
    }

    function setFocusDuration(rawMinutes) {
      if (state.session !== 'focus' || state.running || state.remainingMs < state.durationMs) {
        view.els.duration.value = String(state.focusDurationMs / MINUTE_MS);
        return;
      }
      const parsed = Number(rawMinutes);
      const minutes = Number.isFinite(parsed)
        ? Math.min(MAX_FOCUS_MINUTES, Math.max(MIN_FOCUS_MINUTES, Math.round(parsed)))
        : state.focusDurationMs / MINUTE_MS;
      state.focusDurationMs = minutes * MINUTE_MS;
      state.durationMs = state.focusDurationMs;
      state.remainingMs = state.durationMs;
      storage.writeFocusMinutes(minutes);
      view.clearNotice();
      view.announce(`Focus length set to ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`);
      refresh();
    }

    // The running flag makes this idempotent: a second call finds nothing to complete.
    function completeSession() {
      if (!state.running) return;
      stopLoop();
      const finished = state.session;
      if (finished === 'focus') {
        state.completed += 1;
        storage.writeCount(state.completed);
        if (window.addXP && window.XP_REWARDS) {
          window.addXP(window.XP_REWARDS.POMODORO);
        }
      }
      loadSession(SESSIONS[finished].next);
      const copy = COPY.completion[finished];
      view.showNotice(copy);
      notifier.show(copy.notificationTitle, copy.notificationBody);
      refresh();
    }

    /* Events */

    // Disabling the button that has focus would drop keyboard users to the page top.
    function runAction(action) {
      const active = document.activeElement;
      action();
      if (active instanceof HTMLButtonElement && root.contains(active) && active.disabled) {
        (state.running ? view.els.pause : view.els.start).focus();
      }
    }

    view.els.start.addEventListener('click', () => runAction(startTimer));
    view.els.pause.addEventListener('click', () => runAction(pauseTimer));
    view.els.reset.addEventListener('click', () => runAction(resetTimer));
    view.els.duration.addEventListener('change', (event) => setFocusDuration(event.currentTarget.value));
    view.els.duration.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        setFocusDuration(event.currentTarget.value);
        event.currentTarget.blur();
      }
    });
    view.els.durationDecrease.addEventListener('click', () => {
      setFocusDuration(state.focusDurationMs / MINUTE_MS - 1);
    });
    view.els.durationIncrease.addEventListener('click', () => {
      setFocusDuration(state.focusDurationMs / MINUTE_MS + 1);
    });

    // Timers are throttled in background tabs; catch up the moment the tab is visible again.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.running) tick();
    });

    loadSession('focus');
    refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

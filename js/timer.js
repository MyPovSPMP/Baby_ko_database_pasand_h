(() => {
  'use strict';

  /* ---------------------------------------------------------------- config */

  const STORAGE_KEY = 'pomodoroCount';
  const MINUTE_MS = 60 * 1000;
  const MAX_TICK_MS = 250;
  const BASE_TITLE = 'Pomodoro timer';
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const DEFAULT_FOCUS_MINUTES = 25;
  const MIN_FOCUS_MINUTES = 1;
  const MAX_FOCUS_MINUTES = 180;
  const BREAK_MINUTES = 5;
  const SET_SIZE = 4;            // pips shown in the footer
  const HOLD_DELAY_MS = 400;     // press-and-hold on the stepper buttons
  const HOLD_REPEAT_MS = 80;
  const CELEBRATE_MS = 1400;

  const SESSIONS = Object.freeze({
    focus: Object.freeze({
      label: 'Focus session',
      next: 'break',
      headline: { lead: 'Make space for', accent: 'deep work.' },
    }),
    break: Object.freeze({
      label: 'Break session',
      next: 'focus',
      headline: { lead: 'Step away and', accent: 'recharge.' },
    }),
  });

  const COPY = Object.freeze({
    caption: {
      idle: 'Ready to begin',
      running: 'Minutes remaining',
      paused: 'Paused',
    },
    description: {
      focus: {
        idle: (minutes) => `${formatMinutes(minutes)} on a single task. Press Start when you are ready.`,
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

  const formatMinutes = (minutes) => `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;

  // One tick per minute up to 30 minutes, then every 5 or 10 minutes so long sessions stay readable.
  const tickStepFor = (durationMs) => {
    const minutes = durationMs / MINUTE_MS;
    if (minutes <= 30) return MINUTE_MS;
    return (minutes <= 90 ? 5 : 10) * MINUTE_MS;
  };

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
    const $$ = (name) => Array.from(root.querySelectorAll(`[data-pomodoro="${name}"]`));
    const els = {
      status: $('status'),
      caption: $('caption'),
      headlineLead: $('headline-lead'),
      headlineAccent: $('headline-accent'),
      dial: $('dial'),
      progress: $('progress'),
      ticks: $('ticks'),
      description: $('description'),
      noticeTitle: $('notice-title'),
      noticeBody: $('notice-body'),
      announcer: $('announcer'),
      start: $('start'),
      pause: $('pause'),
      reset: $('reset'),
      count: $('count'),
      lengthInput: $('length-input'),
      decrease: $('decrease'),
      increase: $('increase'),
    };
    const digits = $$('digit');
    const presets = $$('preset');
    const pips = $$('pip');

    // Remembers what was last written so unchanged values never touch the DOM.
    const cache = new Map();
    const changed = (key, value) => {
      if (cache.get(key) === value) return false;
      cache.set(key, value);
      return true;
    };

    let ticks = [];
    let tickStep = MINUTE_MS;
    let celebrateId = null;

    // Ticks are placed where the progress arc reaches each step.
    function buildTicks(durationMs) {
      tickStep = tickStepFor(durationMs);
      const count = Math.floor(durationMs / tickStep);
      const center = 170;
      const inner = 152;
      const outer = 160;
      const fragment = document.createDocumentFragment();
      ticks = Array.from({ length: count }, (_, i) => {
        const angle = (((i + 1) * tickStep) / durationMs) * 2 * Math.PI - Math.PI / 2;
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
        const { headline } = SESSIONS[s.session];
        root.dataset.session = s.session;
        els.status.textContent = s.label;
        els.headlineLead.textContent = headline.lead;
        els.headlineAccent.textContent = headline.accent;
      }
      if (changed('tickLayout', `${s.session}:${s.durationMs}`)) {
        buildTicks(s.durationMs);
        cache.delete('elapsed');
      }
      if (changed('status', s.status)) {
        root.dataset.state = s.status;
        els.caption.textContent = COPY.caption[s.status];
      }

      if (changed('clock', clock)) digits.forEach((digit, i) => { digit.textContent = clock[i]; });

      const percent = Math.round(s.progress * 10000) / 100;
      if (changed('progress', percent)) {
        els.progress.setAttribute('stroke-dasharray', `${percent} 100`);
        els.progress.setAttribute('visibility', percent > 0 ? 'visible' : 'hidden');
      }

      const elapsedTicks = Math.min(ticks.length, Math.floor((s.durationMs - s.remainingMs) / tickStep));
      if (changed('elapsed', elapsedTicks)) {
        ticks.forEach((tick, i) => tick.classList.toggle('pomodoro-timer__tick--elapsed', i < elapsedTicks));
      }

      const entry = COPY.description[s.session][s.status];
      const description = typeof entry === 'function' ? entry(s.focusMinutes) : entry;
      if (changed('description', description)) els.description.textContent = description;

      const startLabel = s.status === 'paused' ? 'Resume' : 'Start';
      if (changed('startLabel', startLabel)) els.start.textContent = startLabel;
      if (changed('running', s.running)) {
        els.start.disabled = s.running;
        els.pause.disabled = !s.running;
      }
      const canReset = s.status !== 'idle';
      if (changed('canReset', canReset)) els.reset.disabled = !canReset;

      // Focus length controls are only available before a session starts
      const locked = s.status !== 'idle';
      if (changed('focusMinutes', s.focusMinutes)) {
        els.lengthInput.value = String(s.focusMinutes);
        presets.forEach((preset) => {
          preset.setAttribute('aria-pressed', String(Number(preset.dataset.minutes) === s.focusMinutes));
        });
      }
      if (changed('lengthState', `${locked}:${s.focusMinutes}`)) {
        els.lengthInput.disabled = locked;
        els.decrease.disabled = locked || s.focusMinutes <= MIN_FOCUS_MINUTES;
        els.increase.disabled = locked || s.focusMinutes >= MAX_FOCUS_MINUTES;
        presets.forEach((preset) => { preset.disabled = locked; });
      }

      if (changed('count', s.completed)) els.count.textContent = String(s.completed);
      const filled = s.completed === 0 ? 0 : ((s.completed - 1) % SET_SIZE) + 1;
      if (changed('pips', filled)) {
        pips.forEach((pip, i) => pip.classList.toggle('pomodoro-timer__pip--filled', i < filled));
      }

      const title = s.status === 'idle'
        ? `${BASE_TITLE} - ${s.label}`
        : `${clock.slice(0, 2)}:${clock.slice(2)} - ${s.label}`;
      if (changed('title', title)) document.title = title;
    }

    function showNotice({ title, body }) {
      els.noticeTitle.textContent = title;
      els.noticeBody.textContent = body;
      root.dataset.notice = 'true';
    }

    function clearNotice() {
      if (root.dataset.notice !== 'true') return;
      root.dataset.notice = 'false';
      els.noticeTitle.textContent = '';
      els.noticeBody.textContent = '';
    }

    function celebrate() {
      const className = 'pomodoro-timer--celebrating';
      clearTimeout(celebrateId);
      root.classList.remove(className);
      void root.offsetWidth; // restart the CSS animation if it is still playing
      root.classList.add(className);
      celebrateId = setTimeout(() => root.classList.remove(className), CELEBRATE_MS);
    }

    function announce(message) {
      els.announcer.textContent = message;
    }

    return { els, presets, render, showNotice, clearNotice, celebrate, announce };
  }

  /* ------------------------------------------------------------ controller */

  function init() {
    const root = document.querySelector('.pomodoro-timer');
    if (!root) return;

    const view = createView(root);

    const state = {
      session: 'focus',
      focusMinutes: DEFAULT_FOCUS_MINUTES, // chosen focus length; breaks stay at BREAK_MINUTES
      durationMs: 0,
      remainingMs: 0,   // authoritative while paused or idle
      running: false,
      endTime: null,    // timestamp the session finishes at, authoritative while running
      completed: storage.readCount(),
    };

    let timeoutId = null;
    let announceId = null;

    function loadSession(type) {
      state.session = type;
      state.durationMs = (type === 'focus' ? state.focusMinutes : BREAK_MINUTES) * MINUTE_MS;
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
        focusMinutes: state.focusMinutes,
        durationMs: state.durationMs,
        remainingMs,
        progress: 1 - remainingMs / state.durationMs,
        running: state.running,
        status,
        completed: state.completed,
      };
    }

    const refresh = () => view.render(snapshot());

    // Debounced so press-and-hold on the stepper does not flood screen readers.
    function announceSoon(message) {
      clearTimeout(announceId);
      announceId = setTimeout(() => view.announce(message), 500);
    }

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
      clearTimeout(announceId);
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

    // The running flag makes this idempotent: a second call finds nothing to complete.
    function completeSession() {
      if (!state.running) return;
      stopLoop();
      const finished = state.session;
      if (finished === 'focus') {
        state.completed += 1;
        storage.writeCount(state.completed);
      }
      loadSession(SESSIONS[finished].next);
      const copy = COPY.completion[finished];
      view.showNotice(copy);
      view.celebrate();
      notifier.show(copy.notificationTitle, copy.notificationBody);
      refresh();
    }

    // Only allowed before a session starts (or after a reset), so a running session is never altered.
    function setFocusMinutes(raw) {
      const input = view.els.lengthInput;
      if (snapshot().status !== 'idle') return;
      const text = String(raw).trim();
      const parsed = Math.round(Number(text));
      if (text === '' || !Number.isFinite(parsed)) {
        input.value = String(state.focusMinutes); // invalid entry: restore the current length
        return;
      }
      const minutes = Math.min(MAX_FOCUS_MINUTES, Math.max(MIN_FOCUS_MINUTES, parsed));
      state.focusMinutes = minutes;
      if (state.session === 'focus') loadSession('focus');
      input.value = String(minutes); // shows the clamped, whole-number value
      announceSoon(`Focus length set to ${formatMinutes(minutes)}.`);
      refresh();
    }

    const stepFocusMinutes = (delta) => setFocusMinutes(state.focusMinutes + delta);

    /* Events */

    // Disabling the button that has focus would drop keyboard users to the page top.
    function runAction(action) {
      const active = document.activeElement;
      action();
      if (active instanceof HTMLButtonElement && root.contains(active) && active.disabled) {
        (state.running ? view.els.pause : view.els.start).focus();
      }
    }

    // Single press steps by one minute; holding the button keeps stepping.
    function bindStepper(button, delta) {
      let holdTimer = null;
      let repeatTimer = null;
      const stop = () => {
        clearTimeout(holdTimer);
        clearInterval(repeatTimer);
        holdTimer = null;
        repeatTimer = null;
      };
      button.addEventListener('pointerdown', (event) => {
        if (event.button !== 0 || button.disabled) return;
        stepFocusMinutes(delta);
        holdTimer = setTimeout(() => {
          repeatTimer = setInterval(() => {
            if (button.disabled) stop();
            else stepFocusMinutes(delta);
          }, HOLD_REPEAT_MS);
        }, HOLD_DELAY_MS);
      });
      ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((type) => button.addEventListener(type, stop));
      // Pointer clicks are handled above; a click with detail 0 comes from the keyboard.
      button.addEventListener('click', (event) => {
        if (event.detail === 0) stepFocusMinutes(delta);
      });
    }

    view.els.start.addEventListener('click', () => runAction(startTimer));
    view.els.pause.addEventListener('click', () => runAction(pauseTimer));
    view.els.reset.addEventListener('click', () => runAction(resetTimer));

    // Clicking the dial is a shortcut for Start / Pause (the buttons remain the accessible path).
    view.els.dial.addEventListener('click', () => runAction(state.running ? pauseTimer : startTimer));

    bindStepper(view.els.decrease, -1);
    bindStepper(view.els.increase, 1);
    view.presets.forEach((preset) => {
      preset.addEventListener('click', () => setFocusMinutes(preset.dataset.minutes));
    });
    view.els.lengthInput.addEventListener('change', (event) => setFocusMinutes(event.target.value));
    view.els.lengthInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') setFocusMinutes(event.target.value);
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

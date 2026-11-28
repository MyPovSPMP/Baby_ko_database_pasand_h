// storage.js - localStorage access layer for StudentHub Task Manager

const STORAGE_KEY = 'tasks';

/**
 * Reads all tasks from localStorage.
 * @returns {Array<{id: string, text: string, completed: boolean, createdAt: number}>}
 */
function loadTasks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to parse tasks from localStorage:', err);
    return [];
  }
}

/**
 * Persists the full tasks array to localStorage.
 * @param {Array} tasks
 */
function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

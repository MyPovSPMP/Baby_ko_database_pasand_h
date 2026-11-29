// tasks.js - UI logic for StudentHub Task Manager

let tasks = loadTasks();

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const pendingList = document.getElementById('pending-list');
const completedList = document.getElementById('completed-list');
const pendingCount = document.getElementById('pending-count');
const completedCount = document.getElementById('completed-count');
const emptyPending = document.getElementById('empty-pending');
const emptyCompleted = document.getElementById('empty-completed');

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function addTask(text) {
  tasks.push({
    id: generateId(),
    text: text,
    completed: false,
    createdAt: Date.now(),
  });
  saveTasks(tasks);
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks(tasks);
  render();
}

function toggleComplete(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks(tasks);
    if (task.completed && window.addXP && window.XP_REWARDS) {
      window.addXP(window.XP_REWARDS.TASK);
    }
    render();
  }
}

function editTask(id, newText) {
  const task = tasks.find((t) => t.id === id);
  if (task && newText.trim()) {
    task.text = newText.trim();
    saveTasks(tasks);
    render();
  }
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'task-item' + (task.completed ? ' task-item--completed' : '');
  li.dataset.id = task.id;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.addEventListener('change', () => toggleComplete(task.id));

  const textSpan = document.createElement('span');
  textSpan.className = 'task-text';
  textSpan.textContent = task.text;

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'task-edit-input';
  editInput.value = task.text;
  editInput.hidden = true;

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'btn btn-edit';
  editBtn.textContent = 'Edit';

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-delete';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', () => deleteTask(task.id));

  editBtn.addEventListener('click', () => {
    const isEditing = !editInput.hidden;
    if (!isEditing) {
      textSpan.hidden = true;
      editInput.hidden = false;
      editInput.focus();
      editInput.select();
      editBtn.textContent = 'Save';
    } else {
      editTask(task.id, editInput.value);
    }
  });

  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      editTask(task.id, editInput.value);
    } else if (e.key === 'Escape') {
      render();
    }
  });

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  li.appendChild(checkbox);
  li.appendChild(textSpan);
  li.appendChild(editInput);
  li.appendChild(actions);

  return li;
}

function render() {
  pendingList.innerHTML = '';
  completedList.innerHTML = '';

  const pending = tasks.filter((t) => !t.completed);
  const completed = tasks.filter((t) => t.completed);

  pending.forEach((task) => pendingList.appendChild(createTaskElement(task)));
  completed.forEach((task) => completedList.appendChild(createTaskElement(task)));

  pendingCount.textContent = pending.length;
  completedCount.textContent = completed.length;

  emptyPending.hidden = pending.length !== 0;
  emptyCompleted.hidden = completed.length !== 0;
}

taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  addTask(text);
  taskInput.value = '';
  taskInput.focus();
});

render();

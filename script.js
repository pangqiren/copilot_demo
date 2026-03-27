const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const themeToggle = document.getElementById('theme-toggle');
const themeLabel = document.getElementById('theme-label');
const STORAGE_KEY = 'todos-v1';
const THEME_KEY = 'theme';
const DARK_CLASS = 'dark-theme';

let todos = [];

function getStoredTheme() {
  return localStorage.getItem(THEME_KEY);
}

function getPreferredTheme() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle(DARK_CLASS, isDark);
  if (themeToggle) themeToggle.checked = isDark;
  if (themeLabel) themeLabel.textContent = isDark ? 'Dark mode' : 'Light mode';
}

function setTheme(theme) {
  applyTheme(theme);
  localStorage.setItem(THEME_KEY, theme);
}

function initTheme() {
  const savedTheme = getStoredTheme();
  const theme = savedTheme || getPreferredTheme();
  applyTheme(theme);
  if (themeToggle) {
    themeToggle.addEventListener('change', () => {
      setTheme(themeToggle.checked ? 'dark' : 'light');
    });
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    todos = raw ? JSON.parse(raw) : [];
    // normalize older entries that may lack `completed`
    todos = todos.map(t => ({ ...t, completed: !!t.completed }));
  } catch (e) {
    todos = [];
  }
}

function render() {
  list.innerHTML = '';
  if (todos.length === 0) {
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.textContent = 'No todos yet. Add one above.';
    list.appendChild(li);
    return;
  }

  todos.forEach(todo => {
    const li = document.createElement('li');
    li.className = 'todo-item';
    if (todo.completed) li.classList.add('completed');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'toggle-checkbox';
    checkbox.checked = !!todo.completed;
    checkbox.dataset.id = todo.id;
    checkbox.setAttribute('aria-label', 'Mark todo completed');

    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;

    const btn = document.createElement('button');
    btn.className = 'delete-btn';
    btn.setAttribute('aria-label', 'Delete todo');
    btn.dataset.id = todo.id;
    btn.innerHTML = '🗑️';

    // layout: checkbox, text, delete
    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(btn);
    list.appendChild(li);
  });
}

function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;
  todos.unshift({ id: Date.now().toString(), text: trimmed, completed: false });
  save();
  render();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

function toggleTodo(id, completed) {
  todos = todos.map(t => t.id === id ? { ...t, completed } : t);
  save();
  render();
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  addTodo(input.value);
  input.value = '';
  input.focus();
});

list.addEventListener('click', (e) => {
  const btn = e.target.closest('.delete-btn');
  if (!btn) return;
  const id = btn.dataset.id;
  if (id) deleteTodo(id);
});

list.addEventListener('change', (e) => {
  const cb = e.target.closest('.toggle-checkbox');
  if (!cb) return;
  const id = cb.dataset.id;
  if (id) toggleTodo(id, cb.checked);
});

// initialize
initTheme();
load();
render();

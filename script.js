// Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const selectAllCheckbox = document.getElementById('select-all');
const completeSelectedBtn = document.getElementById('complete-selected');
const deleteSelectedBtn = document.getElementById('delete-selected');
const listSelect = document.getElementById('list-select');
const newListBtn = document.getElementById('new-list-btn');
const deleteListBtn = document.getElementById('delete-list-btn');

// Data: multiple lists stored in localStorage under key 'todoLists'
// Structure example:
// {
//   "default": [ {text: 'task1', completed: false}, ... ],
//   "work": [...]
// }
let todoLists = JSON.parse(localStorage.getItem('todoLists')) || {};
let currentListName = localStorage.getItem('currentListName') || 'default';

// Initialize default list if not exist
if (!todoLists[currentListName]) {
  todoLists[currentListName] = [];
}

// Save all lists to localStorage
function saveAll() {
  localStorage.setItem('todoLists', JSON.stringify(todoLists));
  localStorage.setItem('currentListName', currentListName);
}

// Save current list only (for convenience)
function saveCurrent() {
  saveAll();
}

// Load list names into the <select>
function populateListSelector() {
  listSelect.innerHTML = '';
  Object.keys(todoLists).forEach(listName => {
    const option = document.createElement('option');
    option.value = listName;
    option.textContent = listName;
    if (listName === currentListName) option.selected = true;
    listSelect.appendChild(option);
  });
}

// Render tasks of current list
function renderTasks() {
  const tasks = todoLists[currentListName];
  todoList.innerHTML = '';
  selectAllCheckbox.checked = false;

  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.className = task.completed ? 'completed' : '';

    // Checkbox for selection
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'select-task';
    checkbox.dataset.index = index;

    // Text span (no editable)
    const span = document.createElement('span');
    span.textContent = task.text;
    span.className = 'todo-text';

    // Toggle completed by clicking text
    span.addEventListener('click', () => {
      task.completed = !task.completed;
      saveCurrent();
      renderTasks();
    });

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.className = 'delete-btn';
    deleteBtn.addEventListener('click', () => {
      tasks.splice(index, 1);
      saveCurrent();
      renderTasks();
    });

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);

    todoList.appendChild(li);
  });
}

// Check if task is duplicate, excluding optional index (for edits)
function isDuplicate(text, excludeIndex = -1) {
  const tasks = todoLists[currentListName];
  return tasks.some((task, i) => task.text.toLowerCase() === text.toLowerCase() && i !== excludeIndex);
}

// Handle form submit
todoForm.addEventListener('submit', e => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (text === '') return alert('Please enter a task.');
  if (isDuplicate(text)) return alert('Task already exists.');
  todoLists[currentListName].push({ text, completed: false });
  saveCurrent();
  renderTasks();
  todoInput.value = '';
  todoInput.focus();
});

// Select all checkbox
selectAllCheckbox.addEventListener('change', e => {
  const checkboxes = document.querySelectorAll('.select-task');
  checkboxes.forEach(cb => (cb.checked = e.target.checked));
});

// Delete selected tasks
deleteSelectedBtn.addEventListener('click', () => {
  const tasks = todoLists[currentListName];
  const checkboxes = document.querySelectorAll('.select-task:checked');
  if (checkboxes.length === 0) return alert('No tasks selected.');

  // Remove from last to first to avoid index issues
  const indexes = Array.from(checkboxes).map(cb => parseInt(cb.dataset.index)).sort((a,b) => b - a);
  indexes.forEach(i => tasks.splice(i, 1));
  saveCurrent();
  renderTasks();
});

// Mark selected tasks as completed
completeSelectedBtn.addEventListener('click', () => {
  const tasks = todoLists[currentListName];
  const checkboxes = document.querySelectorAll('.select-task:checked');
  if (checkboxes.length === 0) return alert('No tasks selected.');

  checkboxes.forEach(cb => {
    const i = parseInt(cb.dataset.index);
    tasks[i].completed = true;
  });
  saveCurrent();
  renderTasks();
});

// Change current list
listSelect.addEventListener('change', e => {
  currentListName = e.target.value;
  if (!todoLists[currentListName]) todoLists[currentListName] = [];
  saveAll();
  renderTasks();
});

// Create new list
newListBtn.addEventListener('click', () => {
  const newName = prompt('Enter new list name:').trim();
  if (!newName) return alert('List name cannot be empty.');
  if (todoLists[newName]) return alert('List already exists.');
  todoLists[newName] = [];
  currentListName = newName;
  saveAll();
  populateListSelector();
  renderTasks();
});

// Delete current list
deleteListBtn.addEventListener('click', () => {
  if (currentListName === 'default') return alert('Cannot delete the default list.');
  if (confirm(`Are you sure you want to delete the list "${currentListName}"? This action cannot be undone.`)) {
    delete todoLists[currentListName];
    currentListName = 'default';
    saveAll();
    populateListSelector();
    renderTasks();
  }
});

// Initialize
populateListSelector();
renderTasks();

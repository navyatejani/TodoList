const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const filters = document.querySelectorAll('.filters button[data-filter]');
const darkModeToggle = document.getElementById('dark-mode-toggle');

let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// Load dark mode preference
if(localStorage.getItem('darkMode') === 'enabled'){
  document.body.classList.add('dark-mode');
  darkModeToggle.textContent = '☀️ Light Mode';
}

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function renderTodos() {
  todoList.innerHTML = '';

  let filteredTodos = todos;
  if(currentFilter === 'active'){
    filteredTodos = todos.filter(todo => !todo.completed);
  } else if(currentFilter === 'completed'){
    filteredTodos = todos.filter(todo => todo.completed);
  }

  filteredTodos.forEach((todo, index) => {
    const li = document.createElement('li');
    li.className = todo.completed ? 'completed' : '';

    // Task text or editing input
    const taskSpan = document.createElement('span');
    taskSpan.className = 'task-text';
    taskSpan.textContent = todo.text;
    taskSpan.title = 'Click to toggle complete, double-click to edit';
    taskSpan.onclick = () => toggleComplete(index);
    taskSpan.ondblclick = () => editTask(li, index);

    li.appendChild(taskSpan);

    // Actions (delete)
    const actions = document.createElement('div');
    actions.className = 'actions';

    const delBtn = document.createElement('button');
    delBtn.innerHTML = '🗑️';
    delBtn.title = 'Delete task';
    delBtn.onclick = () => deleteTask(index);

    actions.appendChild(delBtn);
    li.appendChild(actions);

    todoList.appendChild(li);
  });
}

function toggleComplete(index) {
  todos[index].completed = !todos[index].completed;
  saveTodos();
  renderTodos();
}

function deleteTask(index) {
  todos.splice(index, 1);
  saveTodos();
  renderTodos();
}

function editTask(li, index) {
  const oldText = todos[index].text;

  // Replace task text span with input
  const input = document.createElement('input');
  input.type = 'text';
  input.value = oldText;
  input.className = 'edit-input';

  // Replace span with input field
  li.replaceChild(input, li.firstChild);
  input.focus();

  // Save edit on Enter or blur
  input.onkeydown = e => {
    if(e.key === 'Enter'){
      saveEdit();
    } else if(e.key === 'Escape') {
      cancelEdit();
    }
  };
  input.onblur = saveEdit;

  function saveEdit(){
    const newText = input.value.trim();
    if(newText){
      todos[index].text = newText;
      saveTodos();
      renderTodos();
    } else {
      cancelEdit();
    }
  }

  function cancelEdit(){
    renderTodos();
  }
}

todoForm.addEventListener('submit', e => {
  e.preventDefault();
  const newTask = todoInput.value.trim();
  if(newTask){
    todos.push({ text: newTask, completed: false });
    saveTodos();
    renderTodos();
    todoInput.value = '';
  }
});

filters.forEach(btn => {
  btn.addEventListener('click', () => {
    filters.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.getAttribute('data-filter');
    renderTodos();
  });
});

darkModeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  if (document.body.classList.contains('dark-mode')) {
    localStorage.setItem('theme', 'dark');
  } else {
    localStorage.setItem('theme', 'light');
  }
});
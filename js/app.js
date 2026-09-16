const STORAGE_KEY = "tasks";

const PRIORITY_LABELS = {
  basse: "Basse",
  moyenne: "Moyenne",
  haute: "Haute",
};

const STATUS_LABELS = {
  "a-faire": "À faire",
  "en-cours": "En cours",
  "termine": "Terminé",
};

const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const priorityInput = document.getElementById("task-priority");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

let tasks = loadTasks();

function addTask(title, priority) {
  tasks.push({
    id: crypto.randomUUID(),
    title,
    priority,
    status: "a-faire",
  });
  saveTasks(tasks);
  render();
}

function updateStatus(id, status) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.status = status;
    saveTasks(tasks);
    render();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks(tasks);
  render();
}

function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = `task-item status-${task.status}`;

  const titleSpan = document.createElement("span");
  titleSpan.className = "task-title";
  titleSpan.textContent = task.title;

  const priorityBadge = document.createElement("span");
  priorityBadge.className = `priority-badge priority-${task.priority}`;
  priorityBadge.textContent = PRIORITY_LABELS[task.priority];

  const statusSelect = document.createElement("select");
  statusSelect.className = "status-select";
  for (const [value, label] of Object.entries(STATUS_LABELS)) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    if (value === task.status) option.selected = true;
    statusSelect.appendChild(option);
  }
  statusSelect.addEventListener("change", () => updateStatus(task.id, statusSelect.value));

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "Supprimer";
  deleteBtn.type = "button";
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  li.append(titleSpan, priorityBadge, statusSelect, deleteBtn);
  return li;
}

function render() {
  taskList.innerHTML = "";
  emptyMessage.hidden = tasks.length > 0;
  for (const task of tasks) {
    taskList.appendChild(createTaskElement(task));
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;
  addTask(title, priorityInput.value);
  form.reset();
  priorityInput.value = "moyenne";
  titleInput.focus();
});

render();

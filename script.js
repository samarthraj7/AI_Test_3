"use strict";

const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoList = document.querySelector("#todo-list");

const storageKey = "todo-list-tasks";
let tasks = loadTasks();

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(storageKey) || "[]");

    if (!Array.isArray(savedTasks)) {
      return [];
    }

    return savedTasks.filter(
      (task) =>
        task &&
        (typeof task.id === "string" || typeof task.id === "number") &&
        typeof task.text === "string" &&
        typeof task.completed === "boolean",
    );
  } catch {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch {
    // The list still works when storage is unavailable or full.
  }
}

function createTaskId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function renderTasks() {
  const fragment = document.createDocumentFragment();

  tasks.forEach((task) => {
    const item = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    const text = document.createElement("span");
    const deleteButton = document.createElement("button");

    item.dataset.taskId = String(task.id);
    item.classList.toggle("completed", task.completed);

    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.className = "todo-checkbox";
    checkbox.setAttribute(
      "aria-label",
      `${task.completed ? "Mark as incomplete" : "Mark as complete"}: ${task.text}`,
    );

    text.className = "todo-text";
    text.textContent = task.text;

    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);

    label.append(checkbox, text);
    item.append(label, deleteButton);
    fragment.append(item);
  });

  todoList.replaceChildren(fragment);
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = todoInput.value.trim();
  if (!text) {
    todoInput.focus();
    return;
  }

  tasks.push({ id: createTaskId(), text, completed: false });
  saveTasks();
  renderTasks();

  todoForm.reset();
  todoInput.focus();
});

todoList.addEventListener("change", (event) => {
  if (!event.target.matches(".todo-checkbox")) {
    return;
  }

  const item = event.target.closest("[data-task-id]");
  const task = tasks.find(({ id }) => String(id) === item?.dataset.taskId);

  if (task) {
    task.completed = event.target.checked;
    saveTasks();
    renderTasks();
  }
});

todoList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-button");
  if (!deleteButton || !todoList.contains(deleteButton)) {
    return;
  }

  const item = deleteButton.closest("[data-task-id]");
  tasks = tasks.filter(({ id }) => String(id) !== item?.dataset.taskId);
  saveTasks();
  renderTasks();
});

renderTasks();


// Hämta HTML-element
const taskInput = document.querySelector("#taskInput");
const addButton = document.querySelector("#addButton");
const taskList = document.querySelector("#taskList");
const taskCount = document.querySelector("#taskCount");

const clearCompleted = document.querySelector("#clearCompleted");
const darkModeButton = document.querySelector("#darkModeButton");
const date = document.querySelector("#date");

const progressText = document.querySelector("#progressText");
const progressFill = document.querySelector("#progressFill");
const progressCount = document.querySelector("#progressCount");
const progressBar = document.querySelector("#progressBar");

const filterButtons = document.querySelectorAll(".filter-btn");

const emptyState = document.querySelector("#emptyState");
const emptyTitle = document.querySelector("#emptyTitle");
const emptyMessage = document.querySelector("#emptyMessage");


// Hämta sparade uppgifter
let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("tasks"));

    if (Array.isArray(savedTasks)) {
        tasks = savedTasks.filter(task =>
            task &&
            typeof task.text === "string" &&
            typeof task.completed === "boolean"
        );
    }
} catch (error) {
    console.error("Could not load saved tasks:", error);
}

let currentFilter = "all";


// Visa dagens datum
const today = new Date();

date.textContent = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
});


// Spara uppgifter
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// Uppdatera antal uppgifter
function updateTaskCount() {
    const remaining = tasks.filter(task => !task.completed);
    taskCount.textContent = remaining.length;
}


// Uppdatera progressbaren
function updateProgress() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;

    let percentage = 0;

    if (totalTasks > 0) {
        percentage = Math.round(
            (completedTasks / totalTasks) * 100
        );
    }

    progressText.textContent = percentage + "%";
    progressFill.style.width = percentage + "%";

    progressCount.textContent =
        `${completedTasks} of ${totalTasks} tasks completed`;

    progressBar.setAttribute("aria-valuenow", percentage);
}


// Filtrera uppgifter
function getFilteredTasks() {
    if (currentFilter === "active") {
        return tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        return tasks.filter(task => task.completed);
    }

    return tasks;
}


// Visa meddelande när listan är tom
function updateEmptyState(visibleTasks) {
    if (visibleTasks.length > 0) {
        emptyState.hidden = true;
        return;
    }

    emptyState.hidden = false;

    if (currentFilter === "active") {
        emptyTitle.textContent = "No active tasks!";
        emptyMessage.textContent = "You're all caught up.";
    } else if (currentFilter === "completed") {
        emptyTitle.textContent = "No completed tasks yet!";
        emptyMessage.textContent = "Complete a task to see it here.";
    } else {
        emptyTitle.textContent = "No tasks yet!";
        emptyMessage.textContent = "Add your first task and get started.";
    }
}


// Skapa knappar
function createButton(className, symbol, label) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = className;
    button.textContent = symbol;
    button.setAttribute("aria-label", label);
    button.title = label;

    return button;
}


// Redigera uppgift direkt i listan
function editTask(index, li, taskText, buttons) {
    const originalText = tasks[index].text;

    const editInput = document.createElement("input");

    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = originalText;
    editInput.maxLength = 150;
    editInput.setAttribute("aria-label", "Edit task");

    const saveBtn = createButton("save-btn", "✓", "Save task");
    const cancelBtn = createButton("cancel-btn", "✕", "Cancel editing");

    li.replaceChild(editInput, taskText);
    buttons.replaceChildren(saveBtn, cancelBtn);

    editInput.focus();
    editInput.select();

    function saveEdit() {
        const newText = editInput.value.trim();

        if (newText === "") {
            editInput.focus();
            return;
        }

        tasks[index].text = newText;

        saveTasks();
        renderTasks();
    }

    function cancelEdit() {
        renderTasks();
    }

    saveBtn.addEventListener("click", saveEdit);
    cancelBtn.addEventListener("click", cancelEdit);

    editInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            saveEdit();
        }

        if (event.key === "Escape") {
            cancelEdit();
        }
    });
}


// Visa uppgifter
function renderTasks() {
    taskList.innerHTML = "";

    const visibleTasks = getFilteredTasks();

    visibleTasks.forEach(task => {
        const index = tasks.indexOf(task);

        const li = document.createElement("li");
        li.classList.add("task");

        if (task.completed) {
            li.classList.add("completed");
        }

        const taskText = document.createElement("span");
        taskText.classList.add("task-text");
        taskText.textContent = task.text;

        const buttons = document.createElement("div");
        buttons.classList.add("buttons");

        const completeBtn = createButton(
            "complete-btn",
            "✓",
            task.completed ? "Mark as active" : "Mark as completed"
        );

        const editBtn = createButton(
            "edit-btn",
            "✏️",
            "Edit task"
        );

        const deleteBtn = createButton(
            "delete-btn",
            "🗑️",
            "Delete task"
        );

        // Markera som färdig
        completeBtn.addEventListener("click", () => {
            tasks[index].completed = !tasks[index].completed;

            saveTasks();
            renderTasks();
        });

        // Redigera uppgift
        editBtn.addEventListener("click", () => {
            editTask(index, li, taskText, buttons);
        });

        // Ta bort uppgift
        deleteBtn.addEventListener("click", () => {
            tasks.splice(index, 1);

            saveTasks();
            renderTasks();
        });

        buttons.append(completeBtn, editBtn, deleteBtn);
        li.append(taskText, buttons);
        taskList.appendChild(li);
    });

    updateTaskCount();
    updateProgress();
    updateEmptyState(visibleTasks);

    const hasCompletedTasks = tasks.some(task => task.completed);
    clearCompleted.disabled = !hasCompletedTasks;
}


// Lägg till ny uppgift
function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        taskInput.focus();
        return;
    }

    tasks.push({
        text: text,
        completed: false
    });

    saveTasks();
    setFilter("all");

    taskInput.value = "";
    taskInput.focus();
}


// Byt filter
function setFilter(filter) {
    currentFilter = filter;

    filterButtons.forEach(button => {
        const isActive = button.dataset.filter === filter;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });

    renderTasks();
}


// Lägg till uppgift med knapp eller Enter
addButton.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        addTask();
    }
});


// Hantera filterknappar
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        setFilter(button.dataset.filter);
    });
});


// Radera färdiga uppgifter
clearCompleted.addEventListener("click", () => {
    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    renderTasks();
});


// Hantera dark mode
function updateThemeButton() {
    const isDark = document.body.classList.contains("dark-mode");

    darkModeButton.textContent = isDark ? "☀️" : "🌙";

    darkModeButton.setAttribute(
        "aria-pressed",
        String(isDark)
    );

    darkModeButton.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );
}

const savedTheme = localStorage.getItem("todo-theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
}

updateThemeButton();

darkModeButton.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem(
        "todo-theme",
        isDark ? "dark" : "light"
    );

    updateThemeButton();
});


// Starta appen
renderTasks();

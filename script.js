// HÄMTA HTML-ELEMENT //

const taskInput = document.querySelector("#taskInput");
const addButton = document.querySelector("#addButton");
const taskList = document.querySelector("#taskList");
const taskCount = document.querySelector("#taskCount");
const clearCompleted = document.querySelector("#clearCompleted");
const darkModeButton = document.querySelector("#darkModeButton");
const date = document.querySelector("#date");


// HÄMTA SPARAD DATA //

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];


// DATUM //


const today = new Date();

date.textContent = today.toLocaleDateString("sv-SE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
});


// SPARA //


function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// RÄKNARE //


function updateTaskCount() {

    const remaining = tasks.filter(task => !task.completed);

    taskCount.textContent = remaining.length;

}


// VISA ALLA UPPGIFTER //


function renderTasks() {

    taskList.innerHTML = "";

    tasks.forEach((task, index) => {

        const li = document.createElement("li");

        li.classList.add("task");

        if (task.completed) {
            li.classList.add("completed");
        }

        li.innerHTML = `
            <span>${task.text}</span>

            <div class="buttons">

                <button class="complete-btn">✓</button>

                <button class="edit-btn">✏️</button>

                <button class="delete-btn">🗑️</button>

            </div>
        `;

        // KLAR //
        li.querySelector(".complete-btn").addEventListener("click", () => {

            tasks[index].completed = !tasks[index].completed;

            saveTasks();

            renderTasks();

        });

        // REDIGERA //
        li.querySelector(".edit-btn").addEventListener("click", () => {

            const newText = prompt("Redigera uppgiften:", task.text);

            if (newText && newText.trim() !== "") {

                tasks[index].text = newText;

                saveTasks();

                renderTasks();

            }

        });

        // TA BORT //
        li.querySelector(".delete-btn").addEventListener("click", () => {

            tasks.splice(index, 1);

            saveTasks();

            renderTasks();

        });

        taskList.appendChild(li);

    });

    updateTaskCount();

}


// LÄGG TILL //


function addTask() {

    if (taskInput.value.trim() === "") return;

    tasks.push({

        text: taskInput.value,

        completed: false

    });

    saveTasks();

    renderTasks();

    taskInput.value = "";

}


// KNAPP //


addButton.addEventListener("click", addTask);


// ENTER //


taskInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        addTask();

    }

});


// RADERA KLARA //


clearCompleted.addEventListener("click", () => {

    tasks = tasks.filter(task => !task.completed);

    saveTasks();

    renderTasks();

});


// DARK MODE //


darkModeButton.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

});


// STARTA //


renderTasks();
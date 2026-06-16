// =========================
// DOM SELECTIONS
// =========================

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskCategory = document.getElementById("taskCategory");
const taskContainer = document.getElementById("taskContainer");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");

const clearAllBtn = document.getElementById("clearAll");

const themeToggle = document.getElementById("themeToggle");

const compareBtn = document.getElementById("compareBtn");
const propertyInput = document.getElementById("propertyInput");
const comparisonOutput = document.getElementById("comparisonOutput");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// =========================
// LOAD SAVED THEME
// =========================

const savedTheme = localStorage.getItem("theme") || "dark";

document.body.dataset.theme = savedTheme;
document.body.setAttribute("data-theme", savedTheme);

// =========================
// THEME TOGGLE
// Uses:
// classList
// dataset
// setAttribute
// =========================

themeToggle.addEventListener("click", () => {

    const currentTheme = document.body.dataset.theme;

    const newTheme =
        currentTheme === "dark"
            ? "light"
            : "dark";

    document.body.dataset.theme = newTheme;

    document.body.setAttribute(
        "data-theme",
        newTheme
    );

    document.body.classList.toggle("light-mode");

    localStorage.setItem(
        "theme",
        newTheme
    );
});

// =========================
// ATTRIBUTES VS PROPERTIES
// =========================

compareBtn.addEventListener("click", () => {

    // property
    const propertyValue =
        propertyInput.value;

    // attribute
    const attributeValue =
        propertyInput.getAttribute(
            "value"
        );

    comparisonOutput.innerHTML = `
        <p>
            <strong>input.value:</strong>
            ${propertyValue}
        </p>

        <p>
            <strong>
                input.getAttribute("value"):
            </strong>
            ${attributeValue}
        </p>
    `;

    /*
        input.value
        -> current value

        getAttribute("value")
        -> original HTML value
    */
});

// =========================
// CREATE TASK
// createElement()
// createTextNode()
// append()
// prepend()
// before()
// after()
// replaceWith()
// remove()
// =========================

taskForm.addEventListener(
    "submit",
    (e) => {

        e.preventDefault();

        const title =
            taskTitle.value.trim();

        if (!title) return;

        const task = {
            id: Date.now(),
            title,
            category:
                taskCategory.value,
            status: "pending"
        };

        tasks.push(task);

        saveTasks();

        renderTasks();

        taskForm.reset();
    }
);

// =========================
// RENDER TASKS
// DocumentFragment bonus
// =========================

function renderTasks() {

    taskContainer.innerHTML = "";

    const fragment =
        document.createDocumentFragment();

    let filteredTasks = [...tasks];

    // Search
    const searchTerm =
        searchInput.value.toLowerCase();

    if (searchTerm) {

        filteredTasks =
            filteredTasks.filter(
                (task) =>
                    task.title
                        .toLowerCase()
                        .includes(
                            searchTerm
                        )
            );
    }

    // Category filter
    if (
        filterCategory.value !==
        "All"
    ) {
        filteredTasks =
            filteredTasks.filter(
                (task) =>
                    task.category ===
                    filterCategory.value
            );
    }

    filteredTasks.forEach((task) => {

        const card =
            document.createElement(
                "div"
            );

        card.classList.add(
            "task-card"
        );

        if (
            task.status ===
            "completed"
        ) {
            card.classList.add(
                "completed"
            );
        }

        // Custom attributes
        card.setAttribute(
            "data-id",
            task.id
        );

        card.setAttribute(
            "data-status",
            task.status
        );

        card.setAttribute(
            "data-category",
            task.category
        );

        // dataset usage
        card.dataset.id = task.id;

        const title =
            document.createElement(
                "h3"
            );

        title.className =
            "task-title";

        const titleText =
            document.createTextNode(
                task.title
            );

        title.append(titleText);

        const category =
            document.createElement(
                "span"
            );

        category.className =
            "category";

        category.textContent =
            task.category;

        const actions =
            document.createElement(
                "div"
            );

        actions.className =
            "actions";

        actions.innerHTML = `
            <button class="edit-btn">
                Edit
            </button>

            <button class="complete-btn">
                Complete
            </button>

            <button class="delete-btn">
                Delete
            </button>
        `;

        // append()
        card.append(
            title,
            category,
            actions
        );

        // prepend()
        const idTag =
            document.createElement(
                "small"
            );

        idTag.textContent =
            `ID: ${task.id}`;

        card.prepend(idTag);

        fragment.appendChild(card);
    });

    taskContainer.appendChild(
        fragment
    );

    updateCounters();
}

// =========================
// EVENT DELEGATION
// Single listener
// =========================

taskContainer.addEventListener(
    "click",
    (e) => {

        const card =
            e.target.closest(
                ".task-card"
            );

        if (!card) return;

        const id =
            Number(
                card.dataset.id
            );

        const task =
            tasks.find(
                (t) => t.id === id
            );

        // DELETE
        if (
            e.target.classList.contains(
                "delete-btn"
            )
        ) {

            // hasAttribute()
            if (
                card.hasAttribute(
                    "data-id"
                )
            ) {

                tasks =
                    tasks.filter(
                        (t) =>
                            t.id !== id
                    );

                // remove()
                card.remove();

                saveTasks();

                renderTasks();
            }
        }

        // COMPLETE
        if (
            e.target.classList.contains(
                "complete-btn"
            )
        ) {

            task.status =
                task.status ===
                "completed"
                    ? "pending"
                    : "completed";

            saveTasks();

            renderTasks();
        }

        // EDIT
        if (
            e.target.classList.contains(
                "edit-btn"
            )
        ) {

            const newTitle =
                prompt(
                    "Edit task",
                    task.title
                );

            if (
                newTitle &&
                newTitle.trim()
            ) {

                task.title =
                    newTitle.trim();

                saveTasks();

                renderTasks();
            }
        }
    }
);

// =========================
// SEARCH
// =========================

searchInput.addEventListener(
    "input",
    renderTasks
);

// =========================
// FILTER
// =========================

filterCategory.addEventListener(
    "change",
    renderTasks
);

// =========================
// CLEAR ALL
// =========================

clearAllBtn.addEventListener(
    "click",
    () => {

        if (
            confirm(
                "Delete all tasks?"
            )
        ) {

            tasks = [];

            localStorage.removeItem(
                "tasks"
            );

            renderTasks();
        }
    }
);

// =========================
// COUNTERS
// =========================

function updateCounters() {

    totalTasks.textContent =
        tasks.length;

    const completed =
        tasks.filter(
            (task) =>
                task.status ===
                "completed"
        ).length;

    completedTasks.textContent =
        completed;

    pendingTasks.textContent =
        tasks.length -
        completed;
}

// =========================
// LOCAL STORAGE
// =========================

function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );
}

// =========================
// ATTRIBUTE METHODS DEMO
// =========================

function attributeDemo() {

    const firstTask =
        document.querySelector(
            ".task-card"
        );

    if (!firstTask) return;

    console.log(
        firstTask.getAttribute(
            "data-status"
        )
    );

    console.log(
        firstTask.hasAttribute(
            "data-id"
        )
    );

    // removeAttribute demo
    // firstTask.removeAttribute(
    //     "data-category"
    // );
}

// =========================
// EVENT PROPAGATION
// Bubbling & Capturing
// =========================

const grandparent =
    document.getElementById(
        "grandparent"
    );

const parent =
    document.getElementById(
        "parent"
    );

const child =
    document.getElementById(
        "childBtn"
    );

// CAPTURING
grandparent.addEventListener(
    "click",
    () => {
        console.log(
            "Grandparent Capture"
        );
    },
    true
);

parent.addEventListener(
    "click",
    () => {
        console.log(
            "Parent Capture"
        );
    },
    true
);

child.addEventListener(
    "click",
    () => {
        console.log(
            "Child Capture"
        );
    },
    true
);

// BUBBLING
grandparent.addEventListener(
    "click",
    () => {
        console.log(
            "Grandparent Bubble"
        );
    }
);

parent.addEventListener(
    "click",
    () => {
        console.log(
            "Parent Bubble"
        );
    }
);

child.addEventListener(
    "click",
    () => {
        console.log(
            "Child Bubble"
        );
    }
);

/*
Event Capturing order:

Grandparent
Parent
Child

Event Bubbling order:

Child
Parent
Grandparent
*/

// =========================
// DEMONSTRATE DOM METHODS
// =========================

function demoDOMMethods() {

    const div1 =
        document.createElement(
            "div"
        );

    const div2 =
        document.createElement(
            "div"
        );

    div1.textContent = "A";
    div2.textContent = "B";

    document.body.append(div1);

    // before()
    div1.before(div2);

    // after()
    div2.after(
        document.createTextNode(
            "After Node"
        )
    );

    // replaceWith()
    const replacement =
        document.createElement(
            "p"
        );

    replacement.textContent =
        "Replacement";

    // Uncomment to test
    // div1.replaceWith(
    //     replacement
    // );
}

// =========================
// INITIAL LOAD
// =========================

renderTasks();

setTimeout(
    attributeDemo,
    1000
);
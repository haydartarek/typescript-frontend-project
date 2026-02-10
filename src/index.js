"use strict";
var Priority;
(function (Priority) {
    Priority["LOW"] = "low";
    Priority["MEDIUM"] = "medium";
    Priority["HIGH"] = "high";
})(Priority || (Priority = {}));
class TaskManager {
    constructor() {
        this.tasks = [];
        this.taskInput = document.getElementById("task-input");
        this.taskList = document.getElementById("task-list");
        this.addButton = document.getElementById("add-button");
        this.clearButton = document.getElementById("clear-button");
        this.prioritySelect = document.getElementById("priority-select");
        this.filterSelect = document.getElementById("filter-select");
        this.statsContainer = document.getElementById("stats");
        this.searchInput = document.getElementById("search-input");
        this.loadTasks();
        this.initEventListeners();
        this.renderTasks();
        this.updateStats();
    }
    initEventListeners() {
        this.addButton.addEventListener("click", () => this.addTask());
        this.taskInput.addEventListener("keypress", (event) => {
            if (event.key === "Enter") {
                this.addTask();
            }
        });
        this.clearButton.addEventListener("click", () => this.clearAllTasks());
        this.filterSelect.addEventListener("change", () => this.renderTasks());
        this.searchInput.addEventListener("input", () => this.renderTasks());
    }
    generateId() {
        return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    addTask() {
        const taskText = this.taskInput.value.trim();
        if (taskText === "") {
            this.showNotification("Voer alstublieft een taakomschrijving in!", "error");
            return;
        }
        const newTask = {
            id: this.generateId(),
            text: taskText,
            completed: false,
            priority: this.prioritySelect.value,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        this.tasks.push(newTask);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.taskInput.value = "";
        this.taskInput.focus();
        this.showNotification("Taak succesvol toegevoegd!", "success");
    }
    deleteTask(id) {
        const index = this.tasks.findIndex(task => task.id === id);
        if (index !== -1) {
            this.tasks.splice(index, 1);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showNotification("Taak verwijderd!", "success");
        }
    }
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            task.updatedAt = new Date();
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }
    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            const newText = prompt("Taak bijwerken:", task.text);
            if (newText !== null && newText.trim() !== "") {
                task.text = newText.trim();
                task.updatedAt = new Date();
                this.saveTasks();
                this.renderTasks();
                this.showNotification("Taak bijgewerkt!", "success");
            }
        }
    }
    changePriority(id, newPriority) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.priority = newPriority;
            task.updatedAt = new Date();
            this.saveTasks();
            this.renderTasks();
        }
    }
    clearAllTasks() {
        if (this.tasks.length === 0) {
            this.showNotification("Er zijn geen taken om te verwijderen!", "error");
            return;
        }
        if (confirm("Weet u zeker dat u alle taken wilt verwijderen?")) {
            this.tasks = [];
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showNotification("Alle taken verwijderd!", "success");
        }
    }
    getFilteredTasks() {
        const filterValue = this.filterSelect.value;
        const searchValue = this.searchInput.value.toLowerCase().trim();
        let filtered = this.tasks;
        if (filterValue === "completed") {
            filtered = filtered.filter(task => task.completed);
        }
        else if (filterValue === "pending") {
            filtered = filtered.filter(task => !task.completed);
        }
        else if (filterValue === "high") {
            filtered = filtered.filter(task => task.priority === Priority.HIGH);
        }
        else if (filterValue === "medium") {
            filtered = filtered.filter(task => task.priority === Priority.MEDIUM);
        }
        else if (filterValue === "low") {
            filtered = filtered.filter(task => task.priority === Priority.LOW);
        }
        if (searchValue !== "") {
            filtered = filtered.filter(task => task.text.toLowerCase().includes(searchValue));
        }
        return filtered;
    }
    renderTasks() {
        this.taskList.innerHTML = "";
        const filteredTasks = this.getFilteredTasks();
        if (filteredTasks.length === 0) {
            const emptyMessage = document.createElement("li");
            emptyMessage.className = "empty-message";
            emptyMessage.textContent = "Geen taken om weer te geven";
            this.taskList.appendChild(emptyMessage);
            return;
        }
        filteredTasks.forEach(task => {
            const listItem = this.createTaskElement(task);
            this.taskList.appendChild(listItem);
        });
    }
    createTaskElement(task) {
        const listItem = document.createElement("li");
        listItem.className = `task-item ${task.completed ? "completed" : ""} priority-${task.priority}`;
        listItem.dataset.taskId = task.id;
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.className = "task-checkbox";
        checkbox.addEventListener("change", () => this.toggleTask(task.id));
        const taskText = document.createElement("span");
        taskText.className = "task-text";
        taskText.textContent = task.text;
        const priorityBadge = document.createElement("span");
        priorityBadge.className = `priority-badge priority-${task.priority}`;
        priorityBadge.textContent = this.getPriorityText(task.priority);
        const buttonContainer = document.createElement("div");
        buttonContainer.className = "task-buttons";
        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.innerHTML = "✏️";
        editButton.title = "Bewerken";
        editButton.addEventListener("click", () => this.editTask(task.id));
        const prioritySelect = document.createElement("select");
        prioritySelect.className = "task-priority-select";
        prioritySelect.innerHTML = `
            <option value="${Priority.LOW}" ${task.priority === Priority.LOW ? "selected" : ""}>Laag</option>
            <option value="${Priority.MEDIUM}" ${task.priority === Priority.MEDIUM ? "selected" : ""}>Gemiddeld</option>
            <option value="${Priority.HIGH}" ${task.priority === Priority.HIGH ? "selected" : ""}>Hoog</option>
        `;
        prioritySelect.addEventListener("change", (e) => {
            this.changePriority(task.id, e.target.value);
        });
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.innerHTML = "🗑️";
        deleteButton.title = "Verwijderen";
        deleteButton.addEventListener("click", () => this.deleteTask(task.id));
        buttonContainer.appendChild(editButton);
        buttonContainer.appendChild(prioritySelect);
        buttonContainer.appendChild(deleteButton);
        listItem.appendChild(checkbox);
        listItem.appendChild(taskText);
        listItem.appendChild(priorityBadge);
        listItem.appendChild(buttonContainer);
        return listItem;
    }
    getPriorityText(priority) {
        switch (priority) {
            case Priority.LOW:
                return "Laag";
            case Priority.MEDIUM:
                return "Gemiddeld";
            case Priority.HIGH:
                return "Hoog";
            default:
                return "Onbekend";
        }
    }
    updateStats() {
        const stats = {
            total: this.tasks.length,
            completed: this.tasks.filter(t => t.completed).length,
            pending: this.tasks.filter(t => !t.completed).length
        };
        this.statsContainer.innerHTML = `
            <div class="stat-item">
                <span class="stat-label">Totaal:</span>
                <span class="stat-value">${stats.total}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">Voltooid:</span>
                <span class="stat-value completed">${stats.completed}</span>
            </div>
            <div class="stat-item">
                <span class="stat-label">In behandeling:</span>
                <span class="stat-value pending">${stats.pending}</span>
            </div>
        `;
    }
    showNotification(message, type) {
        const notification = document.createElement("div");
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.classList.add("fade-out");
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    saveTasks() {
        try {
            const tasksJson = JSON.stringify(this.tasks);
            localStorage.setItem("tasks", tasksJson);
        }
        catch (error) {
            console.error("Fout bij opslaan van taken:", error);
            this.showNotification("Opslaan van taken mislukt!", "error");
        }
    }
    loadTasks() {
        try {
            const tasksJson = localStorage.getItem("tasks");
            if (tasksJson) {
                const parsed = JSON.parse(tasksJson);
                this.tasks = parsed.map((task) => ({
                    ...task,
                    createdAt: new Date(task.createdAt),
                    updatedAt: new Date(task.updatedAt)
                }));
            }
        }
        catch (error) {
            console.error("Fout bij laden van taken:", error);
            this.tasks = [];
        }
    }
}
document.addEventListener("DOMContentLoaded", () => {
    new TaskManager();
});
//# sourceMappingURL=index.js.map
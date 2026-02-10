// ============================
// Type definities en Interfaces
// ============================

/**
 * Definitie van prioriteitsniveau voor taken
 */
enum Priority {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high"
}

/**
 * Taak interface - definieert de basisstructuur van elke taak
 */
interface Task {
    id: string;
    text: string;
    completed: boolean;
    priority: Priority;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Taakstatistieken interface
 */
interface TaskStats {
    total: number;
    completed: number;
    pending: number;
}

// ============================
// TaskManager klasse
// ============================

class TaskManager {
    private tasks: Task[] = [];
    private taskInput: HTMLInputElement;
    private taskList: HTMLUListElement;
    private addButton: HTMLButtonElement;
    private clearButton: HTMLButtonElement;
    private prioritySelect: HTMLSelectElement;
    private filterSelect: HTMLSelectElement;
    private statsContainer: HTMLDivElement;
    private searchInput: HTMLInputElement;

    constructor() {
        // HTML-elementen ophalen
        this.taskInput = document.getElementById("task-input") as HTMLInputElement;
        this.taskList = document.getElementById("task-list") as HTMLUListElement;
        this.addButton = document.getElementById("add-button") as HTMLButtonElement;
        this.clearButton = document.getElementById("clear-button") as HTMLButtonElement;
        this.prioritySelect = document.getElementById("priority-select") as HTMLSelectElement;
        this.filterSelect = document.getElementById("filter-select") as HTMLSelectElement;
        this.statsContainer = document.getElementById("stats") as HTMLDivElement;
        this.searchInput = document.getElementById("search-input") as HTMLInputElement;

        // Taken laden uit Local Storage
        this.loadTasks();
        
        // Event Listeners initialiseren
        this.initEventListeners();
        
        // Taken weergeven
        this.renderTasks();
        
        // Statistieken bijwerken
        this.updateStats();
    }

    /**
     * Alle event listeners initialiseren
     */
    private initEventListeners(): void {
        // Nieuwe taak toevoegen
        this.addButton.addEventListener("click", () => this.addTask());

        // Taak toevoegen door op Enter te drukken
        this.taskInput.addEventListener("keypress", (event: KeyboardEvent) => {
            if (event.key === "Enter") {
                this.addTask();
            }
        });

        // Alle taken verwijderen
        this.clearButton.addEventListener("click", () => this.clearAllTasks());

        // Taken filteren
        this.filterSelect.addEventListener("change", () => this.renderTasks());

        // Zoeken in taken
        this.searchInput.addEventListener("input", () => this.renderTasks());
    }

    /**
     * Unieke ID genereren voor taak
     */
    private generateId(): string {
        return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Nieuwe taak toevoegen
     */
    private addTask(): void {
        const taskText = this.taskInput.value.trim();
        
        if (taskText === "") {
            this.showNotification("Voer alstublieft een taakomschrijving in!", "error");
            return;
        }

        const newTask: Task = {
            id: this.generateId(),
            text: taskText,
            completed: false,
            priority: this.prioritySelect.value as Priority,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        this.tasks.push(newTask);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        
        // Invoerveld wissen en focus herstellen
        this.taskInput.value = "";
        this.taskInput.focus();
        
        this.showNotification("Taak succesvol toegevoegd!", "success");
    }

    /**
     * Taak verwijderen op basis van ID
     */
    private deleteTask(id: string): void {
        const index = this.tasks.findIndex(task => task.id === id);
        if (index !== -1) {
            this.tasks.splice(index, 1);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.showNotification("Taak verwijderd!", "success");
        }
    }

    /**
     * Taakstatus omschakelen
     */
    private toggleTask(id: string): void {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            task.updatedAt = new Date();
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    /**
     * Taakomschrijving bewerken
     */
    private editTask(id: string): void {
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

    /**
     * Taakprioriteit wijzigen
     */
    private changePriority(id: string, newPriority: Priority): void {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.priority = newPriority;
            task.updatedAt = new Date();
            this.saveTasks();
            this.renderTasks();
        }
    }

    /**
     * Alle taken verwijderen
     */
    private clearAllTasks(): void {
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

    /**
     * Gefilterde taken ophalen
     */
    private getFilteredTasks(): Task[] {
        const filterValue = this.filterSelect.value;
        const searchValue = this.searchInput.value.toLowerCase().trim();
        
        let filtered = this.tasks;

        // Statusfilter toepassen
        if (filterValue === "completed") {
            filtered = filtered.filter(task => task.completed);
        } else if (filterValue === "pending") {
            filtered = filtered.filter(task => !task.completed);
        } else if (filterValue === "high") {
            filtered = filtered.filter(task => task.priority === Priority.HIGH);
        } else if (filterValue === "medium") {
            filtered = filtered.filter(task => task.priority === Priority.MEDIUM);
        } else if (filterValue === "low") {
            filtered = filtered.filter(task => task.priority === Priority.LOW);
        }

        // Zoekopdracht toepassen
        if (searchValue !== "") {
            filtered = filtered.filter(task => 
                task.text.toLowerCase().includes(searchValue)
            );
        }

        return filtered;
    }

    /**
     * Taken weergeven in HTML
     */
    private renderTasks(): void {
        // Huidige lijst wissen
        this.taskList.innerHTML = "";

        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            const emptyMessage = document.createElement("li");
            emptyMessage.className = "empty-message";
            emptyMessage.textContent = "Geen taken om weer te geven";
            this.taskList.appendChild(emptyMessage);
            return;
        }

        // Elke taak weergeven
        filteredTasks.forEach(task => {
            const listItem = this.createTaskElement(task);
            this.taskList.appendChild(listItem);
        });
    }

    /**
     * HTML-element voor taak aanmaken
     */
    private createTaskElement(task: Task): HTMLLIElement {
        const listItem = document.createElement("li");
        listItem.className = `task-item ${task.completed ? "completed" : ""} priority-${task.priority}`;
        listItem.dataset.taskId = task.id;

        // Checkbox element aanmaken
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.className = "task-checkbox";
        checkbox.addEventListener("change", () => this.toggleTask(task.id));

        // Tekstelement aanmaken
        const taskText = document.createElement("span");
        taskText.className = "task-text";
        taskText.textContent = task.text;

        // Prioriteitselement aanmaken
        const priorityBadge = document.createElement("span");
        priorityBadge.className = `priority-badge priority-${task.priority}`;
        priorityBadge.textContent = this.getPriorityText(task.priority);

        // Knoppen container aanmaken
        const buttonContainer = document.createElement("div");
        buttonContainer.className = "task-buttons";

        // Bewerk knop
        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.innerHTML = "✏️";
        editButton.title = "Bewerken";
        editButton.addEventListener("click", () => this.editTask(task.id));

        // Prioriteit wijzigen dropdown
        const prioritySelect = document.createElement("select");
        prioritySelect.className = "task-priority-select";
        prioritySelect.innerHTML = `
            <option value="${Priority.LOW}" ${task.priority === Priority.LOW ? "selected" : ""}>Laag</option>
            <option value="${Priority.MEDIUM}" ${task.priority === Priority.MEDIUM ? "selected" : ""}>Gemiddeld</option>
            <option value="${Priority.HIGH}" ${task.priority === Priority.HIGH ? "selected" : ""}>Hoog</option>
        `;
        prioritySelect.addEventListener("change", (e) => {
            this.changePriority(task.id, (e.target as HTMLSelectElement).value as Priority);
        });

        // Verwijder knop
        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.innerHTML = "🗑️";
        deleteButton.title = "Verwijderen";
        deleteButton.addEventListener("click", () => this.deleteTask(task.id));

        // Elementen samenstellen
        buttonContainer.appendChild(editButton);
        buttonContainer.appendChild(prioritySelect);
        buttonContainer.appendChild(deleteButton);

        listItem.appendChild(checkbox);
        listItem.appendChild(taskText);
        listItem.appendChild(priorityBadge);
        listItem.appendChild(buttonContainer);

        return listItem;
    }

    /**
     * Prioriteitstekst ophalen
     */
    private getPriorityText(priority: Priority): string {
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

    /**
     * Taakstatistieken bijwerken
     */
    private updateStats(): void {
        const stats: TaskStats = {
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

    /**
     * Melding tonen aan gebruiker
     */
    private showNotification(message: string, type: "success" | "error"): void {
        const notification = document.createElement("div");
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Melding verwijderen na 3 seconden
        setTimeout(() => {
            notification.classList.add("fade-out");
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    /**
     * Taken opslaan in Local Storage
     */
    private saveTasks(): void {
        try {
            const tasksJson = JSON.stringify(this.tasks);
            localStorage.setItem("tasks", tasksJson);
        } catch (error) {
            console.error("Fout bij opslaan van taken:", error);
            this.showNotification("Opslaan van taken mislukt!", "error");
        }
    }

    /**
     * Taken laden uit Local Storage
     */
    private loadTasks(): void {
        try {
            const tasksJson = localStorage.getItem("tasks");
            if (tasksJson) {
                const parsed = JSON.parse(tasksJson);
                this.tasks = parsed.map((task: any) => ({
                    ...task,
                    createdAt: new Date(task.createdAt),
                    updatedAt: new Date(task.updatedAt)
                }));
            }
        } catch (error) {
            console.error("Fout bij laden van taken:", error);
            this.tasks = [];
        }
    }
}

// ============================
// Applicatie initialiseren bij laden van pagina
// ============================

document.addEventListener("DOMContentLoaded", () => {
    new TaskManager();
});

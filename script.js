// Task Manager Application - JavaScript

// DOM Elements
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksContainer = document.getElementById('tasksContainer');
const taskCount = document.getElementById('taskCount');
const totalTasks = document.getElementById('totalTasks');
const completedTasks = document.getElementById('completedTasks');
const activeTasks = document.getElementById('activeTasks');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const currentYear = document.getElementById('currentYear');

// Initialize tasks array from localStorage or empty array
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Initialize the application
function init() {
    // Set current year in footer
    currentYear.textContent = new Date().getFullYear();
    
    // Load tasks from localStorage
    loadTasks();
    
    // Add event listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTask();
    });
    
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active filter button
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Set current filter and render tasks
            currentFilter = this.getAttribute('data-filter');
            renderTasks();
        });
    });
    
    // Initial render
    renderTasks();
}

// Load tasks from localStorage
function loadTasks() {
    const savedTasks = JSON.parse(localStorage.getItem('tasks'));
    if (savedTasks) {
        tasks = savedTasks;
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Add a new task
function addTask() {
    const text = taskInput.value.trim();
    
    if (text === '') {
        showMessage('Please enter a task!', 'warning');
        taskInput.focus();
        return;
    }
    
    // Create new task object
    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    // Add to tasks array
    tasks.unshift(newTask);
    
    // Save and render
    saveTasks();
    renderTasks();
    
    // Clear input and show success message
    taskInput.value = '';
    taskInput.focus();
    showMessage('Task added successfully!', 'success');
}

// Toggle task completion status
function toggleTaskCompletion(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        renderTasks();
        
        const status = tasks[taskIndex].completed ? 'completed' : 'active';
        showMessage(`Task marked as ${status}!`, 'info');
    }
}

// Edit a task
function editTask(taskId) {
    const task = tasks.find(task => task.id === taskId);
    if (!task) return;
    
    const newText = prompt('Edit your task:', task.text);
    
    if (newText !== null && newText.trim() !== '') {
        task.text = newText.trim();
        saveTasks();
        renderTasks();
        showMessage('Task updated successfully!', 'success');
    }
}

// Delete a task
function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
    showMessage('Task deleted!', 'info');
}

// Clear all completed tasks
function clearCompletedTasks() {
    const completedCount = tasks.filter(task => task.completed).length;
    
    if (completedCount === 0) {
        showMessage('No completed tasks to clear!', 'warning');
        return;
    }
    
    if (!confirm(`Are you sure you want to clear ${completedCount} completed task(s)?`)) return;
    
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
    showMessage('Completed tasks cleared!', 'info');
}

// Render tasks based on current filter
function renderTasks() {
    // Clear tasks container
    tasksContainer.innerHTML = '';
    
    // Filter tasks based on current selection
    let filteredTasks = tasks;
    
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    // Show empty state if no tasks
    if (filteredTasks.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        
        let message = '';
        if (currentFilter === 'all') {
            message = 'Add your first task using the input above!';
        } else if (currentFilter === 'active') {
            message = 'No active tasks. Great job!';
        } else if (currentFilter === 'completed') {
            message = 'No completed tasks yet. Complete some tasks!';
        }
        
        emptyState.innerHTML = `
            <i class="fas fa-clipboard-list fa-3x"></i>
            <h3>No tasks yet</h3>
            <p>${message}</p>
        `;
        
        tasksContainer.appendChild(emptyState);
    } else {
        // Create and append task items
        filteredTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            tasksContainer.appendChild(taskElement);
        });
    }
    
    // Update statistics
    updateStats();
}

// Create a task element
function createTaskElement(task) {
    const taskElement = document.createElement('div');
    taskElement.className = 'task-item';
    taskElement.dataset.id = task.id;
    
    // Format date
    const date = new Date(task.createdAt);
    const formattedDate = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    taskElement.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
        <div class="task-text ${task.completed ? 'completed' : ''}">
            ${task.text}
            <div class="task-date">Added: ${formattedDate}</div>
        </div>
        <div class="task-actions">
            <button class="task-action-btn edit" title="Edit task">
                <i class="fas fa-edit"></i>
            </button>
            <button class="task-action-btn delete" title="Delete task">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    // Add event listeners to the task element
    const checkbox = taskElement.querySelector('.task-checkbox');
    const editBtn = taskElement.querySelector('.edit');
    const deleteBtn = taskElement.querySelector('.delete');
    
    checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));
    editBtn.addEventListener('click', () => editTask(task.id));
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    return taskElement;
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const active = total - completed;
    
    // Update task counter
    taskCount.textContent = active;
    
    // Update stats cards
    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    activeTasks.textContent = active;
}

// Show notification message
function showMessage(message, type) {
    // Remove any existing message
    const existingMessage = document.querySelector('.notification');
    if (existingMessage) existingMessage.remove();
    
    // Create message element
    const messageElement = document.createElement('div');
    messageElement.className = `notification ${type}`;
    messageElement.textContent = message;
    
    // Style the notification
    messageElement.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 24px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    
    // Set color based on type
    if (type === 'success') {
        messageElement.style.backgroundColor = 'var(--success-color)';
    } else if (type === 'warning') {
        messageElement.style.backgroundColor = 'var(--warning-color)';
    } else if (type === 'info') {
        messageElement.style.backgroundColor = 'var(--primary-color)';
    }
    
    // Add to DOM
    document.body.appendChild(messageElement);
    
    // Remove after 3 seconds
    setTimeout(() => {
        messageElement.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement);
            }
        }, 300);
    }, 3000);
    
    // Add CSS animations for notifications
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + Enter to add task
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        addTask();
    }
    
    // Escape to clear input
    if (e.key === 'Escape') {
        taskInput.value = '';
        taskInput.focus();
    }
});

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
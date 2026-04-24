const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task');
const taskList = document.getElementById('task-list');
const statPoms = document.getElementById('stat-poms');
const statTime = document.getElementById('stat-time');
const deleteModal = document.getElementById('delete-modal');
const confirmDeleteBtn = document.getElementById('confirm-delete');
const cancelDeleteBtn = document.getElementById('cancel-delete');

let pendingDeleteTaskId = null;

async function fetchTasks() {
    const response = await fetch('/api/tasks');
    const tasks = await response.json();
    renderTasks(tasks);
}

function renderTasks(tasks) {
    taskList.innerHTML = '';
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div class="task-content ${task.is_completed ? 'completed' : ''}">
                <input type="checkbox" ${task.is_completed ? 'checked' : ''}>
                <span>${task.content}</span>
            </div>
            <button class="delete-task-btn">DEL</button>
        `;
        
        const contentDiv = li.querySelector('.task-content');
        contentDiv.onclick = () => toggleTask(task.id, !task.is_completed);
        
        const deleteBtn = li.querySelector('.delete-task-btn');
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            openDeleteModal(task.id);
        };
        
        taskList.appendChild(li);
    });
}

function openDeleteModal(id) {
    pendingDeleteTaskId = id;
    deleteModal.classList.remove('hidden');
    confirmDeleteBtn.focus();
}

function closeDeleteModal() {
    pendingDeleteTaskId = null;
    deleteModal.classList.add('hidden');
}

async function deleteTask(id) {
    const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE'
    });

    if (response.ok) {
        closeDeleteModal();
        fetchTasks();
    }
}

async function addTask() {
    const content = taskInput.value.trim();
    if (!content) return;

    const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
    });

    if (response.ok) {
        taskInput.value = '';
        fetchTasks();
    }
}

async function toggleTask(id, is_completed) {
    await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_completed })
    });
    fetchTasks();
}

async function updateStats() {
    const response = await fetch('/api/stats');
    const stats = await response.json();
    statPoms.textContent = stats.total_pomodoros;
    statTime.textContent = stats.total_time_minutes;
}

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

confirmDeleteBtn.addEventListener('click', () => {
    if (pendingDeleteTaskId) deleteTask(pendingDeleteTaskId);
});

cancelDeleteBtn.addEventListener('click', closeDeleteModal);

deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeDeleteModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !deleteModal.classList.contains('hidden')) {
        closeDeleteModal();
    }
});

// Init
fetchTasks();
updateStats();

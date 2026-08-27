const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskList = document.getElementById('task-list');

function renderTask(task) {
  const taskElement = document.createElement('li');
  taskElement.id = `task-${task._id}`;

  const titleElement = document.createElement('span');
  titleElement.textContent = task.title;

  const statusBadge = document.createElement('span');
  statusBadge.className = 'status';
  statusBadge.textContent = task.status;

  const taskControls = document.createElement('div');
  taskControls.className = 'task-controls';

  const statusSelect = document.createElement('select');
  statusSelect.className = 'status-select';
  const taskStatuses = ['pending', 'in_progress', 'done'];
  taskStatuses.forEach((status) => {
    const option = document.createElement('option');
    option.value = status;
    option.textContent = status.replace('_', ' ');
    if (status === task.status) {
      option.selected = true;
    }
    statusSelect.appendChild(option);
  });

  statusSelect.addEventListener('change', async () => {
    const newStatus = statusSelect.value;
    const response = await fetch(`/tasks/${task._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      alert(errorData.error || 'Failed to update status');
      statusSelect.value = task.status;
    }
  });

  const deleteButton = document.createElement('button');
  deleteButton.className = 'delete-btn';
  deleteButton.textContent = 'Delete';
  deleteButton.addEventListener('click', async () => {
    const response = await fetch(`/tasks/${task._id}`, {
      method: 'DELETE',
    });

    if (response.ok) {
      taskElement.remove();
    } else {
      const errorData = await response.json();
      alert(errorData.error || 'Failed to delete task');
    }
  });

  taskControls.appendChild(statusBadge);
  taskControls.appendChild(statusSelect);
  taskControls.appendChild(deleteButton);

  taskElement.appendChild(titleElement);
  taskElement.appendChild(taskControls);
  taskList.appendChild(taskElement);
}

function updateTaskInList(task) {
  const existingTaskElement = document.getElementById(`task-${task._id}`);

  if (existingTaskElement) {
    const statusBadge = existingTaskElement.querySelector('.status');
    if (statusBadge) {
      statusBadge.textContent = task.status;
    }
    const statusSelect = existingTaskElement.querySelector('.status-select');
    if (statusSelect) {
      statusSelect.value = task.status;
    }
  } else {
    renderTask(task);
  }
}

async function loadTasks() {
  const response = await fetch('/tasks');
  const tasks = await response.json();

  taskList.innerHTML = '';
  tasks.forEach(renderTask);
}

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  if (!title) {
    return;
  }

  const response = await fetch('/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });

  if (response.ok) {
    const createdTask = await response.json();
    renderTask(createdTask);
    taskTitleInput.value = '';
  } else {
    const errorData = await response.json();
    alert(errorData.error || 'Failed to create task');
  }
});

function connectWebSocket() {
  const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsConnection = new WebSocket(`${wsProtocol}//${window.location.host}`);

  wsConnection.addEventListener('message', (event) => {
    const incomingMessage = JSON.parse(event.data);

    if (incomingMessage.event === 'task_status_updated') {
      updateTaskInList(incomingMessage.task);
    }
  });
}

loadTasks();
connectWebSocket();

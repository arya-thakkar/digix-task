const express = require('express');
const { Task, TASK_STATUSES } = require('../models/task.models');
const { broadcastTaskUpdate } = require('../ws/socket.ws');

const router = express.Router();

router.post('/', async (request, response, next) => {
  try {
    const { title, status } = request.body;
    const createdTask = await Task.create({ title, status });

    response.status(201).json(createdTask);
  } catch (error) {
    next(error);
  }
});

router.get('/', async (request, response, next) => {
  try {
    const allTasks = await Task.find().sort({ createdAt: -1 });

    response.status(200).json(allTasks);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (request, response, next) => {
  try {
    const { status } = request.body;

    if (!status || !TASK_STATUSES.includes(status)) {
      return response.status(400).json({
        error: `Status must be one of: ${TASK_STATUSES.join(', ')}`,
      });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      request.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return response.status(404).json({ error: 'Task not found' });
    }

    broadcastTaskUpdate({
      event: 'task_status_updated',
      task: updatedTask,
    });

    response.status(200).json(updatedTask);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (request, response, next) => {
  try {
    const deletedTask = await Task.findByIdAndDelete(request.params.id);

    if (!deletedTask) {
      return response.status(404).json({ error: 'Task not found' });
    }

    response.status(200).json({ message: 'Task deleted', task: deletedTask });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

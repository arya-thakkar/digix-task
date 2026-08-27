const express = require('express');
const path = require('path');
const taskRoutes = require('./routes/tasks.routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler.middleware');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/tasks', taskRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

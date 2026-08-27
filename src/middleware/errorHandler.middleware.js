function notFoundHandler(request, response) {
  response.status(404).json({ error: 'Route not found' });
}

function errorHandler(error, request, response, next) {
  console.error(error);

  if (error.name === 'ValidationError') {
    const validationMessages = Object.values(error.errors)
      .map((fieldError) => fieldError.message)
      .join(', ');
    return response.status(400).json({ error: validationMessages });
  }

  if (error.name === 'CastError') {
    return response.status(400).json({ error: 'Invalid task id' });
  }

  response.status(500).json({ error: 'Internal server error' });
}

module.exports = { notFoundHandler, errorHandler };

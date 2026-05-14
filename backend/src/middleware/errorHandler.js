// Global error handler middleware
function errorHandler(err, req, res, next) {
  console.error('Error:', err.message);
  console.error('Stack:', err.stack);
  
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(status).json({
    success: false,
    error: message,
    timestamp: new Date().toISOString(),
    path: req.path
  });
}

// 404 handler for routes not found
function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.path}`,
    timestamp: new Date().toISOString()
  });
}

module.exports = {
  errorHandler,
  notFound
};
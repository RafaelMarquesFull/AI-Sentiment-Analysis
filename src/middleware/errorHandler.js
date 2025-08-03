const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  let error = {
    message: err.message || 'Internal Server Error',
    status:  err.status || 500
  };


  if (err.name === 'ValidationError') {
    error.status  = 400;
    error.message = 'Invalid input data';
  } else if (err.name === 'SyntaxError' && err.type === 'entity.parse.failed') {
    error.status  = 400;
    error.message = 'Invalid JSON format';
  } else if (err.code === 'ECONNREFUSED') {
    error.status  = 503;
    error.message = 'External service unavailable';
  }

  if (process.env.NODE_ENV === 'production') delete error.stack;
  else error.stack = err.stack;

  res.status(error.status).json({
    error: error.message,
    ...(error.stack && { stack: error.stack })
  });
};

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);


module.exports = {
  errorHandler,
  asyncHandler
};

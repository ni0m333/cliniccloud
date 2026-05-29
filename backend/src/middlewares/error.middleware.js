export const notFoundHandler = (req, res) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
};

export const errorHandler = (error, _req, res, _next) => {
  console.error(error);

  res.status(error.statusCode || 500).json({
    message: error.message || 'Internal server error',
  });
};
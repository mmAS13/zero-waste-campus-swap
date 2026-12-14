const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status =
    err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Server error';

  if (err.name === 'ValidationError' && err.errors) {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    const keys = Object.keys(err.keyPattern || {});
    if (keys.includes('email')) {
      message = 'An account with this email already exists';
    } else if (keys.includes('item') && keys.includes('requester')) {
      message = 'You have already sent a request for this item';
    } else {
      message = 'Duplicate entry';
    }
  } else if (err.name === 'MulterError') {
    status = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Image is too large (max ${process.env.MAX_FILE_SIZE_MB || 5} MB)`
        : err.message;
  }

  const isProd = process.env.NODE_ENV === 'production';
  if (status === 500 && isProd) message = 'Server error';

  res.status(status).json({
    message,
    ...(!isProd && status === 500 ? { stack: err.stack } : {}),
  });
};

module.exports = { notFound, errorHandler };

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: 'Endpoint not found',
    error: 'Endpoint not found',
    path: req.path,
    method: req.method,
  });
}

export function errorHandler(err, req, res, _next) {
  let status = err.status || 500;
  let code = err.code;
  let message = err.message;
  let details = err.details;

  if (err.type === 'entity.parse.failed') {
    status = 400;
    code = 'INVALID_INPUT';
    message = 'Malformed JSON body';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'Request body is too large';
  } else if (err.code === 'ER_DUP_ENTRY') {
    status = 409;
    code = 'CONFLICT';
    message = 'A record with the same unique value already exists';
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
    status = 409;
    code = 'CONFLICT';
    message = 'The record is linked to other data';
  }

  if (status >= 500 && !err.status) {
    console.error('Unhandled error:', err);
    // Never leak internals for unexpected errors
    status = 500;
    code = 'INTERNAL_ERROR';
    message = 'Internal server error';
    details = undefined;
  }

  res.status(status).json({
    success: false,
    code: code || 'INTERNAL_ERROR',
    message,
    error: message,
    ...(details ? { details } : {}),
  });
}

export function requestLogger(req, res, next) {
  const startedAt = Date.now();
  res.on('finish', () => {
    // Only the path is logged: query strings may carry tokens or personal data
    console.warn(
      `${new Date().toISOString()} ${req.method} ${req.path} ${res.statusCode} ${Date.now() - startedAt}ms`
    );
  });
  next();
}

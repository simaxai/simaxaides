/** Application error with an HTTP status and a client-safe message. */
export class AppError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code || undefined;
    this.expected = true;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: "Not found", code: "NOT_FOUND" });
}

/** Central error handler — never leaks stack traces or internals to clients. */
export function errorHandler(err, req, res, _next) {
  if (err && err.name === "ZodError") {
    return res.status(400).json({
      error: "Validation failed",
      code: "VALIDATION_ERROR",
      issues: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }

  if (err && err.expected) {
    return res.status(err.status).json({ error: err.message, code: err.code });
  }

  // multer errors
  if (err && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "Image is too large", code: "FILE_TOO_LARGE" });
  }
  if (err && err.name === "MulterError") {
    return res.status(400).json({ error: err.message, code: "UPLOAD_ERROR" });
  }

  if (err && err.code === "SQLITE_CONSTRAINT_UNIQUE") {
    return res.status(409).json({ error: "That value is already taken", code: "CONFLICT" });
  }

  // Framework errors that carry an honest client-safe status (e.g. static 404s).
  const status = err && (err.status || err.statusCode);
  if (status && status >= 400 && status < 500) {
    return res.status(status).json({ error: status === 404 ? "Not found" : "Request failed", code: "CLIENT_ERROR" });
  }

  console.error(`[error] ${req.method} ${req.originalUrl}:`, err);
  res.status(500).json({ error: "Something went wrong on our side", code: "INTERNAL" });
}

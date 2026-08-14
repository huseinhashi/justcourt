// Central error handler - every controller can just throw or pass an
// error to next(), and it always comes back as the same response shape.
export const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  // Zod validation errors (Zod 4 uses .issues; older Zod used .errors)
  if (err.name === "ZodError") {
    const issues = err.issues || err.errors || [];
    const errors = issues
      .map((e) => `${e.path.join(".")}: ${e.message}`)
      .join(", ");
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors,
    });
  }

  // Sequelize validation / unique constraint errors
  if (
    err.name === "SequelizeValidationError" ||
    err.name === "SequelizeUniqueConstraintError"
  ) {
    const errors = err.errors.map((e) => e.message).join(", ");
    return res.status(400).json({
      success: false,
      message: "Validation error",
      errors,
    });
  }

  // JWT errors
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message:
        err.name === "TokenExpiredError" ? "Token has expired" : "Invalid token",
    });
  }

  // Multer file-too-large error
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "File is too large (10MB max per file)",
    });
  }

  // Default error response
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
};

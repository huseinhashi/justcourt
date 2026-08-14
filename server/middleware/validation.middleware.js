import { ZodError } from "zod";

const formatZodError = (error) =>
  (error.issues || error.errors || [])
    .map((e) => `${e.path.join(".")}: ${e.message}`)
    .join(", ");

// Validates the full request body against a Zod schema - used for
// create actions (e.g. filing a case, registering a lawyer).
export const validate = (schema) => (req, res, next) => {
  try {
    req.validatedData = schema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: formatZodError(error),
      });
    }
    next(error);
  }
};

// Same as validate(), but every field becomes optional - used for
// update actions where only some fields are being changed.
export const validatePartial = (schema) => (req, res, next) => {
  try {
    req.validatedData = schema.partial().parse(req.body);
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: formatZodError(error),
      });
    }
    next(error);
  }
};

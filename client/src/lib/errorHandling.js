import { useState } from "react";
import { toast } from "sonner";

export const parseBackendErrors = (error) => {
  if (!error.response) {
    return {
      general: error.message || "Network error - please check your connection",
    };
  }

  const errorData = error.response?.data;
  if (!errorData) {
    return { general: `Server error (${error.response.status})` };
  }

  // Server sometimes returns a single formatted validation string
  if (typeof errorData.errors === "string" && errorData.errors) {
    return { general: errorData.errors };
  }

  if (errorData?.errors && typeof errorData.errors === "object" && !Array.isArray(errorData.errors)) {
    const errors = { ...errorData.errors };
    if (errorData.message && !errors.general) {
      errors.general = errorData.message;
    }
    return errors;
  }

  if (Array.isArray(errorData?.errors)) {
    const formattedErrors = {};
    errorData.errors.forEach((err) => {
      if (err.path) {
        formattedErrors[err.path] = err.message;
      } else if (err.field) {
        formattedErrors[err.field] = err.message;
      }
    });

    if (Object.keys(formattedErrors).length > 0) {
      return formattedErrors;
    }
  }

  return {
    general:
      errorData?.message ||
      errorData?.error ||
      `Server error (${error.response.status})`,
  };
};

export const useFormValidation = () => {
  const [validationErrors, setValidationErrors] = useState({});

  const clearErrors = () => setValidationErrors({});

  const clearFieldError = (fieldName) => {
    setValidationErrors((prev) => {
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
  };

  const setErrors = (errors) => setValidationErrors(errors);

  const hasErrors = Object.keys(validationErrors).length > 0;

  return {
    validationErrors,
    setErrors,
    clearErrors,
    clearFieldError,
    hasErrors,
  };
};

export const hasFieldError = (validationErrors, fieldName) => {
  return Boolean(validationErrors?.[fieldName]);
};

export const handleRequestError = (error, setValidationErrors) => {
  const errors = parseBackendErrors(error);
  setValidationErrors(errors);
  if (errors.general) {
    toast.error(errors.general);
  }
  return errors;
};

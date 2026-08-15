import { useState } from "react";
import { toast } from "sonner";
import { parseBackendErrors } from "@/lib/errorHandling";
import api from "@/lib/axios";

export const useApiRequest = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const request = async (config, options = {}) => {
    const {
      onSuccess,
      onError,
      successMessage,
      showErrorToast = true,
    } = options;

    setIsLoading(true);
    setError(null);

    try {
      const response = await api(config);

      if (successMessage) {
        toast.success(successMessage);
      }

      if (onSuccess) {
        onSuccess(response.data);
      }

      return response.data;
    } catch (err) {
      const parsedErrors = parseBackendErrors(err);
      setError(parsedErrors);

      if (showErrorToast && parsedErrors.general) {
        toast.error(parsedErrors.general);
      }

      if (onError) {
        onError(parsedErrors);
      }

      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    request,
    isLoading,
    error,
    clearError: () => setError(null),
  };
};

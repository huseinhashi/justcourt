import React from "react";
import { useFormValidation, handleRequestError } from "@/lib/errorHandling";
import { FormError } from "@/components/ErrorComponents";
import { Button } from "@/components/ui/button";

export const Form = ({
  onSubmit,
  children,
  submitText = "Submit",
  className = "",
  isLoading = false,
}) => {
  const { validationErrors, setErrors, clearErrors } = useFormValidation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearErrors();

    try {
      await onSubmit(e);
    } catch (error) {
      handleRequestError(error, setErrors);
    }
  };

  const childrenWithProps = React.Children.map(children, (child) => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, { errors: validationErrors });
    }
    return child;
  });

  return (
    <form onSubmit={handleSubmit} className={className} noValidate>
      {validationErrors.general && (
        <FormError error={validationErrors.general} />
      )}

      {childrenWithProps}

      <Button type="submit" className="mt-4 w-full" disabled={isLoading}>
        {isLoading ? "Processing..." : submitText}
      </Button>
    </form>
  );
};

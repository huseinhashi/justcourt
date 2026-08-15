import { hasFieldError } from "@/lib/errorHandling";
import { Input } from "@/components/ui/input";
import { SelectTrigger } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export const ValidationError = ({ message }) => {
  if (!message) return null;
  return <p className="mt-1 text-sm text-destructive">{message}</p>;
};

export const FormError = ({ error }) => {
  if (!error) return null;
  return (
    <div className="mb-4 rounded-md bg-destructive/15 p-3 text-sm text-destructive">
      {error}
    </div>
  );
};

export const withErrorStyles = (Component) => {
  return ({ errors = {}, name, className, ...props }) => {
    const hasError = hasFieldError(errors, name);
    const errorClass = hasError ? "border-destructive" : "";

    return (
      <>
        <Component
          className={`${className || ""} ${errorClass}`.trim()}
          {...props}
        />
        <ValidationError message={errors[name]} />
      </>
    );
  };
};

export const ErrorInput = withErrorStyles(Input);
export const ErrorSelectTrigger = withErrorStyles(SelectTrigger);
export const ErrorTextarea = withErrorStyles(Textarea);

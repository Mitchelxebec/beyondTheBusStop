import { type InputHTMLAttributes, type ReactNode, forwardRef } from "react";

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** Icon or node shown on the left inside the input. */
  leadingIcon?: ReactNode;
  /** Icon or node shown on the right inside the input. */
  trailingIcon?: ReactNode;
  /** Helper text or error message below the input. */
  helperText?: string;
  /** Show error styling. */
  error?: boolean;
}

/**
 * Labelled text input with optional leading/trailing icon slots.
 * Appears on: Login, Register, Phone Entry, and most form screens.
 */
const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      label,
      leadingIcon,
      trailingIcon,
      helperText,
      error,
      className = "",
      id,
      ...rest
    },
    ref
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : rest.name);

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-ink">
            {label}
          </label>
        )}
        <div
          className={`flex h-12 items-center gap-3 rounded-xl border bg-white px-3.5 transition-[border-color,box-shadow] duration-200 ${
            error
              ? "border-danger focus-within:ring-4 focus-within:ring-danger/10"
              : "border-line hover:border-ink-faint focus-within:border-ink focus-within:ring-4 focus-within:ring-ink/5"
          } ${className}`}
        >
          {leadingIcon && (
            <span className="flex shrink-0 items-center text-ink-faint">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-ink-faint outline-none"
            {...rest}
          />
          {trailingIcon && (
            <span className="flex shrink-0 items-center text-ink-faint">
              {trailingIcon}
            </span>
          )}
        </div>
        {helperText && (
          <p
            className={`text-xs ${error ? "text-danger" : "text-ink-muted"}`}
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

TextInput.displayName = "TextInput";

export default TextInput;

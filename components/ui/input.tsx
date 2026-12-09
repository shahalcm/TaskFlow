import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      containerClassName,
      label,
      error,
      hint,
      leftIcon,
      rightElement,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className={cn("space-y-1.5", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold tracking-wide text-main-text"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 text-secondary-text">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "w-full h-10 rounded-lg border bg-surface px-3 text-sm text-main-text placeholder:text-secondary-text/70 transition-all duration-150 focus:outline-none focus:ring-3 focus:ring-primary/15 focus:border-primary disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-65",
              leftIcon ? "pl-9" : "",
              rightElement ? "pr-10" : "",
              error
                ? "border-danger focus:border-danger focus:ring-danger/15"
                : "border-border hover:border-slate-300 dark:hover:border-slate-600",
              className
            )}
            {...props}
          />
          {rightElement && (
            <span className="absolute right-2.5 flex items-center">
              {rightElement}
            </span>
          )}
        </div>
        {error ? (
          <p className="text-xs font-medium text-danger">{error}</p>
        ) : hint ? (
          <p className="text-xs text-secondary-text">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";

import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { className, containerClassName, label, error, hint, id, rows = 4, ...props },
    ref
  ) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;

    return (
      <div className={cn("space-y-1.5", containerClassName)}>
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-xs font-semibold tracking-wide text-main-text"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          className={cn(
            "w-full rounded-lg border bg-surface px-3 py-2.5 text-sm text-main-text placeholder:text-secondary-text/70 transition-all duration-150 focus:outline-none focus:ring-3 focus:ring-primary/15 focus:border-primary disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-65 resize-y",
            error
              ? "border-danger focus:border-danger focus:ring-danger/15"
              : "border-border hover:border-slate-300 dark:hover:border-slate-600",
            className
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs font-medium text-danger">{error}</p>
        ) : hint ? (
          <p className="text-xs text-secondary-text">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

"use client";

import { useId } from "react";

export function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  optional,
  autoComplete,
  inputMode,
  hint,
}: {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  optional?: boolean;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  hint?: string;
}) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="block">
      <label className="mb-1.5 flex flex-wrap items-center gap-1 text-[13px] font-semibold text-foreground" htmlFor={fieldId}>
        {label}
        {optional ? (
          <span className="font-normal text-[var(--color-text-muted)]">(không bắt buộc)</span>
        ) : (
          <span className="text-terracotta" aria-hidden>
            *
          </span>
        )}
      </label>
      <input
        id={fieldId}
        type={type}
        className="field"
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        aria-required={!optional}
      />
      {hint ? (
        <p id={hintId} className="mt-1 text-xs text-[var(--color-text-muted)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-1 text-xs font-semibold text-terracotta">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  value,
  onChange,
  error,
  placeholder,
  optional,
  hint,
}: {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  optional?: boolean;
  hint?: string;
}) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="block">
      <label className="mb-1.5 flex flex-wrap items-center gap-1 text-[13px] font-semibold text-foreground" htmlFor={fieldId}>
        {label}
        {optional ? (
          <span className="font-normal text-[var(--color-text-muted)]">(không bắt buộc)</span>
        ) : (
          <span className="text-terracotta" aria-hidden>
            *
          </span>
        )}
      </label>
      <textarea
        id={fieldId}
        className="field min-h-24"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        aria-required={!optional}
      />
      {hint ? (
        <p id={hintId} className="mt-1 text-xs text-[var(--color-text-muted)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-1 text-xs font-semibold text-terracotta">
          {error}
        </p>
      ) : null}
    </div>
  );
}

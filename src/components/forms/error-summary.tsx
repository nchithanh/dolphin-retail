"use client";

import { useEffect, useRef } from "react";

export function ErrorSummary({
  errors,
  focusKey = 0,
}: {
  errors: Record<string, string>;
  focusKey?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const entries = Object.entries(errors);

  useEffect(() => {
    if (focusKey > 0) {
      ref.current?.focus();
    }
  }, [focusKey]);

  if (entries.length === 0) return null;

  return (
    <div
      ref={ref}
      className="error-summary"
      role="alert"
      tabIndex={-1}
      aria-labelledby="error-summary-title"
    >
      <p id="error-summary-title" className="font-bold">
        Chưa gửi được yêu cầu — vui lòng kiểm tra {entries.length} mục sau:
      </p>
      <ul className="mt-2 list-disc pl-5 text-[13px]">
        {entries.map(([key, message]) => (
          <li key={key}>
            <a href={`#${key}`} className="underline">
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

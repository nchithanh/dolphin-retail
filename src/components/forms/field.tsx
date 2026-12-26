export function Field({
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  optional,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  optional?: boolean;
}) {
  const id = label.replace(/\s+/g, "-").toLowerCase();
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-2 block text-sm font-medium text-navy">
        {label}
        {optional ? <span className="font-normal text-muted"> (không bắt buộc)</span> : null}
      </span>
      <input
        id={id}
        type={type}
        className="field"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
      />
      {error ? (
        <span className="mt-1 block text-xs text-terracotta" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}

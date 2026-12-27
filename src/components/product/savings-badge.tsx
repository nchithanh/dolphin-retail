export function SavingsBadge({ percent }: { percent: number }) {
  return (
    <span className="tabular-nums inline-flex items-center border border-brand/25 bg-tint px-1.5 py-0.5 text-[11px] font-semibold text-brand-deep">
      Tiết kiệm {percent}%
    </span>
  );
}

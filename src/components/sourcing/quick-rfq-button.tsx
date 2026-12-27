"use client";

import { ClipboardList } from "lucide-react";
import { useUi } from "@/context/ui-context";
import { cn } from "@/lib/cn";

export function QuickRfqButton({
  slug,
  className,
  compact = false,
}: {
  slug: string;
  className?: string;
  compact?: boolean;
}) {
  const { openQuickRfq } = useUi();

  return (
    <button
      type="button"
      onClick={() => openQuickRfq(slug)}
      className={cn(
        compact
          ? "inline-flex min-h-10 items-center gap-1 text-[12px] font-semibold text-brand"
          : "btn-primary",
        className,
      )}
    >
      <ClipboardList size={compact ? 13 : 16} />
      Báo giá nhanh
    </button>
  );
}

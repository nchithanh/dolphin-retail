import type { ReactNode } from "react";
import {
  AMAZON_ICON,
  LEAD_TIME_ICON,
  STOCK_STATUS_ICONS,
  VAT_ICON,
} from "@/lib/catalog-icons";
import { STOCK_STATUS_LABEL, supplyChannelOf } from "@/lib/catalog-meta";
import { cn } from "@/lib/cn";
import type { StorefrontProduct } from "@/types/commerce";

function BadgePill({
  icon: Icon,
  children,
  tone = "neutral",
}: {
  icon: typeof VAT_ICON;
  children: ReactNode;
  tone?: "neutral" | "brand" | "warn";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 border px-1.5 py-0.5 text-[11px] font-medium",
        tone === "brand" && "border-brand/25 bg-tint text-brand-deep",
        tone === "warn" && "border-amber-200 bg-amber-50 text-amber-800",
        tone === "neutral" && "border-line bg-white text-foreground",
      )}
    >
      <Icon size={12} aria-hidden />
      {children}
    </span>
  );
}

export function ProductBadges({
  product,
  compact = false,
}: {
  product: StorefrontProduct;
  compact?: boolean;
}) {
  const channel = supplyChannelOf(product);
  const StockIcon = STOCK_STATUS_ICONS[product.stock_status];
  const showLead = product.lead_time_bucket === "1-3";
  const showAmazon = channel === "amazon";

  return (
    <div className={cn("flex flex-wrap gap-1", compact ? "mt-1.5" : "mt-2")}>
      {product.stock_status === "in_stock" || product.stock_status === "low_stock" ? (
        <BadgePill
          icon={StockIcon}
          tone={product.stock_status === "low_stock" ? "warn" : "neutral"}
        >
          {STOCK_STATUS_LABEL[product.stock_status]}
        </BadgePill>
      ) : null}
      {showLead ? <BadgePill icon={LEAD_TIME_ICON}>Giao 1–3 ngày</BadgePill> : null}
      {showAmazon ? (
        <BadgePill icon={AMAZON_ICON} tone="brand">
          Đặt hộ Amazon
        </BadgePill>
      ) : null}
      {product.vat_invoice ? <BadgePill icon={VAT_ICON}>Xuất VAT</BadgePill> : null}
    </div>
  );
}

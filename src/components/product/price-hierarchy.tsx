import { formatVnd } from "@/lib/format";
import { moqWholesalePrice, wholesaleSavingsPercent } from "@/lib/catalog-meta";
import type { StorefrontProduct } from "@/types/commerce";
import { SavingsBadge } from "./savings-badge";

export function PriceHierarchy({
  product,
  size = "md",
}: {
  product: StorefrontProduct;
  size?: "sm" | "md" | "lg";
}) {
  const retail = product.selling_price;
  const wholesale = moqWholesalePrice(product);
  const savings = wholesaleSavingsPercent(product);
  const retailClass =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-[15px]" : "text-lg";

  if (retail === null) {
    return (
      <div>
        <p className={`tabular-nums font-semibold text-brand-deep ${retailClass}`}>
          Liên hệ báo giá
        </p>
        <p className="tabular-nums mt-0.5 text-[12px] text-muted">
          MOQ {product.moq} {product.unit}
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Giá lẻ</p>
      <p className={`tabular-price font-semibold text-foreground ${retailClass}`}>
        {product.orderType === "global_order" || product.orderType === "rfq"
          ? "Tham khảo "
          : null}
        {formatVnd(retail)}
        <span className="ml-1 text-xs font-medium text-muted">/{product.unit}</span>
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <p className="tabular-nums text-[12px] text-muted">
          Giá sỉ/MOQ{" "}
          <span className="font-semibold text-brand-deep">
            {wholesale === null ? "—" : formatVnd(wholesale)}
          </span>
          <span className="tabular-nums"> · MOQ {product.moq}</span>
        </p>
        {savings ? <SavingsBadge percent={savings} /> : null}
      </div>
    </div>
  );
}

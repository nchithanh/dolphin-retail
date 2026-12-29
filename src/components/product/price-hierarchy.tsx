import { formatVnd } from "@/lib/format";
import { catalogTierNote } from "@/lib/catalog-meta";
import { isA4Product } from "@/lib/stock";
import type { StorefrontProduct } from "@/types/commerce";

export function PriceHierarchy({
  product,
  size = "md",
}: {
  product: StorefrontProduct;
  size?: "sm" | "md" | "lg";
}) {
  const retail = product.selling_price;
  const retailClass =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-[17px]" : "text-lg";
  const note = catalogTierNote(product);

  if (retail === null) {
    return (
      <div>
        <p className={`tabular-nums font-extrabold text-foreground ${retailClass}`}>
          Liên hệ báo giá
        </p>
        <p className="tabular-nums mt-0.5 text-xs text-muted">
          MOQ {product.moq} {product.unit}
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0">
      <p className={`tabular-price font-extrabold text-foreground ${retailClass}`}>
        {formatVnd(retail)}
        <span className="ml-1 text-xs font-medium text-muted">
          {product.orderType === "global_order" ? "giá tham khảo" : `/ ${product.unit}`}
        </span>
      </p>
      {isA4Product(product) ? (
        <p className="mt-1 text-xs text-muted">
          Chỉ áp dụng cho quy cách 1 ream · Quy cách thùng 5 ream: Liên hệ giá
        </p>
      ) : null}
      {note ? (
        <p className="mt-1 rounded-[4px] bg-[var(--color-surface-subtle)] px-2 py-1 text-xs leading-snug text-muted">
          {note}
        </p>
      ) : null}
    </div>
  );
}

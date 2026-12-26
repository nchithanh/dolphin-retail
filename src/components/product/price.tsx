import { formatVnd } from "@/lib/format";
import type { StorefrontProduct } from "@/types/commerce";

export function Price({
  product,
  size = "md",
  unitPrice,
}: {
  product: StorefrontProduct;
  size?: "md" | "lg";
  unitPrice?: number | null;
}) {
  if (product.selling_price === null) {
    return (
      <p className={`tabular-nums font-semibold text-brand-deep ${size === "lg" ? "text-lg" : "text-sm"}`}>
        Liên hệ báo giá · MOQ {product.moq} {product.unit}
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <p
        className={`tabular-price font-semibold text-foreground ${
          size === "lg" ? "text-xl" : "text-[14px]"
        }`}
      >
        {product.orderType === "global_order" ? "Giá tham khảo " : null}
        {product.orderType === "rfq" ? "Giá tham khảo " : null}
        {formatVnd(unitPrice ?? product.selling_price)}
        <span className="ml-1 text-xs font-medium text-muted">/{product.unit}</span>
      </p>
      {product.compare_at_price ? (
        <p className="tabular-price text-sm text-muted line-through">
          {formatVnd(product.compare_at_price)}
        </p>
      ) : null}
    </div>
  );
}

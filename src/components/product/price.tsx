import { formatVnd } from "@/lib/format";
import type { StorefrontProduct } from "@/types/commerce";

export function Price({
  product,
  size = "md",
}: {
  product: StorefrontProduct;
  size?: "md" | "lg";
}) {
  if (product.selling_price === null) {
    return (
      <p className={`font-semibold text-navy ${size === "lg" ? "text-lg" : "text-sm"}`}>
        Liên hệ báo giá · MOQ {product.moq} {product.unit}
      </p>
    );
  }

  return (
    <p
      className={`tabular-price font-semibold text-foreground ${
        size === "lg" ? "text-2xl" : "text-[15px]"
      }`}
    >
      {formatVnd(product.selling_price)}
    </p>
  );
}

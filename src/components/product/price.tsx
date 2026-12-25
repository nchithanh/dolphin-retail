import { formatVnd } from "@/lib/format";
import type { StorefrontProduct } from "@/types/commerce";

export function Price({ product }: { product: StorefrontProduct }) {
  if (product.selling_price === null) {
    return (
      <p className="text-sm font-semibold text-amber">Liên hệ báo giá</p>
    );
  }

  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <p className="text-base font-semibold text-navy">
        {formatVnd(product.selling_price)}
      </p>
      {product.compare_at_price ? (
        <p className="text-sm text-muted line-through">
          {formatVnd(product.compare_at_price)}
        </p>
      ) : null}
    </div>
  );
}

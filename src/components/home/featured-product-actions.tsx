"use client";

import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import { isA4Product } from "@/lib/stock";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront-map";
import type { StorefrontProduct } from "@/types/commerce";

export function FeaturedProductActions({
  product,
  soldOut,
}: {
  product: StorefrontProduct;
  soldOut: boolean;
}) {
  const { addItem } = useCart();
  const { openCart } = useUi();
  const compare = useCompare();
  const comparing = compare.has(product.slug);

  function addToCart() {
    const result = addItem(product.slug, 1);
    if (!result.ok) {
      toast.error(result.message || "Không thêm được vào giỏ.");
      return;
    }
    toast.success("Đã thêm vào giỏ", {
      description: product.shortName,
      action: { label: "Xem giỏ", onClick: openCart },
    });
  }

  function primaryAction() {
    if (isQuoteOnly(product)) {
      return (
        <Link href={`/sourcing/?product=${product.slug}`} className="btn-secondary">
          Yêu cầu báo giá
        </Link>
      );
    }
    if (isGlobalOrder(product)) {
      return (
        <Link href={`/global-order/?sku=${product.slug}`} className="btn-secondary">
          Tính phí đặt hộ
        </Link>
      );
    }
    if (soldOut) {
      return (
        <button type="button" className="btn-primary" disabled>
          Hết hàng
        </button>
      );
    }
    if (product.variants.length > 0 || isA4Product(product)) {
      return (
        <Link href={`/products/${product.slug}/`} className="btn-primary">
          Chọn phân loại
        </Link>
      );
    }
    return (
      <button type="button" onClick={addToCart} className="btn-primary">
        Thêm vào giỏ
      </button>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {primaryAction()}
      <button
        type="button"
        className="btn-ghost active:bg-[var(--color-brand-border)]"
        aria-pressed={comparing}
        aria-label={`So sánh ${product.name}`}
        onClick={() => compare.toggle(product.slug)}
      >
        {comparing ? "Đang so sánh" : "So sánh"}
      </button>
    </div>
  );
}

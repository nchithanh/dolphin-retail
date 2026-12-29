"use client";

import Link from "next/link";
import { GitCompare } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import { isB2bSku } from "@/lib/catalog-meta";
import { isA4Product } from "@/lib/stock";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import { PriceHierarchy } from "./price-hierarchy";
import { ProductImage } from "./product-image";

export function ProductCard({
  product,
}: {
  product: StorefrontProduct;
  compact?: boolean;
}) {
  const quoteOnly = isQuoteOnly(product);
  const globalOrder = isGlobalOrder(product);
  const b2b = isB2bSku(product);
  const { addItem } = useCart();
  const { openCart } = useUi();
  const compare = useCompare();
  const hasVariants = product.variants.length > 0;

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

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-[4px] border border-line bg-white">
      <Link
        href={`/products/${product.slug}/`}
        className="relative block aspect-square overflow-hidden bg-[#F5F2EC]"
        tabIndex={-1}
        aria-hidden
      >
        <ProductImage fileName={product.images[0]} alt="" />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="tabular-nums text-xs font-bold tracking-[0.04em] text-brand-deep">
            {product.sku}
          </p>
          {product.stock_qty !== null ? (
            <span className="badge badge-success">Kho: {product.stock_qty}</span>
          ) : globalOrder ? (
            <span className="badge badge-brand">Amazon</span>
          ) : b2b ? (
            <span className="badge badge-info">MOQ {product.moq}</span>
          ) : null}
        </div>
        <h3 className="text-sm font-semibold leading-snug">
          <Link href={`/products/${product.slug}/`}>{product.name}</Link>
        </h3>
        <PriceHierarchy product={product} size="sm" />
        <div className="mt-auto flex gap-2 pt-2">
          {quoteOnly ? (
            <Link href={`/sourcing/?product=${product.slug}`} className="btn-secondary min-h-11 flex-1 text-sm">
              Gửi yêu cầu RFQ
            </Link>
          ) : globalOrder ? (
            <Link href={`/global-order/?sku=${product.slug}`} className="btn-secondary min-h-11 flex-1 text-sm">
              Tính phí đặt hộ
            </Link>
          ) : hasVariants || isA4Product(product) ? (
            <Link href={`/products/${product.slug}/`} className="btn-primary min-h-11 flex-1 text-sm">
              {isA4Product(product) ? "Chọn 1 ream" : "Chọn biến thể"}
            </Link>
          ) : (
            <button type="button" onClick={addToCart} className="btn-primary min-h-11 flex-1 text-sm">
              Thêm vào giỏ
            </button>
          )}
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center border border-[var(--color-control-border)]"
            aria-pressed={compare.has(product.slug)}
            aria-label={`So sánh ${product.name}`}
            onClick={() => compare.toggle(product.slug)}
          >
            <GitCompare size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

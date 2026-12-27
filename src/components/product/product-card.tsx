"use client";

import Link from "next/link";
import { toast } from "sonner";
import { getCategory } from "@/data/categories";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import { CATEGORY_ICONS } from "@/lib/catalog-icons";
import { defaultVariantLabel, isB2bSku } from "@/lib/catalog-meta";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import { PriceHierarchy } from "./price-hierarchy";
import { ProductBadges } from "./product-badges";
import { ProductImage } from "./product-image";
import { QuickRfqButton } from "@/components/sourcing/quick-rfq-button";

export function ProductCard({
  product,
  compact = false,
}: {
  product: StorefrontProduct;
  compact?: boolean;
}) {
  const category = getCategory(product.category);
  const quoteOnly = isQuoteOnly(product);
  const globalOrder = isGlobalOrder(product);
  const b2b = isB2bSku(product);
  const { addItem } = useCart();
  const { openCart } = useUi();
  const compare = useCompare();
  const CategoryIcon = category ? CATEGORY_ICONS[category.slug] : null;

  function addToCart() {
    const added = addItem(product.slug, 1, defaultVariantLabel(product));
    if (!added) {
      toast.error("Sản phẩm này không thuộc giỏ giao nhanh nội địa.");
      return;
    }
    toast.success("Đã thêm vào giỏ", {
      description: product.shortName,
      action: { label: "Xem giỏ", onClick: openCart },
    });
  }

  return (
    <article className="group flex h-full min-w-0 flex-col border border-line bg-white transition hover:border-brand/50 hover:shadow-sm">
      <Link
        href={`/products/${product.slug}/`}
        className={`relative block overflow-hidden bg-stone ${compact ? "aspect-[2.35/1]" : "aspect-[16/10]"}`}
      >
        <ProductImage
          fileName={product.images[0]}
          alt={product.name}
          className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </Link>
      <div className={`flex flex-1 flex-col ${compact ? "p-2.5" : "p-3"}`}>
        <p className="tabular-nums text-[11px] font-semibold text-brand">{product.sku}</p>
        <Link
          href={`/products/${product.slug}/`}
          className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug"
        >
          {product.name}
        </Link>
        {compact ? null : (
          <p className="mt-1 line-clamp-2 text-[12px] text-muted">{product.summary}</p>
        )}
        <div className="mt-2">
          <PriceHierarchy product={product} size={compact ? "sm" : "md"} />
        </div>
        <ProductBadges product={product} compact />
        {compact ? null : (
          <p className="mt-2 flex items-center gap-1 text-[11px] text-muted">
            {CategoryIcon ? <CategoryIcon size={12} /> : null}
            {category?.shortName} · {product.origin}
          </p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="inline-flex min-h-10 items-center gap-1 text-[12px]">
            <input
              type="checkbox"
              checked={compare.has(product.slug)}
              onChange={() => compare.toggle(product.slug)}
            />
            So sánh
          </label>
          {b2b ? <QuickRfqButton slug={product.slug} compact /> : null}
          {quoteOnly ? (
            <Link
              href={`/sourcing/?product=${product.slug}`}
              className="inline-flex min-h-10 items-center text-[12px] font-semibold text-brand"
            >
              RFQ đầy đủ
            </Link>
          ) : globalOrder ? (
            <Link
              href={`/global-order/?sku=${product.slug}`}
              className="inline-flex min-h-10 items-center text-[12px] font-semibold text-brand"
            >
              Đặt hộ
            </Link>
          ) : (
            <button
              type="button"
              onClick={addToCart}
              className="inline-flex min-h-10 items-center text-[12px] font-semibold text-brand"
            >
              Thêm giỏ
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

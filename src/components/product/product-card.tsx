"use client";

import Link from "next/link";
import { getCategory } from "@/data/categories";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import { Price } from "./price";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: StorefrontProduct }) {
  const category = getCategory(product.category);
  const quoteOnly = isQuoteOnly(product);
  const { addItem } = useCart();
  const { openCart } = useUi();
  const microTag = quoteOnly
    ? "B2B · Báo giá"
    : product.category === "global-products"
      ? "Hàng quốc tế"
      : null;

  function addToCart() {
    addItem(product.slug, 1);
    openCart();
  }

  return (
    <article className="group flex h-full flex-col">
      <Link href={`/products/${product.slug}/`} className="flex flex-1 flex-col">
        <div className="relative aspect-square overflow-hidden bg-stone">
          <ProductImage
            fileName={product.images[0]}
            alt={product.name}
            className="transition duration-500 group-hover:scale-[1.03]"
          />
          {microTag ? (
            <span className="absolute left-3 top-3 bg-[#FAFAF8]/92 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-navy">
              {microTag}
            </span>
          ) : null}
        </div>
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {category?.shortName}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.6em] text-[15px] font-semibold leading-snug tracking-[-0.02em] text-navy">
          {product.name}
        </h3>
        <div className="mt-2 min-h-[2.6em]">
          <Price product={product} />
        </div>
      </Link>
      {quoteOnly ? (
        <Link
          href={`/sourcing/?product=${product.slug}`}
          className="mt-3 text-sm font-medium text-navy underline-offset-4 hover:underline"
        >
          Yêu cầu báo giá
        </Link>
      ) : (
        <button
          type="button"
          onClick={addToCart}
          className="mt-3 self-start text-sm font-medium text-navy underline-offset-4 hover:underline"
        >
          Thêm vào giỏ
        </button>
      )}
    </article>
  );
}

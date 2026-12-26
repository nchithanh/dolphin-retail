"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { getCategory } from "@/data/categories";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import { Badge } from "@/components/ui/badge";
import { Price } from "./price";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: StorefrontProduct }) {
  const category = getCategory(product.category);
  const quoteOnly = isQuoteOnly(product);
  const globalOrder = isGlobalOrder(product);
  const { addItem } = useCart();
  const { openCart, openQuickView } = useUi();
  const router = useRouter();
  const lastPointerType = useRef<string | null>(null);

  function addToCart() {
    if (product.variants.length > 0) {
      openQuickView(product.slug);
      return;
    }
    const added = addItem(product.slug, 1);
    if (!added) {
      toast.error("Sản phẩm này không thuộc giỏ giao nhanh nội địa.");
      return;
    }
    toast.success("Đã thêm vào giỏ", {
      description: product.shortName,
      action: { label: "Xem giỏ", onClick: openCart },
    });
  }

  const badge = quoteOnly
    ? "B2B · Báo giá"
    : globalOrder
      ? "Đặt hộ quốc tế"
      : category?.shortName;

  return (
    <article
      className="group flex h-full min-w-0 flex-col"
      onPointerDown={(event) => {
        lastPointerType.current = event.pointerType;
      }}
    >
      <div className="relative aspect-square overflow-hidden bg-stone">
        <Link href={`/products/${product.slug}/`} className="block h-full">
          <motion.div
            className="h-full"
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <ProductImage
              fileName={product.images[0]}
              alt={product.name}
              className="transition duration-500 group-hover:scale-[1.03]"
            />
          </motion.div>
        </Link>
        <Badge className="absolute left-3 top-3" variant="tint">
          {badge}
        </Badge>
        <button
          type="button"
          onClick={(event) => {
            const clickPointerType =
              "pointerType" in event.nativeEvent
                ? String(event.nativeEvent.pointerType || "")
                : "";
            const pointerType = clickPointerType || lastPointerType.current;
            if (event.detail !== 0 && pointerType && pointerType !== "mouse") {
              router.push(`/products/${product.slug}/`);
              return;
            }
            openQuickView(product.slug);
          }}
          className="absolute inset-x-3 bottom-3 hidden min-h-11 bg-white/95 text-sm font-semibold text-foreground shadow-sm transition md:block md:pointer-events-none md:translate-y-2 md:opacity-0 md:group-focus-within:pointer-events-auto md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:focus-visible:pointer-events-auto md:focus-visible:translate-y-0 md:focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:md:group-hover:pointer-events-auto [@media(hover:hover)_and_(pointer:fine)]:md:group-hover:translate-y-0 [@media(hover:hover)_and_(pointer:fine)]:md:group-hover:opacity-100 [@media(pointer:coarse)]:hidden"
        >
          Xem nhanh
        </button>
      </div>
      <button
        type="button"
        onClick={() => openQuickView(product.slug)}
        className="mt-2 min-h-11 self-start text-sm font-medium text-brand underline-offset-4 hover:underline md:hidden [@media(pointer:coarse)]:md:inline"
      >
        Xem nhanh
      </button>
      <Link href={`/products/${product.slug}/`} className="mt-3 flex flex-1 flex-col">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {category?.name}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.6em] text-[15px] font-semibold leading-snug tracking-[-0.02em] text-foreground">
          {product.name}
        </h3>
        <div className="mt-2 min-h-[2.6em]">
          <Price product={product} />
        </div>
      </Link>
      {quoteOnly ? (
        <Link
          href={`/sourcing/?product=${product.slug}`}
          className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-brand underline-offset-4 hover:underline"
        >
          Yêu cầu báo giá
        </Link>
      ) : globalOrder ? (
        <Link
          href={`/global-order/?sku=${product.slug}`}
          className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-brand underline-offset-4 hover:underline"
        >
          Đặt hộ quốc tế
        </Link>
      ) : (
        <button
          type="button"
          onClick={addToCart}
          className="mt-3 min-h-11 self-start text-sm font-medium text-brand underline-offset-4 hover:underline"
        >
          Thêm vào giỏ
        </button>
      )}
    </article>
  );
}

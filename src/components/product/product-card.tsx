"use client";

import { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { getCategory } from "@/data/categories";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import { Badge } from "@/components/ui/badge";
import { Price } from "./price";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: StorefrontProduct }) {
  const category = getCategory(product.category);
  const quoteOnly = isQuoteOnly(product);
  const { addItem } = useCart();
  const { openCart, openQuickView } = useUi();
  const router = useRouter();
  const overlayPointerType = useRef<string | null>(null);
  const overlayArmed = useRef(false);

  function addToCart() {
    if (product.variants.length > 0) {
      openQuickView(product.slug);
      return;
    }
    addItem(product.slug, 1);
    toast.success("Đã thêm vào giỏ", {
      description: product.shortName,
      action: { label: "Xem giỏ", onClick: openCart },
    });
  }

  return (
    <article
      className="group flex h-full flex-col"
      onPointerEnter={(event) => {
        overlayArmed.current = event.pointerType === "mouse";
      }}
      onPointerLeave={() => {
        overlayArmed.current = false;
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
          {quoteOnly ? "B2B · Báo giá" : category?.shortName}
        </Badge>
        <button
          type="button"
          onPointerDown={(event) => {
            overlayPointerType.current = event.pointerType;
          }}
          onClick={(event) => {
            const touchLike =
              overlayPointerType.current === "touch" ||
              overlayPointerType.current === "pen" ||
              !overlayArmed.current;
            if (event.detail !== 0 && touchLike) {
              router.push(`/products/${product.slug}/`);
              return;
            }
            openQuickView(product.slug);
          }}
          className="absolute inset-x-3 bottom-3 hidden min-h-10 bg-white/95 text-sm font-semibold text-foreground shadow-sm transition md:block md:pointer-events-none md:translate-y-2 md:opacity-0 md:group-focus-within:pointer-events-auto md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:focus-visible:pointer-events-auto md:focus-visible:translate-y-0 md:focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:md:group-hover:pointer-events-auto [@media(hover:hover)_and_(pointer:fine)]:md:group-hover:translate-y-0 [@media(hover:hover)_and_(pointer:fine)]:md:group-hover:opacity-100 [@media(pointer:coarse)]:hidden"
        >
          Xem nhanh
        </button>
      </div>
      <button
        type="button"
        onClick={() => openQuickView(product.slug)}
        className="mt-2 self-start text-sm font-medium text-brand underline-offset-4 hover:underline md:hidden [@media(pointer:coarse)]:md:inline"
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
          className="mt-3 text-sm font-medium text-brand underline-offset-4 hover:underline"
        >
          Yêu cầu báo giá
        </Link>
      ) : (
        <button
          type="button"
          onClick={addToCart}
          className="mt-3 self-start text-sm font-medium text-brand underline-offset-4 hover:underline"
        >
          Thêm vào giỏ
        </button>
      )}
    </article>
  );
}

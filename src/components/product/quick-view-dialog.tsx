"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { getCategory } from "@/data/categories";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { catalogService } from "@/services/catalog.service";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { StorefrontProduct } from "@/types/commerce";
import { Price } from "./price";
import { ProductImage } from "./product-image";

function defaultVariantSelection(product: StorefrontProduct) {
  return Object.fromEntries(
    product.variants.map((variant) => [variant.id, variant.options[0]]),
  );
}

function variantLabelFromSelection(
  product: StorefrontProduct,
  selected: Record<string, string>,
) {
  if (product.variants.length === 0) return undefined;
  const label = product.variants
    .map((variant) => selected[variant.id])
    .filter(Boolean)
    .join(" · ");
  return label || undefined;
}

function QuickViewBody({ product }: { product: StorefrontProduct }) {
  const { closeQuickView, openCart } = useUi();
  const { addItem } = useCart();
  const category = getCategory(product.category);
  const quoteOnly = isQuoteOnly(product);
  const globalOrder = isGlobalOrder(product);
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    defaultVariantSelection(product),
  );
  const variantLabel = useMemo(
    () => variantLabelFromSelection(product, selected),
    [product, selected],
  );
  const variantsComplete = product.variants.every(
    (variant) => Boolean(selected[variant.id]),
  );
  const globalHref = `/global-order/?sku=${product.slug}${
    variantLabel ? `&variant=${encodeURIComponent(variantLabel)}` : ""
  }`;

  function addToCart() {
    if (product.variants.length > 0 && !variantsComplete) return;
    const added = addItem(product.slug, 1, variantLabel);
    if (!added) return;
    closeQuickView();
    openCart();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="grid md:grid-cols-2"
    >
      <div className="aspect-square bg-stone md:aspect-auto md:min-h-[480px]">
        <ProductImage fileName={product.images[0]} alt={product.name} />
      </div>
      <div className="flex flex-col p-5 md:p-7">
        <BrandLockup href="" size="sm" />
        <DialogHeader className="mt-4">
          <Badge variant="tint">{category?.name}</Badge>
          <DialogTitle className="mt-3 text-2xl">{product.name}</DialogTitle>
          <DialogDescription>{product.summary}</DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <Price product={product} size="lg" />
        </div>
        {quoteOnly ? (
          <p className="mt-2 text-sm text-muted">
            MOQ {product.moq} {product.unit}
          </p>
        ) : null}
        {product.variants.map((variant) => (
          <div key={variant.id} className="mt-5">
            <p className="mb-2 text-sm font-medium text-foreground">{variant.name}</p>
            <div className="flex flex-wrap gap-2">
              {variant.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() =>
                    setSelected((current) => ({ ...current, [variant.id]: option }))
                  }
                  className={`border px-3 py-2 text-sm ${
                    selected[variant.id] === option
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-white text-foreground"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        ))}
        <ul className="mt-4 space-y-2 text-sm text-foreground">
          {product.highlights.map((item) => (
            <li key={item} className="border-l-2 border-brand/40 pl-3">
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-5 space-y-2 text-sm text-muted">
          <p>
            <span className="font-medium text-foreground">Giao hàng: </span>
            {product.lead_time}
          </p>
          <p>
            <span className="font-medium text-foreground">Đổi trả: </span>
            {product.return_policy}
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          {quoteOnly ? (
            <Link
              href={`/sourcing/?product=${product.slug}`}
              onClick={closeQuickView}
              className="btn-primary"
            >
              Gửi yêu cầu báo giá
            </Link>
          ) : globalOrder ? (
            <Link
              href={globalHref}
              onClick={closeQuickView}
              className="btn-primary"
            >
              Đặt hộ quốc tế
            </Link>
          ) : (
            <button
              type="button"
              onClick={addToCart}
              disabled={product.variants.length > 0 && !variantsComplete}
              className="btn-primary disabled:opacity-50"
            >
              Thêm vào giỏ
            </button>
          )}
          <Link
            href={`/products/${product.slug}/`}
            onClick={closeQuickView}
            className="btn-secondary"
          >
            Xem chi tiết
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export function QuickViewDialog() {
  const { quickViewSlug, closeQuickView } = useUi();
  const product = quickViewSlug
    ? catalogService.getProductBySlugSync(quickViewSlug)
    : undefined;

  return (
    <Dialog
      open={Boolean(product)}
      onOpenChange={(open) => {
        if (!open) closeQuickView();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto p-0">
        {product ? <QuickViewBody key={product.slug} product={product} /> : null}
      </DialogContent>
    </Dialog>
  );
}

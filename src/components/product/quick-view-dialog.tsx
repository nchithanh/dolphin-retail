"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { getCategory } from "@/data/categories";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { catalogService } from "@/services/catalog.service";
import { isContactPriceVariant } from "@/lib/stock";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import { PriceHierarchy } from "./price-hierarchy";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { StorefrontProduct } from "@/types/commerce";
import { ProductImage } from "./product-image";

function defaultVariantSelection(product: StorefrontProduct) {
  return Object.fromEntries(product.variants.map((variant) => [variant.id, variant.options[0]]));
}

function variantLabelFromSelection(product: StorefrontProduct, selected: Record<string, string>) {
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
  const [selected, setSelected] = useState<Record<string, string>>(() => defaultVariantSelection(product));
  const variantLabel = useMemo(() => variantLabelFromSelection(product, selected), [product, selected]);
  const contactPrice = isContactPriceVariant(product, variantLabel);

  function addToCart() {
    const result = addItem(product.slug, 1, variantLabel);
    if (!result.ok) {
      toast.error(result.message || "Không thêm được vào giỏ.");
      return;
    }
    closeQuickView();
    openCart();
  }

  return (
    <div className="grid md:grid-cols-2">
      <div className="aspect-square bg-[#F5F2EC] md:aspect-auto md:min-h-[420px]">
        <ProductImage fileName={product.images[0]} alt={product.name} />
      </div>
      <div className="flex flex-col p-5">
        <DialogHeader>
          <p className="text-xs font-semibold text-brand-deep">{category?.name}</p>
          <DialogTitle className="mt-2 text-2xl">{product.name}</DialogTitle>
          <DialogDescription>{product.summary}</DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <PriceHierarchy product={product} size="lg" />
        </div>
        {product.variants.map((variant) => (
          <div key={variant.id} className="mt-5">
            <p className="mb-2 text-sm font-medium">{variant.name}</p>
            <div className="flex flex-wrap gap-2">
              {variant.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  className="variant-chip"
                  aria-pressed={selected[variant.id] === option}
                  onClick={() => setSelected((current) => ({ ...current, [variant.id]: option }))}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        ))}
        <p className="mt-4 text-sm text-muted">Đổi trả: {product.return_policy}</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          {quoteOnly ? (
            <Link href={`/sourcing/?product=${product.slug}`} onClick={closeQuickView} className="btn-primary">
              Gửi yêu cầu báo giá
            </Link>
          ) : globalOrder ? (
            <Link
              href={`/global-order/?sku=${product.slug}${variantLabel ? `&variant=${encodeURIComponent(variantLabel)}` : ""}`}
              onClick={closeQuickView}
              className="btn-primary"
            >
              Đặt hộ Amazon
            </Link>
          ) : contactPrice ? (
            <Link href={`/products/${product.slug}/`} onClick={closeQuickView} className="btn-primary">
              Liên hệ giá
            </Link>
          ) : (
            <button type="button" onClick={addToCart} className="btn-primary">
              Thêm vào giỏ
            </button>
          )}
          <Link href={`/products/${product.slug}/`} onClick={closeQuickView} className="btn-secondary">
            Xem chi tiết
          </Link>
        </div>
      </div>
    </div>
  );
}

export function QuickViewDialog() {
  const { quickViewSlug, closeQuickView } = useUi();
  const product = quickViewSlug ? catalogService.getProductBySlugSync(quickViewSlug) : undefined;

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

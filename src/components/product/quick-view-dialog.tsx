"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { getCategory } from "@/data/categories";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { getStorefrontProductBySlug, isQuoteOnly } from "@/lib/storefront";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Price } from "./price";
import { ProductImage } from "./product-image";

export function QuickViewDialog() {
  const { quickViewSlug, closeQuickView, openCart } = useUi();
  const { addItem } = useCart();
  const product = quickViewSlug
    ? getStorefrontProductBySlug(quickViewSlug)
    : undefined;
  const category = product ? getCategory(product.category) : undefined;
  const quoteOnly = product ? isQuoteOnly(product) : false;

  function addToCart() {
    if (!product) return;
    addItem(product.slug, 1);
    closeQuickView();
    openCart();
  }

  return (
    <Dialog
      open={Boolean(product)}
      onOpenChange={(open) => {
        if (!open) closeQuickView();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto p-0">
        {product ? (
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
                ) : (
                  <button type="button" onClick={addToCart} className="btn-primary">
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
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

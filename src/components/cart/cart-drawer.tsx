"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { FREE_SHIPPING_THRESHOLD } from "@/data/company";
import { formatVnd } from "@/lib/format";
import { getStorefrontProductBySlug } from "@/lib/storefront";
import { ProductImage } from "@/components/product/product-image";

export function CartDrawer() {
  const { cartOpen, closeCart } = useUi();
  const {
    items,
    subtotal,
    shippingFee,
    total,
    freeShippingRemaining,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!cartOpen) return null;

  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy/40">
      <button
        type="button"
        className="h-full flex-1"
        aria-label="Đóng giỏ hàng"
        onClick={closeCart}
      />
      <aside className="flex h-full w-full max-w-md flex-col bg-[#FAFAF8]">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-navy">Giỏ hàng</h2>
          <button
            type="button"
            onClick={closeCart}
            className="inline-flex h-10 w-10 items-center justify-center hover:bg-stone"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="border-b border-line px-5 py-4">
          <p className="text-sm text-muted">
            {freeShippingRemaining > 0
              ? `Mua thêm ${formatVnd(freeShippingRemaining)} để được miễn phí giao hàng.`
              : "Đơn của bạn đã được miễn phí giao hàng."}
          </p>
          <div className="mt-2 h-px overflow-hidden bg-line">
            <div className="h-full bg-navy transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <p className="text-sm text-muted">Giỏ hàng đang trống.</p>
          ) : (
            items.map((item) => {
              const product = getStorefrontProductBySlug(item.slug);
              if (!product || product.selling_price === null) return null;
              return (
                <div key={`${item.slug}-${item.variantLabel || ""}`} className="flex gap-3">
                  <div className="h-20 w-20 overflow-hidden bg-stone">
                    <ProductImage fileName={product.images[0]} alt={product.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-navy">
                      {product.name}
                    </p>
                    {item.variantLabel ? (
                      <p className="text-xs text-muted">{item.variantLabel}</p>
                    ) : null}
                    <p className="tabular-price mt-1 text-sm font-medium">
                      {formatVnd(product.selling_price)}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        className="inline-flex h-8 w-8 items-center justify-center border border-line"
                        onClick={() =>
                          updateQuantity(item.slug, item.quantity - 1, item.variantLabel)
                        }
                      >
                        <Minus size={14} />
                      </button>
                      <span className="tabular-price w-6 text-center text-sm">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="inline-flex h-8 w-8 items-center justify-center border border-line"
                        onClick={() =>
                          updateQuantity(item.slug, item.quantity + 1, item.variantLabel)
                        }
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        type="button"
                        className="ml-auto text-muted"
                        onClick={() => removeItem(item.slug, item.variantLabel)}
                        aria-label="Xóa sản phẩm"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="space-y-3 border-t border-line px-5 py-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted">Tạm tính</span>
            <span className="tabular-price">{formatVnd(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Phí giao hàng</span>
            <span className="tabular-price">
              {shippingFee === 0 ? "Miễn phí" : formatVnd(shippingFee)}
            </span>
          </div>
          <div className="flex justify-between font-semibold text-navy">
            <span>Tổng cộng</span>
            <span className="tabular-price">{formatVnd(total)}</span>
          </div>
          <Link href="/checkout/" onClick={closeCart} className="btn-primary w-full">
            Thanh toán
          </Link>
          <Link href="/cart/" onClick={closeCart} className="btn-secondary w-full">
            Xem giỏ hàng
          </Link>
        </div>
      </aside>
    </div>
  );
}

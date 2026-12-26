"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { FREE_SHIPPING_THRESHOLD } from "@/data/company";
import { unitPriceForCartLine } from "@/lib/catalog-meta";
import { formatVnd } from "@/lib/format";
import { catalogService } from "@/services/catalog.service";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { ProductImage } from "@/components/product/product-image";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function CartDrawer() {
  const { cartOpen, setCartOpen, closeCart } = useUi();
  const {
    items,
    subtotal,
    shippingFee,
    total,
    freeShippingRemaining,
    updateQuantity,
    removeItem,
  } = useCart();

  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <Sheet
      open={cartOpen}
      onOpenChange={(open) => {
        if (open) toast.dismiss();
        setCartOpen(open);
      }}
    >
      <SheetContent side="right" className="bg-white">
        <SheetHeader>
          <BrandLockup href="" size="sm" />
          <SheetTitle className="mt-3">Giỏ hàng Dolphin</SheetTitle>
          <SheetDescription>
            Giỏ giao nhanh 1–3 ngày · Chỉ gồm hàng nội địa Dolphin bán trực tiếp.
          </SheetDescription>
        </SheetHeader>

        <div className="border-b border-line px-5 py-4">
          <p className="text-sm text-muted">
            {freeShippingRemaining > 0
              ? `Mua thêm ${formatVnd(freeShippingRemaining)} để được miễn phí giao hàng.`
              : "Đơn của bạn đã được miễn phí giao hàng."}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden bg-tint">
            <div
              className="h-full bg-brand transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-muted">Giỏ giao nhanh đang trống.</p>
              <p className="mt-2 text-xs leading-5 text-muted">
                Hàng đặt hộ quốc tế đi theo luồng riêng, không nằm trong giỏ này.
              </p>
              <Link href="/products/" onClick={closeCart} className="btn-secondary mt-4">
                Xem sản phẩm nội địa
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const product = catalogService.getProductBySlugSync(item.slug);
              if (!product || product.selling_price === null) return null;
              const unitPrice = unitPriceForCartLine(product, items, item.slug) ?? product.selling_price;
              return (
                <div key={`${item.slug}-${item.variantLabel || ""}`} className="flex gap-3">
                  <div className="h-20 w-20 overflow-hidden bg-stone">
                    <ProductImage fileName={product.images[0]} alt={product.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {product.name}
                    </p>
                    {item.variantLabel ? (
                      <p className="text-xs text-muted">{item.variantLabel}</p>
                    ) : null}
                    <p className="tabular-price mt-1 text-sm font-medium">
                      {formatVnd(unitPrice)}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Giảm số lượng"
                        className="inline-flex h-11 w-11 items-center justify-center border border-line"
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
                        aria-label="Tăng số lượng"
                        className="inline-flex h-11 w-11 items-center justify-center border border-line"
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
          <div className="flex justify-between font-semibold text-foreground">
            <span>Tổng cộng</span>
            <span className="tabular-price">{formatVnd(total)}</span>
          </div>
          <Link href="/checkout/" onClick={closeCart} className="btn-primary w-full">
            Tiến hành thanh toán
          </Link>
          <Link href="/cart/" onClick={closeCart} className="btn-secondary w-full">
            Xem giỏ hàng đầy đủ
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}

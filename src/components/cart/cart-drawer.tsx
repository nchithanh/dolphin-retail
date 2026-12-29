"use client";

import Link from "next/link";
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
    restoreItem,
    stockIssues,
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
          <SheetTitle className="mt-3">Giỏ hàng nội địa</SheetTitle>
          <SheetDescription>
            Giỏ giao nhanh 1–3 ngày · Chỉ gồm hàng nội địa Dolphin bán trực tiếp.
          </SheetDescription>
        </SheetHeader>

        {items.length > 0 ? (
          <div className="border-b border-line px-5 py-4">
            <p className="text-sm text-muted">
              {freeShippingRemaining > 0
                ? `Mua thêm ${formatVnd(freeShippingRemaining)} để được miễn phí giao hàng.`
                : "Đơn của bạn đã đủ điều kiện miễn phí giao hàng nội địa."}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden bg-tint" aria-hidden>
              <div className="h-full bg-brand" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : null}

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {stockIssues.length > 0 ? (
            <p className="callout callout-warning text-sm">
              Có dòng vượt tồn kho. Mở giỏ đầy đủ để giảm số lượng trước khi thanh toán.
            </p>
          ) : null}
          {items.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-sm text-muted">Giỏ giao nhanh đang trống.</p>
              <p className="mt-2 text-xs leading-5 text-muted">
                Hàng đặt hộ quốc tế đi theo luồng riêng, không nằm trong giỏ này.
              </p>
              <Link href="/products/?channel=domestic" onClick={closeCart} className="btn-secondary mt-4">
                Xem hàng có sẵn
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const product = catalogService.getProductBySlugSync(item.slug);
              if (!product || product.selling_price === null) return null;
              const unitPrice = unitPriceForCartLine(product, items, item.slug) ?? product.selling_price;
              const skuQty = items
                .filter((row) => row.slug === item.slug)
                .reduce((sum, row) => sum + row.quantity, 0);
              const atStockLimit = product.stock_qty !== null && skuQty >= product.stock_qty;
              return (
                <div key={`${item.slug}-${item.variantLabel || ""}`} className="flex gap-3">
                  <div className="h-20 w-20 overflow-hidden bg-[#F5F2EC]">
                    <ProductImage fileName={product.images[0]} alt="" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{product.name}</p>
                    {item.variantLabel ? <p className="text-xs text-muted">{item.variantLabel}</p> : null}
                    <p className="tabular-price mt-1 text-sm font-medium">{formatVnd(unitPrice)}</p>
                    {product.stock_qty !== null ? (
                      <p className="text-xs text-muted">
                        Kho còn {product.stock_qty} {product.unit}
                      </p>
                    ) : null}
                    <div className="mt-2 flex items-center gap-2">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Giảm số lượng ${product.name}`}
                          onClick={() => {
                            const result = updateQuantity(item.slug, item.quantity - 1, item.variantLabel);
                            if (!result.ok) toast.error(result.message);
                          }}
                        >
                          −
                        </button>
                        <span className="qty-input inline-flex items-center justify-center">{item.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Tăng số lượng ${product.name}`}
                          disabled={atStockLimit}
                          onClick={() => {
                            const result = updateQuantity(item.slug, item.quantity + 1, item.variantLabel);
                            if (!result.ok) toast.error(result.message);
                          }}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="ml-auto inline-flex h-11 w-11 items-center justify-center text-muted"
                        onClick={() => {
                          const snapshot = { ...item };
                          const removed = removeItem(item.slug, item.variantLabel);
                          if (!removed.ok) {
                            toast.error(removed.message);
                            return;
                          }
                          toast("Đã xóa sản phẩm khỏi giỏ", {
                            action: {
                              label: "Hoàn tác",
                              onClick: () => {
                                const restored = restoreItem(
                                  snapshot.slug,
                                  snapshot.quantity,
                                  snapshot.variantLabel,
                                );
                                if (!restored.ok) toast.error(restored.message);
                              },
                            },
                          });
                        }}
                        aria-label={`Xóa ${product.name}`}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 ? (
          <div className="space-y-3 border-t border-line px-5 py-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Tạm tính</span>
              <span className="tabular-price">{formatVnd(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted">Phí giao hàng</span>
              <span className="tabular-price">{shippingFee === 0 ? "Miễn phí" : formatVnd(shippingFee)}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Tổng cộng</span>
              <span className="tabular-price">{formatVnd(total)}</span>
            </div>
            {stockIssues.length > 0 ? (
              <Link href="/cart/" onClick={closeCart} className="btn-primary w-full">
                Sửa số lượng trong giỏ
              </Link>
            ) : (
              <Link href="/checkout/" onClick={closeCart} className="btn-primary w-full">
                Tiến hành thanh toán
              </Link>
            )}
            <Link href="/cart/" onClick={closeCart} className="btn-secondary w-full">
              Xem giỏ hàng đầy đủ
            </Link>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

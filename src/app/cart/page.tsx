"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { FREE_SHIPPING_THRESHOLD } from "@/data/company";
import { unitPriceForCartLine } from "@/lib/catalog-meta";
import { formatVnd } from "@/lib/format";
import { catalogService } from "@/services/catalog.service";
import { ProductImage } from "@/components/product/product-image";

export default function CartPage() {
  const {
    items,
    subtotal,
    shippingFee,
    total,
    freeShippingRemaining,
    updateQuantity,
    removeItem,
    hydrated,
  } = useCart();

  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  if (!hydrated) {
    return (
      <div className="container-page py-16">
        <div className="h-8 w-40 animate-pulse bg-stone" />
        <div className="mt-6 h-48 animate-pulse bg-white" />
      </div>
    );
  }

  return (
    <div className="container-page min-w-0 py-10">
      <p className="eyebrow">Giỏ giao nhanh nội địa</p>
      <h1 className="headline mt-2 text-3xl md:text-4xl">Đơn hàng của bạn</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
        Giỏ này chỉ dành cho hàng Dolphin giao 1–3 ngày. Sản phẩm đặt hộ quốc tế
        được xử lý tại trang Đặt hộ quốc tế.
      </p>
      <div className="mt-6 border border-line bg-white p-5">
        <p className="text-sm text-muted">
          {freeShippingRemaining > 0
            ? `Mua thêm ${formatVnd(freeShippingRemaining)} để được miễn phí giao hàng.`
            : "Đơn của bạn đã được miễn phí giao hàng."}
        </p>
        <div className="mt-2 h-1.5 overflow-hidden bg-tint">
          <div className="h-full bg-brand" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-6 border border-line bg-white p-8 text-center">
          <p className="text-muted">Giỏ hàng đang trống.</p>
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/products/" className="btn-primary">
              Tiếp tục mua sắm
            </Link>
            <Link href="/global-order/" className="btn-secondary">
              Đặt hộ quốc tế
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="min-w-0 space-y-3">
            {items.map((item) => {
              const product = catalogService.getProductBySlugSync(item.slug);
              if (!product || product.selling_price === null) return null;
              const unitPrice = unitPriceForCartLine(product, items, item.slug) ?? product.selling_price;
              return (
                <div
                  key={`${item.slug}-${item.variantLabel || ""}`}
                  className="flex gap-4 border border-line bg-white p-4"
                >
                  <div className="h-24 w-24 overflow-hidden bg-stone">
                    <ProductImage fileName={product.images[0]} alt={product.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${product.slug}/`}
                      className="font-semibold text-foreground"
                    >
                      {product.name}
                    </Link>
                    {item.variantLabel ? (
                      <p className="text-sm text-muted">{item.variantLabel}</p>
                    ) : null}
                    <p className="tabular-price mt-1 text-sm">
                      {formatVnd(unitPrice)}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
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
                      <span className="tabular-price">{item.quantity}</span>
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
                        aria-label="Xóa sản phẩm"
                        className="ml-auto inline-flex h-11 w-11 items-center justify-center text-muted"
                        onClick={() => removeItem(item.slug, item.variantLabel)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <aside className="h-fit min-w-0 border border-line bg-white p-5">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Tạm tính</span>
              <span className="tabular-price">{formatVnd(subtotal)}</span>
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-muted">Phí giao hàng</span>
              <span className="tabular-price">
                {shippingFee === 0 ? "Miễn phí" : formatVnd(shippingFee)}
              </span>
            </div>
            <div className="mt-4 flex justify-between text-lg font-semibold text-foreground">
              <span>Tổng cộng</span>
              <span className="tabular-price">{formatVnd(total)}</span>
            </div>
            <Link href="/checkout/" className="btn-primary mt-5 w-full">
              Tiến hành thanh toán
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

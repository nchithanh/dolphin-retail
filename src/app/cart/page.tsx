"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "@/context/cart-context";
import { company, FREE_SHIPPING_THRESHOLD } from "@/data/company";
import { unitPriceForCartLine } from "@/lib/catalog-meta";
import { formatVnd } from "@/lib/format";
import { parsePositiveInt } from "@/lib/stock";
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
    restoreItem,
    hydrated,
    stockIssues,
  } = useCart();
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  function clearDraft(lineKey: string) {
    setDrafts((current) => {
      if (!(lineKey in current)) return current;
      const next = { ...current };
      delete next[lineKey];
      return next;
    });
  }

  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  if (!hydrated) {
    return (
      <div className="container-page py-16" role="status">
        <p className="text-sm text-muted">Đang tải giỏ hàng…</p>
      </div>
    );
  }

  return (
    <div className="container-page min-w-0 py-8">
      <p className="text-xs text-muted">
        <Link href="/">Trang chủ</Link> / <span className="font-semibold text-foreground">Giỏ hàng nội địa</span>
      </p>
      <h1 className="headline mt-2 text-[22px] md:text-[28px]">Giỏ hàng nội địa</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Giỏ này chỉ dành cho hàng giao 1–3 ngày. Sản phẩm đặt hộ quốc tế đi theo trang Đặt hộ Amazon.
      </p>

      {items.length > 0 ? (
        <div className="surface mt-6 p-4">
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

      {stockIssues.length > 0 ? (
        <div className="callout callout-warning mt-4">
          <div>
            <p className="font-semibold">Có dòng vượt tồn kho</p>
            <ul className="mt-1 list-disc pl-5">
              {stockIssues.map((issue) => (
                <li key={issue.slug}>
                  {issue.name}: kho còn {issue.stock} {issue.unit}, giỏ đang có {issue.quantity} {issue.unit}.
                </li>
              ))}
            </ul>
            <p className="mt-2">
              Giảm số lượng hoặc{" "}
              <Link href="/sourcing/" className="inline-link">
                liên hệ đặt số lượng lớn
              </Link>
              . Hotline / Zalo {company.phone}.
            </p>
          </div>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="surface mt-6 p-8 text-center">
          <p className="text-muted">Giỏ hàng đang trống.</p>
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/products/?channel=domestic" className="btn-primary">
              Xem hàng có sẵn
            </Link>
            <Link href="/global-order/" className="btn-secondary">
              Đặt hộ Amazon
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
              const lineKey = `${item.slug}-${item.variantLabel || ""}`;
              const draft = drafts[lineKey] ?? String(item.quantity);
              const parsed = parsePositiveInt(draft);
              const skuQty = items
                .filter((row) => row.slug === item.slug)
                .reduce((sum, row) => sum + row.quantity, 0);
              const overStock = product.stock_qty !== null && skuQty > product.stock_qty;
              const atStockLimit = product.stock_qty !== null && skuQty >= product.stock_qty;
              return (
                <div key={lineKey} className="surface flex min-w-0 gap-4 p-4">
                  <div className="h-24 w-24 shrink-0 overflow-hidden bg-[#F5F2EC]">
                    <ProductImage fileName={product.images[0]} alt="" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="tabular-nums text-xs font-bold text-brand-deep">{product.sku}</p>
                    <Link href={`/products/${product.slug}/`} className="font-semibold">
                      {product.name}
                    </Link>
                    {item.variantLabel ? <p className="text-sm text-muted">{item.variantLabel}</p> : null}
                    <p className="tabular-price mt-1 text-sm">{formatVnd(unitPrice)}</p>
                    {product.stock_qty !== null ? (
                      <p className="mt-1 text-xs text-muted">
                        Kho còn {product.stock_qty} {product.unit}
                        {product.variants.length > 0 ? " cho mọi biến thể của SKU này." : ""}
                      </p>
                    ) : null}
                    {overStock ? (
                      <p className="mt-1 text-xs font-semibold text-terracotta">
                        Số lượng đang vượt tồn kho. Giảm xuống tối đa {product.stock_qty} {product.unit}.
                      </p>
                    ) : atStockLimit ? (
                      <p className="mt-1 text-xs font-semibold text-terracotta">
                        Đã đạt tồn kho tối đa {product.stock_qty} {product.unit}.
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <div className={`qty-stepper ${overStock || parsed === null ? "is-error" : ""}`}>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Giảm số lượng ${product.name}`}
                          onClick={() => {
                            const result = updateQuantity(item.slug, item.quantity - 1, item.variantLabel);
                            if (!result.ok) {
                              toast.error(result.message);
                              return;
                            }
                            clearDraft(lineKey);
                          }}
                        >
                          −
                        </button>
                        <input
                          className="qty-input"
                          inputMode="numeric"
                          aria-label={`Số lượng ${product.name}`}
                          value={draft}
                          onChange={(event) =>
                            setDrafts((current) => ({ ...current, [lineKey]: event.target.value }))
                          }
                          onBlur={() => {
                            if (parsed === null) {
                              toast.error("Nhập số lượng là số nguyên từ 1 trở lên.");
                              setDrafts((current) => ({ ...current, [lineKey]: String(item.quantity) }));
                              return;
                            }
                            const result = updateQuantity(item.slug, parsed, item.variantLabel);
                            if (!result.ok) {
                              toast.error(result.message);
                              setDrafts((current) => ({ ...current, [lineKey]: String(item.quantity) }));
                              return;
                            }
                            clearDraft(lineKey);
                          }}
                        />
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label={`Tăng số lượng ${product.name}`}
                          disabled={atStockLimit}
                          onClick={() => {
                            const result = updateQuantity(item.slug, item.quantity + 1, item.variantLabel);
                            if (!result.ok) {
                              toast.error(result.message);
                              return;
                            }
                            clearDraft(lineKey);
                          }}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Xóa ${product.name}`}
                        className="btn-secondary"
                        onClick={() => {
                          const snapshot = { ...item };
                          const removed = removeItem(item.slug, item.variantLabel);
                          if (!removed.ok) {
                            toast.error(removed.message);
                            return;
                          }
                          clearDraft(lineKey);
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
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <aside className="surface h-fit min-w-0 p-5">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Tạm tính</span>
              <span className="tabular-price">{formatVnd(subtotal)}</span>
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-muted">Phí giao hàng</span>
              <span className="tabular-price">{shippingFee === 0 ? "Miễn phí" : formatVnd(shippingFee)}</span>
            </div>
            <div className="mt-4 flex justify-between text-lg font-semibold">
              <span>Tổng cộng</span>
              <span className="tabular-price">{formatVnd(total)}</span>
            </div>
            {stockIssues.length > 0 ? (
              <p className="mt-4 text-sm font-semibold text-terracotta">
                Chưa thể thanh toán khi còn dòng vượt tồn kho.
              </p>
            ) : (
              <Link href="/checkout/" className="btn-primary mt-5 w-full">
                Tiến hành thanh toán
              </Link>
            )}
            <Link href="/sourcing/" className="btn-secondary mt-2 w-full">
              Liên hệ đặt số lượng lớn
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

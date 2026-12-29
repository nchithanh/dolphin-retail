"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, GitCompare, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { getCategory } from "@/data/categories";
import { company } from "@/data/company";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import { formatTierRange, unitPriceForQuantity } from "@/lib/catalog-meta";
import { formatVnd } from "@/lib/format";
import { estimateGlobalOrder } from "@/lib/global-estimate";
import {
  A4_BOX_OPTION,
  isA4Product,
  isContactPriceVariant,
  parsePositiveInt,
} from "@/lib/stock";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import { ProductImage } from "./product-image";
import { ProductCard } from "./product-card";

export function ProductDetail({
  product,
  related,
}: {
  product: StorefrontProduct;
  related: StorefrontProduct[];
}) {
  const { addItem, items } = useCart();
  const { openCart } = useUi();
  const compare = useCompare();
  const [quantityInput, setQuantityInput] = useState("1");
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(product.variants.map((variant) => [variant.id, variant.options[0]])),
  );

  const category = getCategory(product.category);
  const quoteOnly = isQuoteOnly(product);
  const globalOrder = isGlobalOrder(product);
  const variantLabel = useMemo(
    () => product.variants.map((variant) => selected[variant.id]).join(" · "),
    [product.variants, selected],
  );
  const contactPrice = isContactPriceVariant(product, variantLabel);
  const quantity = parsePositiveInt(quantityInput);
  const inCart = items.filter((item) => item.slug === product.slug).reduce((sum, item) => sum + item.quantity, 0);
  const stock = product.stock_qty;
  const remaining = stock !== null ? Math.max(0, stock - inCart) : null;
  const overStock = Boolean(quantity && remaining !== null && quantity > remaining);
  const unitPrice = quantity ? unitPriceForQuantity(product, inCart + quantity) : product.selling_price;
  const lineTotal = unitPrice && quantity ? unitPrice * quantity : null;
  const globalEstimate =
    globalOrder && product.selling_price
      ? estimateGlobalOrder({ currency: "VND", unitPrice: product.selling_price, quantity: 1 })
      : null;

  function addToCart() {
    if (contactPrice) return;
    if (!quantity) {
      toast.error("Nhập số lượng là số nguyên từ 1 trở lên.");
      return;
    }
    const result = addItem(product.slug, quantity, variantLabel || undefined);
    if (!result.ok) {
      toast.error(result.message || "Không thêm được vào giỏ.");
      return;
    }
    toast.success("Đã thêm vào giỏ", {
      description: `${product.shortName}${variantLabel ? ` · ${variantLabel}` : ""}`,
      action: { label: "Xem giỏ", onClick: openCart },
    });
  }

  const facts = [
    ["Mã SKU", product.sku],
    ["Đơn vị tính / MOQ", `${product.unit} · MOQ ${product.moq} ${product.unit}`],
    ...product.specs.map((spec) => [spec.label, spec.value] as [string, string]),
    ["Xuất xứ / Bảo hành", `${product.origin} · ${product.warranty}`],
    ["Đổi trả", product.return_policy],
    ["Hóa đơn VAT", product.vat_invoice ? "Có hỗ trợ xuất hóa đơn VAT" : "Không xuất VAT trên luồng này"],
  ];

  return (
    <div className={`container-page min-w-0 py-4 ${compare.slugs.length > 0 ? "pb-40" : "pb-28"} md:pb-10`}>
      <p className="text-xs text-muted">
        <Link href="/">Trang chủ</Link>
        <span className="mx-2">/</span>
        <Link href={`/products/?category=${product.category}`}>{category?.name}</Link>
        <span className="mx-2">/</span>
        <span className="tabular-nums font-semibold text-foreground">{product.sku}</span>
      </p>

      <div className="mt-3 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)]">
        <div className="surface overflow-hidden">
          <div className="aspect-square bg-[#F5F2EC]">
            <ProductImage fileName={product.images[0]} alt={product.name} priority />
          </div>
          {product.highlights.length > 0 ? (
            <p className="border-t border-line px-4 py-3 text-[13px] text-muted">
              <strong className="text-foreground">Điểm nổi bật: </strong>
              {product.highlights.join(" · ")}
            </p>
          ) : null}
        </div>

        <div className="min-w-0">
          <div className="surface flex flex-col gap-4 p-4 md:p-5">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="tabular-nums text-xs font-bold text-brand-deep">SKU: {product.sku}</span>
                {stock !== null ? (
                  <span className="badge badge-success">Sẵn kho · Còn {stock} {product.unit}</span>
                ) : null}
                <span className="badge badge-neutral">{product.lead_time}</span>
                {product.vat_invoice ? <span className="badge badge-neutral">Xuất VAT</span> : null}
              </div>
              <h1 className="headline text-[22px] md:text-[28px]">{product.name}</h1>
              <p className="mt-2 text-[13px] text-muted">{product.summary}</p>
            </div>

            {product.selling_price !== null ? (
              <div className="rounded-[4px] border border-line bg-[var(--color-bg)] p-3">
                <div className="mb-2 flex flex-wrap items-baseline gap-2">
                  <span className="tabular-nums text-[26px] font-extrabold">
                    {contactPrice ? "Liên hệ giá" : formatVnd(unitPrice ?? product.selling_price)}
                  </span>
                  {!contactPrice ? (
                    <span className="text-xs text-muted">/ {product.unit}</span>
                  ) : (
                    <span className="text-xs text-muted">Quy cách thùng 5 ream chưa có giá niêm yết</span>
                  )}
                  {product.compare_at_price && !contactPrice ? (
                    <span className="ml-auto text-xs text-muted line-through">
                      {formatVnd(product.compare_at_price)}
                    </span>
                  ) : null}
                </div>
                {globalOrder ? (
                  <p className="text-xs text-muted">
                    Giá hàng tham khảo, chưa gồm phí đặt hộ, vận chuyển QT & hải quan.
                    {globalEstimate ? ` Tổng tạm tính cho 1 sản phẩm: ${formatVnd(globalEstimate.estimatedTotal)}.` : ""}
                  </p>
                ) : product.orderType === "buy_now" && product.price_tiers.length > 0 && !contactPrice ? (
                  <div className="grid gap-2 sm:grid-cols-3">
                    {product.price_tiers.map((tier) => {
                      const active =
                        quantity !== null &&
                        inCart + quantity >= tier.minQty &&
                        (tier.maxQty === null || inCart + quantity <= tier.maxQty);
                      return (
                        <div
                          key={`${tier.minQty}-${tier.maxQty}`}
                          className={`rounded-[4px] border bg-white p-2 ${active ? "border-2 border-brand" : "border-[var(--color-border-strong)]"}`}
                        >
                          <p className={`text-xs ${active ? "font-bold text-brand-deep" : "text-muted"}`}>
                            {formatTierRange(tier.minQty, tier.maxQty, product.unit)}
                            {active ? " (Đang chọn)" : ""}
                          </p>
                          <p className="tabular-nums text-sm font-extrabold">
                            {formatVnd(tier.unitPrice)}/{product.unit}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
                {isA4Product(product) && !contactPrice ? (
                  <p className="mt-2 text-xs text-muted">Giá 69.000 ₫ chỉ áp dụng cho 1 ream.</p>
                ) : null}
              </div>
            ) : (
              <p className="text-lg font-bold">Liên hệ báo giá</p>
            )}

            {product.variants.map((variant) => (
              <div key={variant.id}>
                <p className="mb-2 text-[13px] font-semibold">
                  {variant.name}: <strong className="text-brand-deep">{selected[variant.id]}</strong>
                </p>
                <div className="flex flex-wrap gap-2">
                  {variant.options.map((option) => {
                    const pressed = selected[variant.id] === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        className="variant-chip"
                        aria-pressed={pressed}
                        onClick={() => setSelected((current) => ({ ...current, [variant.id]: option }))}
                      >
                        {pressed ? <Check size={14} /> : null}
                        {option}
                        {isA4Product(product) && option === A4_BOX_OPTION ? " · Liên hệ giá" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {!quoteOnly && !globalOrder && !contactPrice ? (
              <div>
                <label className="mb-1.5 block text-[13px] font-semibold" htmlFor="pdp-qty">
                  Số lượng {stock !== null ? <span className="font-normal text-muted">(tối đa {stock} {product.unit})</span> : null}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`qty-stepper ${overStock || quantity === null ? "is-error" : ""}`}>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label="Giảm số lượng"
                      onClick={() => setQuantityInput(String(Math.max(1, (quantity ?? 1) - 1)))}
                    >
                      −
                    </button>
                    <input
                      id="pdp-qty"
                      className="qty-input"
                      inputMode="numeric"
                      value={quantityInput}
                      onChange={(event) => setQuantityInput(event.target.value)}
                      aria-invalid={overStock || quantity === null}
                    />
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label="Tăng số lượng"
                      onClick={() => setQuantityInput(String((quantity ?? 0) + 1))}
                    >
                      +
                    </button>
                  </div>
                  {remaining !== null && remaining > 0 && overStock ? (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setQuantityInput(String(remaining))}
                    >
                      Đặt tối đa {remaining} {product.unit}
                    </button>
                  ) : null}
                </div>
                {quantity === null ? (
                  <p className="mt-2 text-xs font-semibold text-terracotta">Nhập số lượng là số nguyên từ 1 trở lên.</p>
                ) : null}
                {overStock && stock !== null ? (
                  <p className="mt-2 text-xs font-semibold text-terracotta">
                    {remaining === 0
                      ? `Giỏ đã có đủ ${stock} ${product.unit} còn trong kho. Không thể thêm nữa. Vui lòng giảm số lượng trong giỏ hoặc gửi yêu cầu báo giá sỉ.`
                      : `Kho chỉ còn ${stock} ${product.unit}. Không thể thêm ${quantity} ${product.unit} vào giỏ hàng. Vui lòng giảm số lượng hoặc gửi yêu cầu báo giá sỉ.`}
                  </p>
                ) : null}
              </div>
            ) : null}

            {contactPrice ? (
              <div className="callout callout-warning">
                Quy cách thùng 5 ream chưa có giá niêm yết. Không thể thêm vào giỏ theo giá 1 ream.
                Liên hệ hotline / Zalo {company.phone} để được báo giá.
              </div>
            ) : null}

            <div className="hidden flex-wrap gap-2 md:flex">
              {quoteOnly ? (
                <Link href={`/sourcing/?product=${product.slug}`} className="btn-primary">
                  Gửi yêu cầu RFQ
                </Link>
              ) : globalOrder ? (
                <Link
                  href={`/global-order/?sku=${product.slug}${variantLabel ? `&variant=${encodeURIComponent(variantLabel)}` : ""}`}
                  className="btn-primary"
                >
                  Tính phí đặt hộ
                </Link>
              ) : contactPrice ? (
                <a href={company.zaloUrl} target="_blank" rel="noreferrer" className="btn-primary">
                  Liên hệ giá thùng 5 ream
                </a>
              ) : (
                <button
                  type="button"
                  onClick={addToCart}
                  className="btn-primary"
                  disabled={overStock || quantity === null}
                >
                  <ShoppingBag size={18} />
                  {overStock ? "Thêm vào giỏ hàng (Đã khóa)" : `Thêm vào giỏ${lineTotal ? ` · ${formatVnd(lineTotal)}` : ""}`}
                </button>
              )}
              {overStock ? (
                <Link href={`/sourcing/?product=${product.slug}`} className="btn-secondary">
                  Liên hệ đặt sỉ
                </Link>
              ) : null}
              <button type="button" className="btn-secondary" onClick={() => compare.toggle(product.slug)}>
                <GitCompare size={16} />
                {compare.has(product.slug) ? "Bỏ so sánh" : "So sánh"}
              </button>
            </div>
            {variantLabel ? (
              <p className="text-xs text-muted">
                Đã chọn: {variantLabel}
                {stock !== null ? ` · Số lượng tối đa: ${stock} ${product.unit}.` : ""}
              </p>
            ) : null}
          </div>

          <section className="surface mt-5 overflow-hidden">
            <div className="border-b border-line px-4 py-3 font-bold">Thông số kỹ thuật & Chính sách</div>
            <table className="data-table">
              <tbody>
                {facts.map(([label, value]) => (
                  <tr key={label}>
                    <th className="w-[38%]">{label}</th>
                    <td className={label === "Mã SKU" ? "tabular-nums" : ""}>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </div>

      <section className="mt-5">
        <h2 className="text-base font-semibold">Mô tả</h2>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">{product.description}</p>
      </section>

      {related.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-base font-semibold">Sản phẩm cùng ngành hàng</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-white p-2 md:hidden">
        {quoteOnly ? (
          <Link href={`/sourcing/?product=${product.slug}`} className="btn-primary w-full">
            Gửi yêu cầu RFQ
          </Link>
        ) : globalOrder ? (
          <Link href={`/global-order/?sku=${product.slug}`} className="btn-primary w-full">
            Tính phí đặt hộ
          </Link>
        ) : contactPrice ? (
          <a href={company.zaloUrl} className="btn-primary w-full">
            Liên hệ giá
          </a>
        ) : (
          <div className="grid gap-2">
            <button type="button" onClick={addToCart} className="btn-primary w-full" disabled={overStock || quantity === null}>
              {overStock ? "Thêm vào giỏ hàng (Đã khóa)" : "Thêm vào giỏ"}
            </button>
            <button type="button" className="btn-secondary w-full" onClick={() => compare.toggle(product.slug)}>
              So sánh
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

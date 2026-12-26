"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus } from "lucide-react";
import { getCategory } from "@/data/categories";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import {
  STOCK_STATUS_LABEL,
  SUPPLY_CHANNEL_LABEL,
  formatTierRange,
  supplyChannelOf,
  unitPriceForQuantity,
} from "@/lib/catalog-meta";
import { formatVnd } from "@/lib/format";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import { Price } from "./price";
import { ProductCard } from "./product-card";
import { ProductImage } from "./product-image";

export function ProductDetail({
  product,
  related,
}: {
  product: StorefrontProduct;
  related: StorefrontProduct[];
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const { openCart } = useUi();
  const compare = useCompare();
  const [quantity, setQuantity] = useState(Math.max(1, product.moq > 1 && product.orderType === "buy_now" ? 1 : 1));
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
  const globalHref = `/global-order/?sku=${product.slug}${
    variantLabel ? `&variant=${encodeURIComponent(variantLabel)}` : ""
  }`;

  function addToCart() {
    const added = addItem(product.slug, quantity, variantLabel || undefined);
    if (added) openCart();
  }

  function buyNow() {
    const added = addItem(product.slug, quantity, variantLabel || undefined);
    if (added) router.push("/checkout/");
  }

  const facts = [
    ["Mã SKU", product.sku],
    ["Đơn vị tính", product.unit],
    ["MOQ", `${product.moq} ${product.unit}`],
    ["Tình trạng hàng", `${STOCK_STATUS_LABEL[product.stock_status]}${product.stock_qty !== null ? ` · ${product.stock_qty}` : ""}`],
    ["Thời gian giao", product.lead_time],
    ["Hình thức cung ứng", SUPPLY_CHANNEL_LABEL[supplyChannelOf(product)]],
    ["Xuất xứ", product.origin],
    ["Bảo hành", product.warranty],
    ["Đổi trả", product.return_policy],
    ["Hóa đơn VAT", product.vat_invoice ? "Có hỗ trợ xuất hóa đơn VAT" : "Không xuất VAT trên luồng này"],
  ];

  return (
    <div
      className={`container-page min-w-0 py-4 md:pb-10 ${
        compare.slugs.length > 0 ? "pb-64" : "pb-44"
      }`}
    >
      <p className="text-sm text-muted">
        <Link href="/products/">Catalog</Link>
        <span className="mx-2">/</span>
        {category?.name}
        <span className="mx-2">/</span>
        <span className="tabular-nums">{product.sku}</span>
      </p>

      <div className="mt-3 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="min-w-0 border border-line bg-white">
          <div className="aspect-square bg-stone">
            <ProductImage fileName={product.images[0]} alt={product.name} priority />
          </div>
        </div>

        <div className="min-w-0">
          <p className="tabular-nums text-xs font-semibold text-brand">{product.sku}</p>
          <h1 className="headline mt-1 text-2xl">{product.name}</h1>
          <p className="mt-2 text-sm leading-6 text-muted">{product.summary}</p>
          <div className="mt-3">
            <Price product={product} size="lg" unitPrice={unitPriceForQuantity(product, quantity)} />
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="data-table">
              <tbody>
                {facts.map(([label, value]) => (
                  <tr key={label}>
                    <th className="w-[160px]">{label}</th>
                    <td className={label === "Mã SKU" || label === "MOQ" ? "tabular-nums" : ""}>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {product.variants.map((variant) => (
            <div key={variant.id} className="mt-3">
              <p className="mb-1 text-sm font-medium">{variant.name}</p>
              <div className="flex flex-wrap gap-1.5">
                {variant.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelected((current) => ({ ...current, [variant.id]: option }))}
                    className={`border px-2 py-1 text-sm ${
                      selected[variant.id] === option
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-white"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {!quoteOnly && !globalOrder ? (
            <div className="mt-3 flex items-center gap-2">
              <p className="text-sm font-medium">Số lượng</p>
              <div className="inline-flex items-center border border-line bg-white">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  className="inline-flex h-10 w-10 items-center justify-center"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                >
                  <Minus size={16} />
                </button>
                <span className="tabular-price w-8 text-center">{quantity}</span>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  className="inline-flex h-10 w-10 items-center justify-center"
                  onClick={() => setQuantity((value) => value + 1)}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ) : null}

          <div className="mt-4 hidden flex-wrap gap-2 md:flex">
            {quoteOnly ? (
              <Link href={`/sourcing/?product=${product.slug}`} className="btn-primary">
                Thêm vào RFQ
              </Link>
            ) : globalOrder ? (
              <Link href={globalHref} className="btn-primary">
                Ước tính & đặt cọc
              </Link>
            ) : (
              <>
                <button type="button" onClick={addToCart} className="btn-secondary">
                  Thêm vào giỏ
                </button>
                <button type="button" onClick={buyNow} className="btn-primary">
                  Mua ngay
                </button>
              </>
            )}
            <button type="button" className="btn-secondary" onClick={() => compare.toggle(product.slug)}>
              {compare.has(product.slug) ? "Bỏ so sánh" : "Thêm so sánh"}
            </button>
          </div>
        </div>
      </div>

      <section className="mt-5 grid gap-4 lg:grid-cols-2">
        <div>
          <h2 className="mb-2 text-sm font-semibold">Quy cách & thông số kỹ thuật</h2>
          <div className="overflow-x-auto">
          <table className="data-table">
            <tbody>
              {product.specs.map((spec) => (
                <tr key={spec.label}>
                  <th className="w-[180px]">{spec.label}</th>
                  <td>{spec.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
        <div>
          <h2 className="mb-2 text-sm font-semibold">Bảng bậc giá theo số lượng</h2>
          <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Số lượng</th>
                <th className="num">Đơn giá</th>
              </tr>
            </thead>
            <tbody>
              {product.price_tiers.length === 0 ? (
                <tr>
                  <td colSpan={2}>Giá chốt theo báo giá B2B.</td>
                </tr>
              ) : (
                product.price_tiers.map((tier) => (
                  <tr key={`${tier.minQty}-${tier.maxQty}`}>
                    <td className="tabular-nums">{formatTierRange(tier.minQty, tier.maxQty, product.unit)}</td>
                    <td className="num tabular-nums">{formatVnd(tier.unitPrice)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      </section>

      <section className="mt-5">
        <h2 className="text-sm font-semibold">Mô tả</h2>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">{product.description}</p>
      </section>

      {related.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-sm font-semibold">SKU cùng ngành hàng</h2>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-white p-2 md:hidden">
        <div className="mb-2">
          <Price product={product} unitPrice={unitPriceForQuantity(product, quantity)} />
        </div>
        {quoteOnly ? (
          <Link href={`/sourcing/?product=${product.slug}`} className="btn-primary w-full">
            Yêu cầu báo giá
          </Link>
        ) : globalOrder ? (
          <Link href={globalHref} className="btn-primary w-full">
            Ước tính & đặt cọc
          </Link>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={addToCart} className="btn-secondary">
              Thêm vào giỏ
            </button>
            <button type="button" onClick={buyNow} className="btn-primary">
              Mua ngay
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { toast } from "sonner";
import { getCategory } from "@/data/categories";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import {
  LEAD_TIME_BUCKET_LABEL,
  STOCK_STATUS_LABEL,
  SUPPLY_CHANNEL_LABEL,
  defaultVariantLabel,
  supplyChannelOf,
  wholesalePrice,
} from "@/lib/catalog-meta";
import { formatVnd } from "@/lib/format";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: StorefrontProduct }) {
  const category = getCategory(product.category);
  const quoteOnly = isQuoteOnly(product);
  const globalOrder = isGlobalOrder(product);
  const { addItem } = useCart();
  const { openCart } = useUi();
  const compare = useCompare();
  const wholesale = wholesalePrice(product);

  function addToCart() {
    const added = addItem(product.slug, 1, defaultVariantLabel(product));
    if (!added) {
      toast.error("Sản phẩm này không thuộc giỏ giao nhanh nội địa.");
      return;
    }
    toast.success("Đã thêm vào giỏ", {
      description: product.shortName,
      action: { label: "Xem giỏ", onClick: openCart },
    });
  }

  return (
    <article className="flex h-full min-w-0 flex-col border border-line bg-white">
      <Link href={`/products/${product.slug}/`} className="relative block aspect-[4/3] overflow-hidden bg-stone">
        <ProductImage fileName={product.images[0]} alt={product.name} />
      </Link>
      <div className="flex flex-1 flex-col p-2.5">
        <p className="tabular-nums text-[11px] font-semibold text-brand">{product.sku}</p>
        <Link href={`/products/${product.slug}/`} className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug">
          {product.name}
        </Link>
        <p className="mt-1 line-clamp-2 text-[12px] text-muted">{product.summary}</p>
        <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
          <div>
            <dt className="text-muted">ĐVT</dt>
            <dd className="font-medium">{product.unit}</dd>
          </div>
          <div>
            <dt className="text-muted">MOQ</dt>
            <dd className="tabular-nums font-medium">{product.moq}</dd>
          </div>
          <div>
            <dt className="text-muted">Giá lẻ</dt>
            <dd className="tabular-nums font-semibold">
              {product.selling_price === null ? "Báo giá" : formatVnd(product.selling_price)}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Giá sỉ</dt>
            <dd className="tabular-nums font-medium">
              {wholesale === null ? "—" : formatVnd(wholesale)}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Kho</dt>
            <dd>
              {STOCK_STATUS_LABEL[product.stock_status]}
              {product.stock_qty !== null ? (
                <span className="tabular-nums"> · {product.stock_qty}</span>
              ) : null}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Giao</dt>
            <dd className="tabular-nums">{LEAD_TIME_BUCKET_LABEL[product.lead_time_bucket]}</dd>
          </div>
        </dl>
        <p className="mt-2 text-[11px] text-muted">
          {category?.shortName} · {SUPPLY_CHANNEL_LABEL[supplyChannelOf(product)]} · VAT{" "}
          {product.vat_invoice ? "có" : "không"} · {product.origin}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1 text-[12px]">
            <input
              type="checkbox"
              checked={compare.has(product.slug)}
              onChange={() => compare.toggle(product.slug)}
            />
            So sánh
          </label>
          {quoteOnly ? (
            <Link href={`/sourcing/?product=${product.slug}`} className="text-[12px] font-semibold text-brand">
              RFQ
            </Link>
          ) : globalOrder ? (
            <Link href={`/global-order/?sku=${product.slug}`} className="text-[12px] font-semibold text-brand">
              Đặt hộ
            </Link>
          ) : (
            <button type="button" onClick={addToCart} className="text-[12px] font-semibold text-brand">
              Thêm giỏ
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

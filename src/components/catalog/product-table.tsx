"use client";

import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import {
  LEAD_TIME_BUCKET_LABEL,
  STOCK_STATUS_LABEL,
  bestWholesaleTier,
  defaultVariantLabel,
  isB2bSku,
  moqWholesalePrice,
  wholesaleSavingsPercent,
} from "@/lib/catalog-meta";
import { formatVnd } from "@/lib/format";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import { SavingsBadge } from "@/components/product/savings-badge";
import { QuickRfqButton } from "@/components/sourcing/quick-rfq-button";

export function ProductTable({ products }: { products: StorefrontProduct[] }) {
  const compare = useCompare();
  const { addItem } = useCart();
  const { openCart } = useUi();

  return (
    <div className="overflow-x-auto border border-line bg-white">
      <table className="data-table min-w-[1100px]">
        <thead>
          <tr>
            <th>SS</th>
            <th>SKU</th>
            <th>Tên & quy cách</th>
            <th>ĐVT</th>
            <th className="num">Giá lẻ</th>
            <th className="num">Giá MOQ / sỉ</th>
            <th>Giao hàng</th>
            <th>VAT</th>
            <th>Kho</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const quoteOnly = isQuoteOnly(product);
            const globalOrder = isGlobalOrder(product);
            const wholesale = moqWholesalePrice(product);
            const bestTier = bestWholesaleTier(product);
            const savings = wholesaleSavingsPercent(product);
            return (
              <tr key={product.slug}>
                <td>
                  <input
                    type="checkbox"
                    checked={compare.has(product.slug)}
                    onChange={() => compare.toggle(product.slug)}
                    aria-label={`So sánh ${product.sku}`}
                  />
                </td>
                <td className="tabular-nums font-semibold">
                  <Link href={`/products/${product.slug}/`} className="text-brand">
                    {product.sku}
                  </Link>
                </td>
                <td>
                  <Link href={`/products/${product.slug}/`} className="font-medium">
                    {product.name}
                  </Link>
                  <p className="text-muted">{product.summary}</p>
                </td>
                <td>{product.unit}</td>
                <td className="num tabular-nums font-semibold">
                  {product.selling_price === null ? "Báo giá" : formatVnd(product.selling_price)}
                </td>
                <td className="num tabular-nums">
                  <span className="font-semibold text-brand-deep">
                    {wholesale === null ? "—" : formatVnd(wholesale)}
                  </span>
                  <span className="block text-muted">MOQ {product.moq}</span>
                  {bestTier &&
                  product.selling_price !== null &&
                  bestTier.unitPrice < product.selling_price &&
                  bestTier.unitPrice !== wholesale ? (
                    <span className="mt-0.5 block text-muted">
                      Sỉ từ {bestTier.minQty} {product.unit}: {formatVnd(bestTier.unitPrice)}
                    </span>
                  ) : null}
                  {savings ? (
                    <span className="mt-1 flex justify-end">
                      <SavingsBadge percent={savings} />
                    </span>
                  ) : null}
                </td>
                <td className="tabular-nums">{LEAD_TIME_BUCKET_LABEL[product.lead_time_bucket]}</td>
                <td>{product.vat_invoice ? "Có" : "Không"}</td>
                <td>
                  {STOCK_STATUS_LABEL[product.stock_status]}
                  {product.stock_qty !== null ? (
                    <span className="tabular-nums text-muted"> · {product.stock_qty}</span>
                  ) : null}
                </td>
                <td>
                  <div className="flex flex-col items-start gap-1">
                    {isB2bSku(product) ? <QuickRfqButton slug={product.slug} compact /> : null}
                    {quoteOnly ? (
                      <Link href={`/sourcing/?product=${product.slug}`} className="font-semibold text-brand">
                        RFQ
                      </Link>
                    ) : globalOrder ? (
                      <Link href={`/global-order/?sku=${product.slug}`} className="font-semibold text-brand">
                        Đặt hộ
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="font-semibold text-brand"
                        onClick={() => {
                          const added = addItem(product.slug, 1, defaultVariantLabel(product));
                          if (!added) {
                            toast.error("SKU này không thuộc giỏ nội địa.");
                            return;
                          }
                          toast.success("Đã thêm vào giỏ", {
                            description: product.sku,
                            action: { label: "Xem giỏ", onClick: openCart },
                          });
                        }}
                      >
                        Thêm giỏ
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

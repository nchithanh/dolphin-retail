"use client";

import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import {
  LEAD_TIME_BUCKET_LABEL,
  STOCK_STATUS_LABEL,
  defaultVariantLabel,
  wholesalePrice,
} from "@/lib/catalog-meta";
import { formatVnd } from "@/lib/format";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";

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
            <th className="num">Giá sỉ/MOQ</th>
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
            const wholesale = wholesalePrice(product);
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
                <td className="num tabular-nums">
                  {product.selling_price === null ? "Báo giá" : formatVnd(product.selling_price)}
                </td>
                <td className="num tabular-nums">
                  {wholesale === null ? "—" : formatVnd(wholesale)}
                  <span className="block text-muted">MOQ {product.moq}</span>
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
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

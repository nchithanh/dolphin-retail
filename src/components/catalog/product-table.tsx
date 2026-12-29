"use client";

import Link from "next/link";
import { toast } from "sonner";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import { catalogTierNote } from "@/lib/catalog-meta";
import { formatVnd } from "@/lib/format";
import { isA4Product } from "@/lib/stock";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";

export function ProductTable({ products }: { products: StorefrontProduct[] }) {
  const compare = useCompare();
  const { addItem } = useCart();
  const { openCart } = useUi();

  return (
    <div className="overflow-x-auto rounded-[4px] border border-line bg-white" tabIndex={0} aria-label="Bảng sản phẩm, cuộn ngang để xem thêm cột">
      <table className="data-table min-w-[980px]">
        <thead>
          <tr>
            <th>So sánh</th>
            <th>SKU</th>
            <th>Tên & quy cách</th>
            <th className="num">Giá</th>
            <th>Bậc giá</th>
            <th>Kho</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const quoteOnly = isQuoteOnly(product);
            const globalOrder = isGlobalOrder(product);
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
                <td className="num tabular-nums font-semibold">
                  {product.selling_price === null ? "Liên hệ báo giá" : formatVnd(product.selling_price)}
                  {isA4Product(product) ? <span className="block text-xs font-normal text-muted">1 ream</span> : null}
                </td>
                <td className="text-xs text-muted">{catalogTierNote(product) || "—"}</td>
                <td className="tabular-nums">
                  {product.stock_qty !== null ? product.stock_qty : "—"}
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
                  ) : product.variants.length > 0 || isA4Product(product) ? (
                    <Link href={`/products/${product.slug}/`} className="font-semibold text-brand">
                      Chọn quy cách
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="font-semibold text-brand"
                      onClick={() => {
                        const result = addItem(product.slug, 1);
                        if (!result.ok) {
                          toast.error(result.message || "Không thêm được vào giỏ.");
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

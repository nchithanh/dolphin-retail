"use client";

import Link from "next/link";
import { catalogService } from "@/services/catalog.service";
import { formatVnd } from "@/lib/format";
import { lowestTierNote } from "@/lib/catalog-meta";

export function SourcingCatalog() {
  const products = catalogService
    .listProductsSync()
    .filter(
      (product) =>
        product.orderType === "rfq" || product.category === "industrial-supplies",
    );

  return (
    <section className="surface min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <h2 className="text-base font-bold">Bảng giá tham khảo vật tư công nghiệp & nhà máy ({products.length} SKU)</h2>
          <p className="text-sm text-muted">Chọn vật tư để điền vào biểu mẫu báo giá bên dưới.</p>
        </div>
        <a href="#rfq-form" className="btn-primary">
          Đi tới form yêu cầu báo giá
        </a>
      </div>

      <div className="hidden overflow-x-auto md:block" tabIndex={0} aria-label="Bảng vật tư B2B, cuộn ngang để xem thêm cột">
        <table className="data-table min-w-[860px]">
          <thead>
            <tr>
              <th>Mã SKU</th>
              <th>Tên vật tư & quy cách</th>
              <th className="num">MOQ</th>
              <th className="num">Đơn giá tại MOQ</th>
              <th className="num">Bậc sỉ tốt nhất</th>
              <th>Chứng từ</th>
              <th className="num">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const last = product.price_tiers[product.price_tiers.length - 1];
              return (
                <tr key={product.slug}>
                  <td className="tabular-nums font-semibold">
                    <Link href={`/products/${product.slug}/`} className="text-brand">
                      {product.sku}
                    </Link>
                  </td>
                  <td>
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-xs text-muted">{product.summary}</p>
                  </td>
                  <td className="num tabular-nums">
                    {product.moq} {product.unit}
                  </td>
                  <td className="num tabular-nums font-semibold">
                    {product.selling_price === null ? "Liên hệ" : `${formatVnd(product.selling_price)}/${product.unit}`}
                  </td>
                  <td className="num text-sm">
                    {last ? `Từ ${last.minQty} ${product.unit}: ${formatVnd(last.unitPrice)}` : "—"}
                  </td>
                  <td>
                    <span className="badge badge-neutral">
                      {product.vat_invoice ? "VAT" : "Không VAT"}
                      {product.sku === "DM-IND-001" ? " · CO/CQ" : ""}
                    </span>
                  </td>
                  <td className="num">
                    <Link href={`/sourcing/?product=${product.slug}#rfq-form`} className="btn-secondary">
                      Chọn báo giá
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 p-3 md:hidden">
        {products.map((product) => (
          <article key={product.slug} className="border border-line p-3">
            <p className="tabular-nums text-xs font-bold text-brand-deep">{product.sku}</p>
            <h3 className="mt-1 text-sm font-semibold">{product.name}</h3>
            <p className="mt-1 text-xs text-muted">
              MOQ {product.moq} {product.unit}
              {product.selling_price !== null ? ` · ${formatVnd(product.selling_price)}/${product.unit}` : ""}
            </p>
            {lowestTierNote(product) ? <p className="mt-1 text-xs text-muted">{lowestTierNote(product)}</p> : null}
            <p className="mt-1 text-xs text-muted">
              {product.vat_invoice ? "Có hỗ trợ VAT" : "Không xuất VAT"}
              {product.sku === "DM-IND-001" ? " · CO/CQ theo lô khi yêu cầu" : ""}
            </p>
            <Link href={`/sourcing/?product=${product.slug}#rfq-form`} className="btn-secondary mt-3 w-full">
              Chọn báo giá
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

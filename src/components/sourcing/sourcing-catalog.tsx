"use client";

import Link from "next/link";
import { catalogService } from "@/services/catalog.service";
import { formatVnd } from "@/lib/format";
import { formatTierRange } from "@/lib/catalog-meta";
import { QuickRfqButton } from "@/components/sourcing/quick-rfq-button";

export function SourcingCatalog() {
  const products = catalogService
    .listProductsSync()
    .filter(
      (product) =>
        product.orderType === "rfq" || product.category === "industrial-supplies",
    );

  return (
    <section className="min-w-0">
      <h2 className="text-base font-semibold">Bảng vật tư công nghiệp & nhà máy</h2>
      <p className="mt-1 text-sm text-muted">
        SKU, quy cách kỹ thuật, MOQ, bậc giá tham khảo, lead time và VAT. Thêm vào RFQ để gửi sản lượng.
      </p>
      <div className="mt-3 overflow-x-auto border border-line bg-white">
        <table className="data-table min-w-[860px]">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Quy cách kỹ thuật</th>
              <th className="num">MOQ</th>
              <th>Bậc giá tham khảo</th>
              <th>Năng lực / Lead time</th>
              <th>VAT</th>
              <th>RFQ</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.slug}>
                <td className="tabular-nums font-semibold">
                  <Link href={`/products/${product.slug}/`} className="text-brand">
                    {product.sku}
                  </Link>
                  <p className="font-medium text-foreground">{product.shortName}</p>
                </td>
                <td>
                  {product.specs
                    .slice(0, 4)
                    .map((spec) => `${spec.label}: ${spec.value}`)
                    .join(" · ")}
                </td>
                <td className="num tabular-nums">
                  {product.moq} {product.unit}
                </td>
                <td className="tabular-nums">
                  {product.price_tiers
                    .map(
                      (tier) =>
                        `${formatTierRange(tier.minQty, tier.maxQty, product.unit)} ${formatVnd(tier.unitPrice)}`,
                    )
                    .join(" · ")}
                </td>
                <td>{product.lead_time}</td>
                <td>{product.vat_invoice ? "Có" : "Không"}</td>
                <td>
                  <div className="flex flex-col items-start gap-1">
                    <QuickRfqButton slug={product.slug} compact />
                    <Link
                      href={`/sourcing/?product=${product.slug}`}
                      className="font-semibold text-brand"
                    >
                      RFQ đầy đủ
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

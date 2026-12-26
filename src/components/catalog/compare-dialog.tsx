"use client";

import { catalogService } from "@/services/catalog.service";
import { useCompare } from "@/context/compare-context";
import {
  LEAD_TIME_BUCKET_LABEL,
  STOCK_STATUS_LABEL,
  SUPPLY_CHANNEL_LABEL,
  formatTierRange,
  supplyChannelOf,
} from "@/lib/catalog-meta";
import { formatVnd } from "@/lib/format";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function CompareDialog() {
  const { slugs, compareOpen, closeCompare } = useCompare();
  const products = slugs
    .map((slug) => catalogService.getProductBySlugSync(slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  const specLabels = Array.from(
    new Set(products.flatMap((product) => product.specs.map((spec) => spec.label))),
  );

  return (
    <Dialog open={compareOpen} onOpenChange={(open) => (!open ? closeCompare() : undefined)}>
      <DialogContent className="max-h-[90vh] w-[min(1100px,calc(100%-16px))] overflow-auto p-4">
        <DialogHeader>
          <DialogTitle>So sánh nhanh SKU</DialogTitle>
          <DialogDescription>
            Đối chiếu giá lẻ, bậc MOQ, thông số kỹ thuật, xuất xứ, giao hàng, bảo hành và VAT.
          </DialogDescription>
        </DialogHeader>
        {products.length < 2 ? (
          <p className="text-sm text-muted">Chọn 2–4 SKU từ catalog để mở bảng so sánh.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[720px]">
              <thead>
                <tr>
                  <th>Hạng mục</th>
                  {products.map((product) => (
                    <th key={product.slug}>{product.sku}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Tên hàng</td>
                  {products.map((product) => (
                    <td key={product.slug}>{product.name}</td>
                  ))}
                </tr>
                <tr>
                  <td>Giá lẻ</td>
                  {products.map((product) => (
                    <td key={product.slug} className="tabular-nums">
                      {product.selling_price === null ? "Báo giá" : formatVnd(product.selling_price)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>Bậc giá MOQ</td>
                  {products.map((product) => (
                    <td key={product.slug} className="tabular-nums">
                      {product.price_tiers.length === 0
                        ? `MOQ ${product.moq} ${product.unit}`
                        : product.price_tiers
                            .map(
                              (tier) =>
                                `${formatTierRange(tier.minQty, tier.maxQty, product.unit)}: ${formatVnd(tier.unitPrice)}`,
                            )
                            .join(" · ")}
                    </td>
                  ))}
                </tr>
                {specLabels.map((label) => (
                  <tr key={label}>
                    <td>{label}</td>
                    {products.map((product) => (
                      <td key={product.slug}>
                        {product.specs.find((spec) => spec.label === label)?.value ?? "—"}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td>Xuất xứ</td>
                  {products.map((product) => (
                    <td key={product.slug}>{product.origin}</td>
                  ))}
                </tr>
                <tr>
                  <td>Thời gian giao</td>
                  {products.map((product) => (
                    <td key={product.slug}>
                      {product.lead_time} ({LEAD_TIME_BUCKET_LABEL[product.lead_time_bucket]})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>Bảo hành / đổi trả</td>
                  {products.map((product) => (
                    <td key={product.slug}>
                      {product.warranty} {product.return_policy}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>VAT</td>
                  {products.map((product) => (
                    <td key={product.slug}>{product.vat_invoice ? "Có xuất VAT" : "Không xuất VAT"}</td>
                  ))}
                </tr>
                <tr>
                  <td>Kho / cung ứng</td>
                  {products.map((product) => (
                    <td key={product.slug}>
                      {STOCK_STATUS_LABEL[product.stock_status]} ·{" "}
                      {SUPPLY_CHANNEL_LABEL[supplyChannelOf(product)]}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

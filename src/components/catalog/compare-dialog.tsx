"use client";

import { catalogService } from "@/services/catalog.service";
import { useCompare } from "@/context/compare-context";
import {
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
import type { StorefrontProduct } from "@/types/commerce";

function tierLines(product: StorefrontProduct) {
  if (product.price_tiers.length === 0) return [`MOQ ${product.moq} ${product.unit}`];
  return product.price_tiers.map(
    (tier) => `${formatTierRange(tier.minQty, tier.maxQty, product.unit)}: ${formatVnd(tier.unitPrice)}`,
  );
}

function compareRows(products: StorefrontProduct[]) {
  const specLabels = Array.from(
    new Set(products.flatMap((product) => product.specs.map((spec) => spec.label))),
  );

  return [
    {
      label: "Giá lẻ",
      values: products.map((product) =>
        product.selling_price === null ? "Báo giá" : formatVnd(product.selling_price),
      ),
    },
    {
      label: "Bậc giá MOQ",
      values: products.map((product) => tierLines(product)),
    },
    ...specLabels.map((label) => ({
      label,
      values: products.map((product) => product.specs.find((spec) => spec.label === label)?.value ?? "—"),
    })),
    { label: "Xuất xứ", values: products.map((product) => product.origin) },
    { label: "Thời gian giao", values: products.map((product) => product.lead_time) },
    {
      label: "Bảo hành / đổi trả",
      values: products.map((product) => `${product.warranty} ${product.return_policy}`),
    },
    {
      label: "VAT",
      values: products.map((product) => (product.vat_invoice ? "Có xuất VAT" : "Không xuất VAT")),
    },
    {
      label: "Kho / cung ứng",
      values: products.map(
        (product) => `${STOCK_STATUS_LABEL[product.stock_status]} · ${SUPPLY_CHANNEL_LABEL[supplyChannelOf(product)]}`,
      ),
    },
  ];
}

export function CompareDialog() {
  const { slugs, compareOpen, closeCompare } = useCompare();
  const products = slugs
    .map((slug) => catalogService.getProductBySlugSync(slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  const specLabels = Array.from(
    new Set(products.flatMap((product) => product.specs.map((spec) => spec.label))),
  );
  const rows = compareRows(products);
  const mobileColumns =
    products.length <= 2
      ? `repeat(${Math.max(products.length, 1)}, minmax(0, 1fr))`
      : `repeat(${products.length}, 46cqw)`;

  return (
    <Dialog open={compareOpen} onOpenChange={(open) => (!open ? closeCompare() : undefined)}>
      <DialogContent
        className="max-h-[90vh] w-[min(1100px,calc(100%-16px))] overflow-auto p-4 max-md:overflow-hidden"
        onOpenAutoFocus={(event) => {
          if (!window.matchMedia("(max-width: 767px)").matches) return;
          const close = (event.currentTarget as HTMLElement).querySelector<HTMLElement>('button[aria-label="Đóng"]');
          if (!close) return;
          event.preventDefault();
          close.focus();
        }}
      >
        <DialogHeader className="max-md:pr-12">
          <DialogTitle>So sánh nhanh SKU</DialogTitle>
          <DialogDescription>
            Đối chiếu giá, bậc giá theo số lượng, thông số kỹ thuật, xuất xứ, giao hàng, bảo hành và VAT.
          </DialogDescription>
        </DialogHeader>
        {products.length < 2 ? (
          <p className="text-sm text-muted">Chọn 2–4 SKU từ catalog để mở bảng so sánh.</p>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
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
                        {product.lead_time}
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
            <div
              className="@container mt-3 max-h-[min(62vh,34rem)] overflow-auto px-2 outline-offset-0 md:hidden"
              tabIndex={0}
              role="region"
              aria-label="Bảng so sánh SKU"
            >
              <div
                role="table"
                aria-label="So sánh thuộc tính theo SKU"
                className={products.length > 2 ? "w-max min-w-full" : "w-full"}
              >
                <div className="sticky top-0 z-10 border-b border-line bg-white pb-2">
                  <div role="row" className="grid gap-2" style={{ gridTemplateColumns: mobileColumns }}>
                    {products.map((product) => (
                      <div
                        key={product.slug}
                        role="columnheader"
                        className="min-w-0 break-words text-xs font-bold tracking-[0.04em] text-[var(--color-text-secondary)]"
                      >
                        {product.sku}
                      </div>
                    ))}
                  </div>
                  <div role="row" className="mt-2">
                    <div
                      role="rowheader"
                      className="sticky left-0 w-[100cqw] bg-white text-xs font-semibold text-muted"
                    >
                      Tên hàng
                    </div>
                    <div className="mt-1 grid gap-2" style={{ gridTemplateColumns: mobileColumns }}>
                      {products.map((product) => (
                        <div key={product.slug} role="cell" className="min-w-0 break-words text-sm font-semibold">
                          <span className="sr-only">{product.sku}: </span>
                          {product.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                {rows.map((row) => (
                  <div key={row.label} role="row" className="border-b border-line py-2">
                    <div
                      role="rowheader"
                      className="sticky left-0 w-[100cqw] bg-white text-xs font-semibold text-muted"
                    >
                      {row.label}
                    </div>
                    <div className="mt-1 grid gap-2" style={{ gridTemplateColumns: mobileColumns }}>
                      {products.map((product, index) => (
                        <div key={product.slug} role="cell" className="min-w-0 break-words text-sm tabular-nums">
                          <span className="sr-only">
                            {product.sku}, {row.label}:{" "}
                          </span>
                          {Array.isArray(row.values[index])
                            ? row.values[index].map((line) => {
                                const separator = line.indexOf(": ");
                                const range = separator === -1 ? line : line.slice(0, separator);
                                const price = separator === -1 ? null : line.slice(separator + 2);
                                return (
                                  <span key={line} className="block">
                                    <span className="whitespace-nowrap">{range}</span>
                                    {price ? `: ${price}` : null}
                                  </span>
                                );
                              })
                            : row.values[index]}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

import Link from "next/link";
import { categories } from "@/data/categories";
import { company } from "@/data/company";
import { catalogService } from "@/services/catalog.service";
import { pageMetadata } from "@/lib/seo";
import { formatVnd } from "@/lib/format";
import {
  LEAD_TIME_BUCKET_LABEL,
  STOCK_STATUS_LABEL,
  SUPPLY_CHANNEL_LABEL,
  supplyChannelOf,
  wholesalePrice,
} from "@/lib/catalog-meta";

export const metadata = pageMetadata(
  "Catalog tiện ích B2B/B2C",
  "Dolphin Mart: catalog SKU nội địa, đặt hộ Amazon 2–4 tuần và báo giá vật tư nhà máy. Vận hành bởi Dolphin Software.",
);

export default function HomePage() {
  const products = catalogService.listProductsSync();
  const featured = products.filter((product) => product.featured).slice(0, 12);

  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="container-page grid gap-4 py-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-end">
          <div>
            <p className="eyebrow">DOLPHIN MART · vận hành bởi Dolphin Software</p>
            <h1 className="headline mt-1 text-2xl md:text-3xl">
              Catalog SKU tiện ích cho cửa hàng, nhà máy và đặt hộ Amazon
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
              Tra cứu mã SKU, quy cách, bậc giá MOQ, tồn kho, thời gian giao và VAT.
              Ba luồng tách biệt: nội địa 1–3 ngày, Amazon 2–4 tuần, báo giá B2B.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              ["/products/", "Nội địa", "1–3 ngày"],
              ["/global-order/", "Amazon", "2–4 tuần"],
              ["/sourcing/", "B2B RFQ", "Theo lô"],
            ].map(([href, title, note]) => (
              <Link key={href} href={href} className="border border-line bg-mist px-2 py-3">
                <p className="text-sm font-semibold">{title}</p>
                <p className="tabular-nums mt-1 text-[11px] text-muted">{note}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="container-page py-4">
          <div className="mb-2 flex items-end justify-between gap-3">
            <h2 className="text-base font-semibold">Ngành hàng</h2>
            <Link href="/products/" className="text-sm font-semibold text-brand">
              Mở catalog đầy đủ
            </Link>
          </div>
          <div className="hidden overflow-x-auto md:block">
            <table className="data-table min-w-[720px]">
              <thead>
                <tr>
                  <th>Mã nhóm</th>
                  <th>Ngành hàng</th>
                  <th>Đối tượng</th>
                  <th>Hình thức</th>
                  <th className="num">SKU</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.slug}>
                    <td className="tabular-nums font-medium">{category.priority}</td>
                    <td>
                      <p className="font-semibold">{category.name}</p>
                      <p className="text-muted">{category.description}</p>
                    </td>
                    <td>{category.audience}</td>
                    <td>{category.positioning}</td>
                    <td className="num tabular-nums">
                      {products.filter((product) => product.category === category.slug).length}
                    </td>
                    <td>
                      <Link
                        href={
                          category.slug === "global-products"
                            ? "/global-order/"
                            : category.slug === "industrial-supplies"
                              ? "/sourcing/"
                              : `/products/?category=${category.slug}`
                        }
                        className="font-semibold text-brand"
                      >
                        Xem
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-2 md:hidden">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={
                  category.slug === "global-products"
                    ? "/global-order/"
                    : category.slug === "industrial-supplies"
                      ? "/sourcing/"
                      : `/products/?category=${category.slug}`
                }
                className="border border-line bg-mist p-3"
              >
                <p className="text-sm font-semibold">{category.name}</p>
                <p className="mt-1 text-xs text-muted">{category.positioning}</p>
                <p className="tabular-nums mt-1 text-xs text-brand">
                  {products.filter((product) => product.category === category.slug).length} SKU
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-4">
        <div className="mb-2 flex items-end justify-between gap-3">
          <h2 className="text-base font-semibold">SKU nổi bật</h2>
          <Link href="/products/?view=table" className="text-sm font-semibold text-brand">
            Xem dạng bảng
          </Link>
        </div>
        <div className="hidden overflow-x-auto border border-line bg-white md:block">
          <table className="data-table min-w-[980px]">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Tên & quy cách</th>
                <th>ĐVT</th>
                <th className="num">Giá lẻ</th>
                <th className="num">Giá sỉ/MOQ</th>
                <th>Giao hàng</th>
                <th>VAT</th>
                <th>Kho</th>
                <th>Cung ứng</th>
              </tr>
            </thead>
            <tbody>
              {featured.map((product) => (
                <tr key={product.slug}>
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
                    {product.selling_price === null ? "—" : formatVnd(product.selling_price)}
                  </td>
                  <td className="num tabular-nums">
                    {wholesalePrice(product) === null
                      ? `MOQ ${product.moq}`
                      : `${formatVnd(wholesalePrice(product) ?? 0)} · MOQ ${product.moq}`}
                  </td>
                  <td className="tabular-nums">{LEAD_TIME_BUCKET_LABEL[product.lead_time_bucket]}</td>
                  <td>{product.vat_invoice ? "Có" : "Không"}</td>
                  <td>
                    {STOCK_STATUS_LABEL[product.stock_status]}
                    {product.stock_qty !== null ? (
                      <span className="tabular-nums text-muted"> · {product.stock_qty}</span>
                    ) : null}
                  </td>
                  <td>{SUPPLY_CHANNEL_LABEL[supplyChannelOf(product)]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid gap-2 md:hidden">
          {featured.slice(0, 6).map((product) => (
            <Link
              key={product.slug}
              href={`/products/${product.slug}/`}
              className="border border-line bg-white p-3"
            >
              <p className="tabular-nums text-xs font-semibold text-brand">{product.sku}</p>
              <p className="text-sm font-semibold">{product.name}</p>
              <p className="tabular-nums mt-1 text-xs text-muted">
                {product.selling_price === null ? "Báo giá" : formatVnd(product.selling_price)} · MOQ{" "}
                {product.moq} {product.unit} · {LEAD_TIME_BUCKET_LABEL[product.lead_time_bucket]}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-white">
        <div className="container-page grid gap-3 py-4 md:grid-cols-3">
          <div className="border border-line p-3">
            <p className="text-sm font-semibold">Liên hệ vận hành</p>
            <p className="mt-1 text-sm text-muted">
              {company.representative} · {company.phone} · {company.email}
            </p>
          </div>
          <div className="border border-line p-3">
            <p className="text-sm font-semibold">Pháp lý</p>
            <p className="mt-1 text-sm text-muted">
              MST {company.taxCode} · ĐKKD {company.businessLicense}
            </p>
          </div>
          <div className="border border-line p-3">
            <p className="text-sm font-semibold">Zalo báo giá</p>
            <a href={company.zaloUrl} className="mt-1 inline-block text-sm font-semibold text-brand">
              {company.zaloUrl}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

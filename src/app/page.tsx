import Link from "next/link";
import { categories } from "@/data/categories";
import { company } from "@/data/company";
import { catalogService } from "@/services/catalog.service";
import { pageMetadata } from "@/lib/seo";
import { formatVnd } from "@/lib/format";
import { CATEGORY_ICONS } from "@/lib/catalog-icons";
import {
  LEAD_TIME_BUCKET_LABEL,
  STOCK_STATUS_LABEL,
  SUPPLY_CHANNEL_LABEL,
  bestWholesaleTier,
  moqWholesalePrice,
  supplyChannelOf,
  wholesaleSavingsPercent,
} from "@/lib/catalog-meta";
import { HomeHero } from "@/components/home/home-hero";
import { TrustStrip } from "@/components/home/trust-strip";
import { ProductCard } from "@/components/product/product-card";
import { SavingsBadge } from "@/components/product/savings-badge";

export const metadata = pageMetadata(
  "Catalog tiện ích B2B/B2C",
  "Dolphin Mart: catalog SKU nội địa, đặt hộ Amazon 2–4 tuần và báo giá vật tư nhà máy. Vận hành bởi Dolphin Software.",
);

export default function HomePage() {
  const products = catalogService.listProductsSync();
  const featured = products.filter((product) => product.featured).slice(0, 12);
  const featuredCards = featured.slice(0, 8);

  return (
    <div>
      <HomeHero />
      <TrustStrip />

      <section className="container-page py-2.5">
        <div className="mb-2 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">SKU nổi bật</h2>
            <p className="mt-0.5 hidden text-sm text-muted sm:block">
              Ảnh studio, giá lẻ, giá MOQ và mức tiết kiệm tính từ bậc giá thật.
            </p>
          </div>
          <Link href="/products/" className="text-sm font-semibold text-brand">
            Mở catalog
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {featuredCards.map((product) => (
            <ProductCard key={product.slug} product={product} compact />
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-white">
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
                {categories.map((category) => {
                  const Icon = CATEGORY_ICONS[category.slug];
                  return (
                    <tr key={category.slug}>
                      <td className="tabular-nums font-medium">{category.priority}</td>
                      <td>
                        <p className="flex items-center gap-2 font-semibold">
                          <Icon size={15} className="text-brand" />
                          {category.name}
                        </p>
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
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="grid gap-2 md:hidden">
            {categories.map((category) => {
              const Icon = CATEGORY_ICONS[category.slug];
              return (
                <Link
                  key={category.slug}
                  href={
                    category.slug === "global-products"
                      ? "/global-order/"
                      : category.slug === "industrial-supplies"
                        ? "/sourcing/"
                        : `/products/?category=${category.slug}`
                  }
                  className="flex min-h-11 items-start gap-3 border border-line bg-mist p-3"
                >
                  <Icon size={18} className="mt-0.5 text-brand" />
                  <span>
                    <span className="block text-sm font-semibold">{category.name}</span>
                    <span className="mt-1 block text-xs text-muted">{category.positioning}</span>
                    <span className="tabular-nums mt-1 block text-xs text-brand">
                      {products.filter((product) => product.category === category.slug).length} SKU
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-page py-4">
        <div className="mb-2 flex items-end justify-between gap-3">
          <h2 className="text-base font-semibold">Tra cứu nhanh SKU</h2>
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
                <th className="num">Giá MOQ / sỉ</th>
                <th>Giao hàng</th>
                <th>VAT</th>
                <th>Kho</th>
                <th>Cung ứng</th>
              </tr>
            </thead>
            <tbody>
              {featured.map((product) => {
                const wholesale = moqWholesalePrice(product);
                const bestTier = bestWholesaleTier(product);
                const savings = wholesaleSavingsPercent(product);
                return (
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
                      {wholesale === null
                        ? `MOQ ${product.moq}`
                        : `${formatVnd(wholesale)} · MOQ ${product.moq}`}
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
                    <td>{SUPPLY_CHANNEL_LABEL[supplyChannelOf(product)]}</td>
                  </tr>
                );
              })}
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

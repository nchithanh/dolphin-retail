import Link from "next/link";
import { FeaturedProductActions } from "@/components/home/featured-product-actions";
import { ProductImage } from "@/components/product/product-image";
import { SUPPLY_CHANNEL_LABEL, formatTierRange, supplyChannelOf } from "@/lib/catalog-meta";
import { cn } from "@/lib/cn";
import { formatVnd } from "@/lib/format";
import type { StorefrontProduct } from "@/types/commerce";

function DomesticPrice({ product, soldOut }: { product: StorefrontProduct; soldOut: boolean }) {
  return (
    <>
      {product.selling_price === null ? (
        <p className="text-xl font-bold leading-7">Liên hệ báo giá</p>
      ) : (
        <p className="tabular-price whitespace-nowrap text-[32px] font-extrabold leading-10">
          {formatVnd(product.selling_price)}
          <span className="ml-1 text-sm font-medium text-muted">/ {product.unit}</span>
        </p>
      )}
      <p className="text-sm text-muted">
        {soldOut ? (
          <span className="badge badge-error">Hết hàng</span>
        ) : (
          <>
            Còn {product.stock_qty} {product.unit}, giao trong{" "}
            <span className="whitespace-nowrap">1–3 ngày</span>
          </>
        )}
      </p>
    </>
  );
}

function AmazonPrice({ product }: { product: StorefrontProduct }) {
  return (
    <>
      <p className="tabular-price text-xl font-bold leading-7">
        <span className="text-sm font-medium text-muted">Giá tham khảo </span>
        <span className="whitespace-nowrap">
          {product.selling_price === null ? "đang cập nhật" : formatVnd(product.selling_price)}
        </span>
      </p>
      <p className="text-sm text-muted">
        Chưa gồm phí đặt hộ, vận chuyển quốc tế và hải quan. Giao dự kiến{" "}
        <span className="whitespace-nowrap">2–4 tuần</span>.
      </p>
    </>
  );
}

function B2bPrice({ product }: { product: StorefrontProduct }) {
  return (
    <>
      <p className="text-base font-bold">
        MOQ {product.moq} {product.unit}
      </p>
      {product.price_tiers.length > 0 ? (
        <table className="w-full border-collapse text-sm">
          <caption className="pb-2 text-left text-muted">Giá tham khảo theo số lượng</caption>
          <thead>
            <tr className="border-b border-[var(--color-border-strong)]">
              <th scope="col" className="py-2 pr-4 text-left font-semibold">
                Số lượng
              </th>
              <th scope="col" className="py-2 text-right font-semibold">
                Đơn giá / {product.unit}
              </th>
            </tr>
          </thead>
          <tbody>
            {product.price_tiers.map((tier) => (
              <tr key={tier.minQty} className="border-b border-line">
                <th scope="row" className="whitespace-nowrap py-2 pr-4 text-left font-normal">
                  {formatTierRange(tier.minQty, tier.maxQty, product.unit)}
                </th>
                <td className="tabular-price whitespace-nowrap py-2 text-right font-semibold">
                  {formatVnd(tier.unitPrice)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </>
  );
}

function FeaturedProduct({ product, wide }: { product: StorefrontProduct; wide: boolean }) {
  const channel = supplyChannelOf(product);
  const soldOut = channel === "domestic" && product.stock_qty !== null && product.stock_qty <= 0;

  return (
    <article
      className={cn(
        "grid min-w-0 content-start gap-4 md:grid-cols-2 md:gap-8",
        wide ? "lg:col-span-3" : "lg:col-span-2 lg:grid-cols-1 lg:gap-4",
      )}
    >
      <Link
        href={`/products/${product.slug}/`}
        tabIndex={-1}
        aria-hidden
        className={cn(
          "block aspect-[4/3] self-start overflow-hidden rounded-[4px] bg-[var(--color-surface-subtle)]",
          wide ? "lg:aspect-[4/5]" : "lg:aspect-[3/2]",
        )}
      >
        <ProductImage fileName={product.images[0]} alt={product.name} />
      </Link>
      <div className="flex min-w-0 flex-col gap-3">
        <p className="text-sm text-muted">
          {SUPPLY_CHANNEL_LABEL[channel]}, mã <span className="whitespace-nowrap">{product.sku}</span>
        </p>
        <h3 className="text-xl font-semibold leading-7">
          <Link
            href={`/products/${product.slug}/`}
            className="hover:text-brand-ink hover:underline active:text-brand-deep"
          >
            {product.name}
          </Link>
        </h3>
        {channel === "domestic" ? <DomesticPrice product={product} soldOut={soldOut} /> : null}
        {channel === "amazon" ? <AmazonPrice product={product} /> : null}
        {channel === "b2b" ? <B2bPrice product={product} /> : null}
        <div className="pt-1">
          <FeaturedProductActions product={product} soldOut={soldOut} />
        </div>
      </div>
    </article>
  );
}

/** `rows`: mỗi hàng 2 sản phẩm, hàng lẻ chia 60/40, hàng chẵn 40/60. `null` = lỗi tải dữ liệu. */
export function FeaturedProducts({ rows }: { rows: StorefrontProduct[][] | null }) {
  const products = rows?.flat() ?? [];

  return (
    <section aria-labelledby="home-featured-heading" className="shell py-8 md:py-12 lg:py-16">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <h2 id="home-featured-heading" className="headline text-2xl leading-8 lg:text-[32px] lg:leading-10">
          Sản phẩm tiêu biểu
        </h2>
        {products.length > 0 ? (
          <Link
            href="/products/"
            className="inline-link inline-flex min-h-11 items-center text-sm font-semibold hover:text-brand active:text-brand-ink"
          >
            Xem toàn bộ danh mục
          </Link>
        ) : null}
      </div>

      {products.length === 0 ? (
        <div className="mt-4 border-y border-line py-8">
          <p role={rows === null ? "alert" : undefined} className="text-base">
            {rows === null ? "Không tải được sản phẩm tiêu biểu." : "Chưa có sản phẩm tiêu biểu."}
          </p>
          <Link
            href="/products/"
            className="inline-link mt-2 inline-flex min-h-11 items-center text-sm font-semibold hover:text-brand active:text-brand-ink"
          >
            Xem toàn bộ danh mục
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-12 lg:mt-8 lg:gap-16">
          {rows
            ?.filter((row) => row.length > 0)
            .map((row, rowIndex) => (
              <div key={row[0].slug} className="grid gap-12 lg:grid-cols-5 lg:gap-8">
                {row.map((product, index) => (
                  <FeaturedProduct
                    key={product.slug}
                    product={product}
                    wide={rowIndex % 2 === 0 ? index === 0 : index === 1}
                  />
                ))}
              </div>
            ))}
        </div>
      )}
    </section>
  );
}

import Link from "next/link";
import { ProductImage } from "@/components/product/product-image";
import { FREE_SHIPPING_THRESHOLD } from "@/data/company";
import { formatVnd } from "@/lib/format";
import type { StorefrontProduct } from "@/types/commerce";

export function HomeHero({ product }: { product?: StorefrontProduct }) {
  return (
    <section
      aria-labelledby="home-hero-heading"
      className="shell grid items-center gap-8 py-8 md:py-12 lg:grid-cols-5 lg:py-16"
    >
      <div className="min-w-0 lg:col-span-3 lg:pr-8">
        <h1
          id="home-hero-heading"
          className="headline max-w-[16ch] text-[32px] leading-[40px] md:text-[40px] md:leading-[48px] xl:text-[56px] xl:leading-[64px]"
        >
          Đặt hàng có sẵn, nhận trong <span className="whitespace-nowrap">1–3 ngày</span>
        </h1>
        <p className="mt-4 max-w-[56ch] text-base leading-6 text-muted">
          Phụ kiện thú cưng và vật tư kinh doanh có sẵn trong kho, miễn phí giao nội địa cho đơn từ{" "}
          <span className="whitespace-nowrap">{formatVnd(FREE_SHIPPING_THRESHOLD)}</span>. Hàng Amazon
          và hàng nhà máy được đặt theo luồng riêng.
        </p>
        <div className="mt-8 flex flex-col gap-3 md:flex-row">
          <Link href="/products/?channel=domestic" className="btn-primary min-h-12 px-6">
            Mua hàng có sẵn
          </Link>
          <Link href="/sourcing/" className="btn-secondary min-h-12 px-6">
            Yêu cầu báo giá B2B
          </Link>
        </div>
      </div>
      <div className="aspect-[4/3] min-w-0 overflow-hidden rounded-[4px] bg-[var(--color-surface-subtle)] lg:col-span-2 lg:aspect-[5/4]">
        <ProductImage
          fileName={product?.images[0]}
          alt={product?.name ?? "Sản phẩm có sẵn tại Dolphin Mart"}
          priority
        />
      </div>
    </section>
  );
}

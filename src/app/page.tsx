import Link from "next/link";
import Image from "next/image";
import { categories } from "@/data/categories";
import { company } from "@/data/company";
import { getStorefrontProducts } from "@/lib/storefront";
import { brandLogoSrc } from "@/lib/paths";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { HomeMerchandising } from "@/components/home/home-merchandising";
import { EditorialImage } from "@/components/product/product-image";
import { BrandLockup } from "@/components/brand/brand-lockup";

const STANDARDS = [
  {
    title: "Dolphin trực tiếp kiểm định & bán",
    text: "Mỗi SKU đi qua một đầu mối Dolphin trước khi lên kệ.",
  },
  {
    title: "Không phải sàn trung gian nhiều shop",
    text: "Khách mua từ Dolphin Retail, không đối soát với nhiều người bán.",
  },
  {
    title: "Giá minh bạch & xuất VAT",
    text: "Giá bán lẻ rõ ràng, hóa đơn VAT cho đơn doanh nghiệp.",
  },
  {
    title: "Đổi trả một đầu mối qua Dolphin",
    text: "Hậu mãi, bảo hành và đổi trả do Dolphin chịu trách nhiệm.",
  },
];

export default function HomePage() {
  const products = getStorefrontProducts();
  const skuCount = (slug: string) =>
    products.filter((product) => product.category === slug).length;

  return (
    <div>
      <HeroCarousel />

      <section className="border-b border-line bg-white">
        <div className="container-page min-w-0 py-10">
          <div className="flex min-w-0 items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="eyebrow">Danh mục</p>
              <h2 className="headline mt-2 text-2xl md:text-3xl">
                Bốn nhóm hàng trên cùng một kệ Dolphin
              </h2>
            </div>
            <Link href="/products/" className="hidden text-sm font-semibold text-brand md:inline">
              Tất cả sản phẩm
            </Link>
          </div>
          <div className="mt-6 grid min-w-0 grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/products/?category=${category.slug}`}
                className="group min-w-0 border border-line bg-mist"
              >
                <div className="aspect-square overflow-hidden bg-stone">
                  <EditorialImage
                    fileName={category.image}
                    alt={category.name}
                    className="transition duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-3 md:p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
                    {skuCount(category.slug)} SKU
                  </p>
                  <h3 className="mt-1 text-sm font-semibold text-foreground md:text-base">
                    {category.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <HomeMerchandising />

      <section className="border-y border-line bg-white">
        <div className="container-page grid min-w-0 divide-y divide-line md:grid-cols-4 md:divide-x md:divide-y-0">
          {STANDARDS.map((item) => (
            <div key={item.title} className="min-w-0 px-0 py-6 md:px-5 md:py-8">
              <p className="text-sm font-semibold text-foreground">{item.title}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-midnight text-white">
        <Image
          src={brandLogoSrc()}
          alt=""
          width={280}
          height={280}
          unoptimized
          className="pointer-events-none absolute -right-6 top-1/2 h-52 w-52 -translate-y-1/2 opacity-15 md:h-64 md:w-64"
        />
        <div className="container-page relative grid min-w-0 gap-8 py-14 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:items-center">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
              Tìm nguồn / B2B RFQ
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-[-0.025em]">
              Cần hạt nhựa, vật tư cửa hàng hoặc hàng theo mẫu Amazon / Taobao?
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/75">
              Gửi quy cách, số lượng và lịch cần hàng. Dolphin phản hồi báo giá,
              chứng từ VAT và tiến độ giao. Hotline / Zalo {company.phone}.
            </p>
            <Link
              href="/sourcing/"
              className="mt-7 inline-flex min-h-12 items-center bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-ink"
            >
              Gửi yêu cầu tìm nguồn
            </Link>
          </div>
          <div className="min-w-0 text-sm leading-7 text-white/70">
            <BrandLockup href="" tone="dark" />
            <p className="mt-4">
              {company.parentBrand} · {company.parentTagline}
              <br />
              {company.retailLockup}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

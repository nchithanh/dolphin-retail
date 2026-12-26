import Link from "next/link";
import Image from "next/image";
import { categories } from "@/data/categories";
import { company } from "@/data/company";
import { catalogService } from "@/services/catalog.service";
import { brandLogoSrc } from "@/lib/paths";
import { pageMetadata } from "@/lib/seo";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { HomeMerchandising } from "@/components/home/home-merchandising";
import { EditorialImage } from "@/components/product/product-image";
import { BrandLockup } from "@/components/brand/brand-lockup";

export const metadata = pageMetadata(
  "Cửa hàng trực tiếp",
  "Dolphin Retail: mua hàng nội địa giao 1–3 ngày, đặt hộ quốc tế 2–4 tuần, và báo giá B2B một đầu mối.",
);

const TRACKS = [
  {
    href: "/products/",
    kicker: "Luồng 1",
    title: "Mua hàng nội địa",
    text: "Pet và vật tư cửa hàng, Dolphin bán trực tiếp, giao nhanh 1–3 ngày.",
    cta: "Xem sản phẩm nội địa",
  },
  {
    href: "/global-order/",
    kicker: "Luồng 2",
    title: "Đặt hộ quốc tế",
    text: "Amazon, Mỹ, Nhật, Taobao. Ước tính chi phí, đặt cọc 50–100%, giao 2–4 tuần.",
    cta: "Ước tính & đặt cọc",
  },
  {
    href: "/sourcing/",
    kicker: "Luồng 3",
    title: "Báo giá B2B",
    text: "Hạt nhựa, vật tư nhà máy và đơn sỉ. Gửi RFQ hoặc chat Zalo.",
    cta: "Gửi yêu cầu báo giá",
  },
];

const STANDARDS = [
  {
    title: "Dolphin trực tiếp kiểm định & bán",
    text: "Mỗi SKU đi qua một đầu mối Dolphin trước khi lên kệ.",
  },
  {
    title: "Ba luồng mua hàng tách biệt",
    text: "Giỏ nội địa, đặt hộ quốc tế và báo giá B2B không trộn lẫn.",
  },
  {
    title: "Giá minh bạch & xuất VAT",
    text: "Giá bán lẻ rõ ràng, hóa đơn VAT cho đơn doanh nghiệp.",
  },
  {
    title: "Đổi trả một đầu mối qua Dolphin",
    text: "Hậu mãi theo đúng chính sách từng luồng hàng.",
  },
];

export default function HomePage() {
  const products = catalogService.listProductsSync();
  const skuCount = (slug: string) =>
    products.filter((product) => product.category === slug).length;

  return (
    <div>
      <HeroCarousel />

      <section className="border-b border-line bg-white">
        <div className="container-page min-w-0 py-10">
          <p className="eyebrow">Ba cách mua tại Dolphin</p>
          <h2 className="headline mt-2 text-2xl md:text-3xl">
            Chọn đúng luồng trước khi đặt hàng
          </h2>
          <div className="mt-6 grid min-w-0 gap-3 md:grid-cols-3">
            {TRACKS.map((track) => (
              <Link
                key={track.href}
                href={track.href}
                className="min-w-0 border border-line bg-mist p-5 transition hover:border-brand"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                  {track.kicker}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-foreground">{track.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{track.text}</p>
                <p className="mt-4 text-sm font-semibold text-brand">{track.cta}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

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
              Báo giá B2B
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-[-0.025em]">
              Cần hạt nhựa, vật tư nhà máy hoặc đơn sỉ cửa hàng?
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/75">
              Gửi quy cách, số lượng và lịch cần hàng. Dolphin phản hồi báo giá,
              chứng từ VAT và tiến độ giao. Hotline / Zalo {company.phone}.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/sourcing/"
                className="inline-flex min-h-12 items-center bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-ink"
              >
                Gửi yêu cầu báo giá
              </Link>
              <Link
                href="/global-order/"
                className="inline-flex min-h-12 items-center border border-white/30 px-5 text-sm font-semibold text-white"
              >
                Đặt hộ quốc tế
              </Link>
            </div>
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

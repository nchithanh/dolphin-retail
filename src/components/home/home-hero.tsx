import Link from "next/link";
import { catalogService } from "@/services/catalog.service";
import { SUPPLY_TRACK_ICONS } from "@/lib/catalog-icons";
import { SkuSearch } from "@/components/search/sku-search";
import { ProductImage } from "@/components/product/product-image";

const TRACKS = [
  {
    href: "/products/",
    channel: "domestic" as const,
    title: "Mua nội địa giao nhanh (1–3 ngày)",
    detail: "Thú cưng & Vật tư kinh doanh",
    meta: "Giỏ nội địa · sẵn kho · xuất VAT",
    thumbs: ["bo-day-dat-phan-quang-vong-co-dem.webp", "giay-in-nhiet-k80x45-thung-50.webp"],
  },
  {
    href: "/global-order/",
    channel: "amazon" as const,
    title: "Đặt hộ Amazon & Quốc tế (2–4 tuần)",
    detail: "Tách giỏ, bảng phí từng dòng, cọc 50%/100%",
    meta: "Luồng riêng · không vào giỏ nội địa",
    thumbs: ["may-hut-bui-mini-khong-day.webp", "den-led-cam-bien-usb-c-gan-tu.webp"],
  },
  {
    href: "/sourcing/",
    channel: "b2b" as const,
    title: "Báo giá vật tư nhà máy (B2B RFQ)",
    detail: "MOQ lớn, xuất VAT, Zalo trực tiếp",
    meta: "Hạt nhựa, màng PE, vật tư công nghiệp",
    thumbs: ["hat-nhua-hdpe-nguyen-sinh-25kg.webp", "mang-pe-quan-pallet-50cm.webp"],
  },
];

export function HomeHero() {
  const products = catalogService.listProductsSync();
  const counts = {
    domestic: products.filter((product) => product.supply_channel === "domestic").length,
    amazon: products.filter((product) => product.supply_channel === "amazon").length,
    b2b: products.filter((product) => product.supply_channel === "b2b").length,
  };

  return (
    <section className="border-b border-line bg-white">
      <div className="container-page py-2.5 md:py-3">
        <p className="eyebrow">DOLPHIN MART · vận hành bởi Dolphin Software</p>
        <h1 className="headline mt-1 max-w-4xl text-2xl md:text-[26px] md:leading-8">
          Catalog SKU tiện ích cho cửa hàng, nhà máy và đặt hộ Amazon
        </h1>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-muted">
          Tra cứu mã SKU, quy cách, bậc giá MOQ, tồn kho, thời gian giao và VAT.
          Ba luồng tách biệt: nội địa 1–3 ngày, Amazon 2–4 tuần, báo giá B2B.
        </p>
        <div className="mt-2.5 max-w-3xl">
          <SkuSearch variant="hero" inputId="home-sku-search" />
        </div>
        <div className="mt-2.5 grid gap-2.5 md:grid-cols-3">
          {TRACKS.map((track) => {
            const Icon = SUPPLY_TRACK_ICONS[track.channel];
            return (
              <Link
                key={track.href}
                href={track.href}
                className="group flex min-w-0 flex-col border border-line bg-mist p-2.5 transition hover:border-brand hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center border border-line bg-white text-brand">
                    <Icon size={18} />
                  </span>
                  <div className="flex -space-x-2">
                    {track.thumbs.map((fileName) => (
                      <span
                        key={fileName}
                        className="h-11 w-11 overflow-hidden border border-white bg-stone"
                      >
                        <ProductImage fileName={fileName} alt="" />
                      </span>
                    ))}
                  </div>
                </div>
                <h2 className="mt-2 text-sm font-semibold leading-snug">{track.title}</h2>
                <p className="mt-1 text-[13px] text-muted">{track.detail}</p>
                <p className="tabular-nums mt-1.5 text-[12px] text-brand">
                  {counts[track.channel]} SKU · {track.meta}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

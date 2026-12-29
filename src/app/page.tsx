import Link from "next/link";
import { catalogService } from "@/services/catalog.service";
import { pageMetadata } from "@/lib/seo";
import { ProductCard } from "@/components/product/product-card";
import { EditorialImage } from "@/components/product/product-image";
import { company } from "@/data/company";

export const metadata = pageMetadata(
  "Cung ứng nội địa, đặt hộ Amazon, báo giá B2B và dịch vụ",
  "Dolphin Mart: 28 mã SKU, bốn luồng tách biệt gồm hàng nội địa, đặt hộ Amazon, báo giá B2B và tư vấn dịch vụ đối tác.",
);

export default function HomePage() {
  const products = catalogService.listProductsSync();
  const featuredSkus = ["DM-PET-001", "DM-BIZ-001", "DM-AMZ-002", "DM-IND-001"];
  const featured = featuredSkus
    .map((sku) => products.find((product) => product.sku === sku))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));
  const counts = {
    domestic: products.filter((product) => product.supply_channel === "domestic").length,
    amazon: products.filter((product) => product.supply_channel === "amazon").length,
    b2b: products.filter((product) => product.supply_channel === "b2b").length,
  };

  return (
    <div className="container-page py-6 md:py-7">
      <section className="surface mb-6 grid items-center gap-6 p-4 md:grid-cols-[1.35fr_1fr] md:p-8">
        <div>
          <p className="eyebrow mb-2 hidden md:block">DOLPHIN MART · VẬN HÀNH BỞI DOLPHIN SOFTWARE</p>
          <p className="eyebrow mb-2 md:hidden">4 LUỒNG TÁCH BIỆT</p>
          <h1 className="headline text-[22px] leading-snug md:text-[28px] md:leading-[1.28]">
            <span className="md:hidden">Catalog SKU nội địa, đặt hộ Amazon, B2B & Dịch vụ</span>
            <span className="hidden md:inline">
              Cung ứng nội địa, đặt hộ Amazon, báo giá B2B và kết nối dịch vụ đối tác
            </span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted md:mt-3">
            Tra cứu {products.length} mã SKU theo quy cách, bậc giá theo số lượng, tồn kho và hóa đơn VAT.
            Bốn luồng tách biệt giúp chọn đúng hình thức đặt hàng ngay từ đầu.
          </p>
          <div className="mt-4 flex flex-col gap-2 md:flex-row md:flex-wrap">
            <Link href="/products/?channel=domestic" className="btn-primary">
              Xem hàng có sẵn ({counts.domestic} SKU)
            </Link>
            <div className="grid grid-cols-2 gap-2 md:contents">
              <Link href="/global-order/" className="btn-secondary">
                Tính phí đặt hộ Amazon
              </Link>
              <Link href="/sourcing/" className="btn-secondary">
                Báo giá B2B nhà máy
              </Link>
            </div>
            <Link href="/services/" className="btn-ghost hidden md:inline-flex">
              Dịch vụ Spa & Edu →
            </Link>
          </div>
        </div>
        <div className="hidden overflow-hidden rounded-[4px] border border-line md:block">
          <div className="aspect-[16/10] bg-[#F5F2EC]">
            <EditorialImage fileName="hero-flagship.webp" alt="Danh mục sản phẩm Dolphin Mart" priority />
          </div>
        </div>
      </section>

      <section className="mb-7">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold md:text-xl">4 mảng cung ứng & dịch vụ</h2>
          <p className="hidden text-xs text-muted md:block">
            Mỗi mảng có luồng giỏ hàng hoặc biểu mẫu riêng, không trộn lẫn
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <article className="surface flex flex-col gap-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="badge badge-success">Giao nhanh 1–3 ngày</span>
              <span className="tabular-nums text-xs text-muted">{counts.domestic} SKU</span>
            </div>
            <h3 className="text-base font-semibold">Hàng có sẵn nội địa</h3>
            <p className="text-[13px] text-muted">
              Phụ kiện thú cưng & vật tư kinh doanh sẵn kho, có hỗ trợ hóa đơn VAT. Miễn phí giao nội địa cho đơn từ 499.000 ₫.
            </p>
            <Link href="/products/?channel=domestic" className="inline-link mt-auto pt-1 text-[13px] font-semibold">
              Xem {counts.domestic} SKU nội địa →
            </Link>
          </article>
          <article className="surface flex flex-col gap-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="badge badge-brand">Dự kiến 2–4 tuần</span>
              <span className="tabular-nums text-xs text-muted">{counts.amazon} SKU</span>
            </div>
            <h3 className="text-base font-semibold">Đặt hộ Amazon & Quốc tế</h3>
            <p className="text-[13px] text-muted">
              Tách giỏ riêng, bảng phí từng dòng rõ ràng (dịch vụ, vận chuyển QT, hải quan), cọc 50% hoặc 100%.
            </p>
            <Link href="/global-order/" className="inline-link mt-auto pt-1 text-[13px] font-semibold">
              Tính phí & gửi link →
            </Link>
          </article>
          <article className="surface flex flex-col gap-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="badge badge-info">Theo lô · VAT</span>
              <span className="tabular-nums text-xs text-muted">{counts.b2b} SKU</span>
            </div>
            <h3 className="text-base font-semibold">Báo giá B2B & Nhà máy</h3>
            <p className="text-[13px] text-muted">
              Hạt nhựa PE/PP, màng PE, găng tay PU, carton theo MOQ. Báo giá riêng theo sản lượng.
            </p>
            <Link href="/sourcing/" className="inline-link mt-auto pt-1 text-[13px] font-semibold">
              Mở bảng giá & RFQ →
            </Link>
          </article>
          <article className="surface flex flex-col gap-2 border-dashed border-[#B45309] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="badge badge-sample">Nội dung mẫu</span>
              <span className="text-xs text-muted">Mảng mới</span>
            </div>
            <h3 className="text-base font-semibold">Dịch vụ đối tác (Spa · Edu)</h3>
            <p className="text-[13px] text-muted">
              Nội dung mẫu về dịch vụ spa và đào tạo. Để lại thông tin tư vấn.
            </p>
            <Link href="/services/" className="inline-link mt-auto pt-1 text-[13px] font-semibold">
              Để lại thông tin tư vấn →
            </Link>
          </article>
        </div>
      </section>

      <section className="mb-7">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold md:text-xl">Sản phẩm tiêu biểu từ catalog ({products.length} SKU)</h2>
          <Link href="/products/" className="inline-link text-[13px] font-semibold">
            Mở toàn bộ danh mục →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section className="surface grid gap-4 p-4 md:grid-cols-4 md:p-6">
        <div>
          <p className="text-sm font-bold">Bậc giá minh bạch theo số lượng</p>
          <p className="mt-1 text-xs text-muted">Ghi rõ mức số lượng tối thiểu cho từng đơn giá sỉ.</p>
        </div>
        <div>
          <p className="text-sm font-bold">Bảng phí đặt hộ từng dòng</p>
          <p className="mt-1 text-xs text-muted">Tách rõ giá hàng tham khảo, phí dịch vụ, vận chuyển QT và hải quan.</p>
        </div>
        <div>
          <p className="text-sm font-bold">Hỗ trợ xuất hóa đơn VAT</p>
          <p className="mt-1 text-xs text-muted">Hỗ trợ xuất hóa đơn VAT cho hàng nội địa và vật tư công nghiệp.</p>
        </div>
        <div>
          <p className="text-sm font-bold">Hỗ trợ trực tiếp 8:00–21:00</p>
          <p className="mt-1 text-xs text-muted">
            Hotline / Zalo {company.phone} · Thứ Hai đến Chủ nhật.
          </p>
        </div>
      </section>
    </div>
  );
}

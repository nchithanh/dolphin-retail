import Link from "next/link";
import { ArrowRight, Building2, ShieldCheck, Truck, Waves } from "lucide-react";
import { categories } from "@/data/categories";
import { getStorefrontFeaturedProducts, getStorefrontProducts } from "@/lib/storefront";
import { HeroSearch } from "@/components/home/hero-search";
import { ProductCard } from "@/components/product/product-card";
import { ProductImage } from "@/components/product/product-image";

export default function HomePage() {
  const featured = getStorefrontFeaturedProducts();
  const industrial = getStorefrontProducts().filter(
    (product) => product.category === "industrial-supplies",
  );

  return (
    <div>
      <section className="border-b border-line bg-[linear-gradient(180deg,#eef5f4_0%,#f6f4f0_100%)]">
        <div className="container-page grid gap-8 py-10 md:grid-cols-[1.15fr_0.85fr] md:py-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal">
              SHOP SMART. SOURCE BETTER.
            </p>
            <h1 className="mt-3 max-w-xl text-4xl font-semibold leading-tight text-navy md:text-5xl">
              Mua sắm gọn cho gia đình. Nguồn hàng rõ cho doanh nghiệp.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted">
              Dolphin Retail chọn sẵn hàng thú cưng, vật tư cửa hàng, vật tư công
              nghiệp và sản phẩm quốc tế — giao tại Việt Nam, hỗ trợ báo giá khi
              bạn cần nhập theo lô.
            </p>
            <HeroSearch />
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href="/products/" className="btn-primary">
                Mua cho cá nhân
                <ArrowRight size={16} />
              </Link>
              <Link href="/sourcing/" className="btn-secondary">
                Báo giá doanh nghiệp
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {featured.slice(0, 4).map((product) => (
              <Link
                key={product.slug}
                href={`/products/${product.slug}/`}
                className="surface overflow-hidden"
              >
                <div className="aspect-square bg-sand">
                  <ProductImage fileName={product.images[0]} alt={product.name} />
                </div>
                <p className="line-clamp-2 p-3 text-sm font-medium text-navy">
                  {product.shortName}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">
              Danh mục ưu tiên
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-navy">
              Bốn nhóm hàng đang phục vụ
            </h2>
          </div>
          <Link href="/products/" className="hidden text-sm font-semibold text-teal md:inline">
            Xem tất cả
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/products/?category=${category.slug}`}
              className="surface p-5 transition hover:-translate-y-0.5"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal">
                Ưu tiên {category.priority}
              </p>
              <h3 className="mt-3 text-lg font-semibold text-navy">
                {category.name}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                {category.description}
              </p>
              <p className="mt-4 text-sm font-medium text-navy">
                {category.audience}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page py-4">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-semibold text-navy">Sản phẩm nổi bật</h2>
          <Link href="/products/" className="text-sm font-semibold text-teal">
            Xem catalog
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {featured.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section className="container-page py-12">
        <div className="surface overflow-hidden md:grid md:grid-cols-[1.1fr_0.9fr]">
          <div className="p-6 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber">
              Nguồn hàng B2B
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-navy">
              Cần hạt nhựa, màng PE hay hàng theo mẫu Amazon/Taobao?
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted">
              Gửi số lượng, quy cách và thời gian cần hàng. Đội ngũ Dolphin Retail
              sẽ phản hồi báo giá, chứng từ và lịch giao phù hợp doanh nghiệp.
            </p>
            <Link href="/sourcing/" className="btn-primary mt-6">
              Gửi yêu cầu báo giá
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 bg-sand p-4">
            {industrial.slice(0, 4).map((product) => (
              <Link
                key={product.slug}
                href={`/products/${product.slug}/`}
                className="overflow-hidden rounded-2xl bg-white"
              >
                <div className="aspect-square">
                  <ProductImage fileName={product.images[0]} alt={product.name} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-8">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            {
              icon: Waves,
              title: "Chọn hàng có chủ đích",
              text: "Mỗi SKU đều có quy cách, thời gian giao và chính sách đổi trả rõ ràng.",
            },
            {
              icon: Truck,
              title: "Giao nội thành nhanh",
              text: "Nhiều mặt hàng giao 1–2 ngày tại TP.HCM và vùng lân cận.",
            },
            {
              icon: Building2,
              title: "Hỗ trợ hóa đơn VAT",
              text: "Doanh nghiệp có thể xuất hóa đơn khi thanh toán đơn hàng.",
            },
            {
              icon: ShieldCheck,
              title: "Thông tin minh bạch",
              text: "Chính sách giao hàng, đổi trả và bảo mật được công bố đầy đủ.",
            },
          ].map((item) => (
            <div key={item.title} className="surface p-5">
              <item.icon className="text-teal" size={22} />
              <h3 className="mt-3 font-semibold text-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

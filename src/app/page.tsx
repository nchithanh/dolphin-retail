import Link from "next/link";
import { categories } from "@/data/categories";
import { getStorefrontProducts } from "@/lib/storefront";
import { HomeMerchandising } from "@/components/home/home-merchandising";
import { EditorialImage } from "@/components/product/product-image";

const TRUST = [
  {
    title: "100% Dolphin trực tiếp",
    text: "Kiểm định và bán bởi một đầu mối, không qua shop trung gian.",
  },
  {
    title: "Đủ 4 nhóm hàng",
    text: "Từ tiêu dùng hằng ngày đến nguyên liệu nhà máy và hàng quốc tế.",
  },
  {
    title: "Giá minh bạch",
    text: "Giá bán lẻ rõ ràng, xuất VAT cho đơn doanh nghiệp.",
  },
  {
    title: "Một đầu mối hậu mãi",
    text: "Bảo hành và đổi trả do Dolphin Retail chịu trách nhiệm.",
  },
];

export default function HomePage() {
  const products = getStorefrontProducts();
  const skuCount = (slug: string) =>
    products.filter((product) => product.category === slug).length;

  return (
    <div>
      <section className="border-b border-line">
        <div className="md:hidden">
          <div className="container-page py-10">
            <p className="eyebrow text-navy">
              DOLPHIN RETAIL · SHOP SMART. SOURCE BETTER.
            </p>
            <h1 className="headline mt-4 text-[2rem] leading-[1.15]">
              Mọi mặt hàng bạn cần. Một tiêu chuẩn duy nhất từ Dolphin.
            </h1>
            <p className="mt-4 text-sm leading-7 text-muted">
              Thú cưng, vật tư kinh doanh, công nghiệp B2B và hàng quốc tế chọn
              lọc — tất cả được Dolphin bán trực tiếp. Một cửa hàng đa ngành,
              không phải sàn nhiều người bán.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link href="/products/" className="btn-primary">
                Khám phá danh mục
              </Link>
              <Link href="/sourcing/" className="btn-secondary">
                Gửi yêu cầu tìm nguồn / RFQ
              </Link>
            </div>
          </div>
          <div className="aspect-[16/10] overflow-hidden bg-stone">
            <EditorialImage
              fileName="hero-flagship.webp"
              alt="Bộ sưu tập sản phẩm Dolphin Retail trên nền studio"
              width={1280}
              height={720}
              priority
              className="h-full w-full object-cover object-right"
            />
          </div>
        </div>

        <div className="relative isolate hidden min-h-[640px] overflow-hidden md:block">
          <EditorialImage
            fileName="hero-flagship.webp"
            alt="Bộ sưu tập sản phẩm Dolphin Retail trên nền studio"
            width={1280}
            height={720}
            priority
            className="absolute inset-0 h-full w-full object-cover object-right"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(250,250,248,0.96)_0%,rgba(250,250,248,0.88)_38%,rgba(250,250,248,0.28)_68%,rgba(250,250,248,0.08)_100%)]" />
          <div className="container-page relative flex min-h-[640px] items-center py-16">
            <div className="max-w-xl">
              <p className="eyebrow text-navy">
                DOLPHIN RETAIL · SHOP SMART. SOURCE BETTER.
              </p>
              <h1 className="headline mt-4 text-5xl leading-[1.12]">
                Mọi mặt hàng bạn cần. Một tiêu chuẩn duy nhất từ Dolphin.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-muted">
                Thú cưng, vật tư kinh doanh, công nghiệp B2B và hàng quốc tế chọn
                lọc — tất cả được Dolphin bán trực tiếp. Một cửa hàng đa ngành,
                không phải sàn nhiều người bán.
              </p>
              <div className="mt-8 flex flex-row gap-3">
                <Link href="/products/" className="btn-primary">
                  Khám phá danh mục
                </Link>
                <Link href="/sourcing/" className="btn-secondary bg-[#FAFAF8]/80">
                  Gửi yêu cầu tìm nguồn / RFQ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="container-page grid divide-y divide-line md:grid-cols-4 md:divide-x md:divide-y-0">
          {TRUST.map((item) => (
            <div key={item.title} className="px-0 py-6 md:px-6 md:py-8">
              <p className="text-sm font-semibold tracking-[-0.02em] text-navy">
                {item.title}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="danh-muc" className="container-page scroll-mt-28 py-16">
        <p className="eyebrow">Danh mục</p>
        <h2 className="headline mt-2 max-w-2xl text-3xl md:text-4xl">
          Đủ mọi mặt hàng — Tuyển chọn bởi Dolphin
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
          Từ đồ dùng thú cưng và hàng quốc tế chọn lọc, đến vật tư cửa hàng và
          nguyên liệu nhà máy. Một catalog, bốn nhóm hàng, cùng một chuẩn bán lẻ
          trực tiếp.
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {categories.map((category, index) => (
            <Link
              key={category.slug}
              href={`/products/?category=${category.slug}`}
              className={`group relative overflow-hidden bg-stone ${
                index === 0 || index === 3 ? "md:min-h-[420px]" : "md:min-h-[320px]"
              }`}
            >
              <div className="aspect-[4/3] overflow-hidden md:absolute md:inset-0 md:aspect-auto">
                <EditorialImage
                  fileName={category.image}
                  alt={category.name}
                  className="transition duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,rgba(17,19,21,0.86))] p-5 text-white md:p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
                  {skuCount(category.slug)} SKU · {category.audience}
                </p>
                <h3 className="mt-2 text-2xl font-semibold tracking-[-0.025em]">
                  {category.name}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-white/85">
                  {category.positioning}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <HomeMerchandising />

      <section className="border-y border-line bg-stone">
        <div className="container-page py-16">
          <p className="eyebrow">Định vị</p>
          <h2 className="headline mt-2 max-w-3xl text-3xl md:text-4xl">
            Vì sao Dolphin Retail không phải sàn TMĐT?
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <article className="border border-line bg-[#FAFAF8] p-6 md:p-8">
              <p className="eyebrow">Sàn TMĐT nhiều shop</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-muted">
                Trăm người bán, một trải nghiệm lẫn lộn
              </h3>
              <ul className="mt-6 space-y-3 text-sm leading-7 text-muted">
                <li>Mỗi shop một chuẩn chất lượng, khó đối chiếu nguồn gốc.</li>
                <li>Khách tự chịu rủi ro khiếu nại giữa nhiều bên trung gian.</li>
                <li>Giá và tồn kho thay đổi theo từng người bán.</li>
              </ul>
            </article>
            <article className="bg-navy p-6 text-white md:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
                Dolphin Retail trực tiếp
              </p>
              <h3 className="mt-3 text-2xl font-semibold tracking-[-0.025em]">
                Một đầu mối kiểm duyệt và chịu trách nhiệm
              </h3>
              <ul className="mt-6 space-y-3 text-sm leading-7 text-white/80">
                <li>Chuẩn hóa nguồn cung từ nhà máy và đối tác quốc tế.</li>
                <li>Cam kết đồng nhất từ 1 sản phẩm lẻ đến đơn container B2B.</li>
                <li>Giá, VAT, giao hàng và đổi trả cùng một thương hiệu.</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="bg-navy text-white">
        <div className="container-page grid gap-10 py-16 md:grid-cols-[1.1fr_0.9fr] md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
              B2B & Global Sourcing
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-[-0.025em] md:text-4xl">
              Cần tìm nguồn Amazon, Taobao, 1688 hoặc nguyên liệu HDPE / PP?
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/75">
              Gửi quy cách, số lượng và lịch cần hàng. Dolphin Retail phản hồi
              báo giá, chứng từ và tiến độ giao cho doanh nghiệp.
            </p>
            <Link
              href="/sourcing/"
              className="mt-8 inline-flex min-h-12 items-center bg-white px-5 text-sm font-semibold text-navy"
            >
              Gửi yêu cầu tìm nguồn / RFQ
            </Link>
          </div>
          <ol className="grid gap-4">
            {[
              ["01", "Gửi nhu cầu", "Link sản phẩm, mã hàng hoặc quy cách nhà máy."],
              ["02", "Nhận báo giá", "Giá, MOQ, chứng từ và thời gian giao dự kiến."],
              ["03", "Chốt đơn", "Dolphin điều phối nguồn hàng và giao tại Việt Nam."],
            ].map(([step, title, text]) => (
              <li key={step} className="border-t border-white/15 pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
                  {step}
                </p>
                <p className="mt-1 text-lg font-semibold">{title}</p>
                <p className="mt-1 text-sm leading-6 text-white/70">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { categories } from "@/data/categories";
import { catalogService } from "@/services/catalog.service";
import { ProductRail } from "@/components/home/product-rail";
import { EditorialImage } from "@/components/product/product-image";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CategorySlug } from "@/types/commerce";

const TABS: Array<{ id: CategorySlug | "all"; label: string }> = [
  { id: "all", label: "Tất cả" },
  { id: "pet-accessories", label: "Thú cưng" },
  { id: "business-supplies", label: "Vật tư kinh doanh" },
  { id: "industrial-supplies", label: "Công nghiệp B2B" },
  { id: "global-products", label: "Hàng quốc tế" },
];

export function HomeMerchandising() {
  const products = catalogService.listProductsSync();
  const [tab, setTab] = useState<CategorySlug | "all">("all");

  const featured = useMemo(() => {
    if (tab === "all") return products.filter((product) => product.featured);
    return products.filter((product) => product.category === tab);
  }, [products, tab]);

  const domestic = useMemo(
    () => products.filter((product) => product.orderType === "buy_now"),
    [products],
  );
  const global = useMemo(
    () => products.filter((product) => product.orderType === "global_order"),
    [products],
  );
  const b2b = useMemo(
    () =>
      products.filter(
        (product) =>
          product.category === "business-supplies" ||
          product.category === "industrial-supplies",
      ),
    [products],
  );

  const pet = categories.find((item) => item.slug === "pet-accessories");
  const globalCat = categories.find((item) => item.slug === "global-products");
  const industrial = categories.find((item) => item.slug === "industrial-supplies");

  return (
    <>
      <section className="container-page min-w-0 py-14">
        <div className="flex min-w-0 flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="eyebrow">Sản phẩm nổi bật toàn cửa hàng</p>
            <h2 className="headline mt-2 text-3xl">Chọn theo nhóm hàng</h2>
          </div>
          <Link href="/products/" className="text-sm font-semibold text-brand">
            Xem toàn bộ catalog
          </Link>
        </div>

        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as CategorySlug | "all")}
          className="mt-6 min-w-0 md:pr-28"
        >
          <TabsList>
            {TABS.map((item) => (
              <TabsTrigger key={item.id} value={item.id}>
                {tab === item.id ? (
                  <motion.span
                    layoutId="home-featured-tab"
                    className="absolute inset-0 bg-brand"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : (
                  <span className="absolute inset-0 border border-line bg-white" />
                )}
                <span className="relative z-10">{item.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="mt-8 min-w-0">
          <ProductRail products={featured} />
        </div>
      </section>

      <section className="border-y border-line bg-white py-14">
        <div className="container-page grid grid-cols-1 gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
          <Link
            href="/products/?category=pet-accessories"
            className="relative min-h-[280px] min-w-0 w-full overflow-hidden bg-stone"
          >
            {pet ? (
              <>
                <div className="absolute inset-0">
                  <EditorialImage fileName={pet.image} alt={pet.name} />
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(24,16,41,0.82))]" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                    Giao nhanh 1–3 ngày
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">Hàng nội địa Dolphin</h2>
                </div>
              </>
            ) : null}
          </Link>
          <div className="min-w-0">
            <p className="eyebrow">Luồng 1 · Mua ngay</p>
            <h3 className="headline mt-2 text-2xl">Thú cưng và vật tư cửa hàng</h3>
            <div className="mt-6 min-w-0">
              <ProductRail products={domestic} />
            </div>
          </div>
        </div>
      </section>

      <section className="container-page min-w-0 py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
          <div className="min-w-0">
            <p className="eyebrow">Luồng 2 · Đặt hộ quốc tế</p>
            <h3 className="headline mt-2 text-2xl">Catalog tuyển chọn, giao 2–4 tuần</h3>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
              Các SKU này không thêm vào giỏ nội địa. Bấm Đặt hộ quốc tế để ước tính
              chi phí và chọn mức đặt cọc.
            </p>
            <div className="mt-6 min-w-0">
              <ProductRail products={global} />
            </div>
            <Link href="/global-order/" className="btn-primary mt-6">
              Dán link Amazon / quốc tế
            </Link>
          </div>
          <Link
            href="/global-order/"
            className="relative min-h-[280px] min-w-0 w-full overflow-hidden bg-stone"
          >
            {globalCat ? (
              <>
                <div className="absolute inset-0">
                  <EditorialImage fileName={globalCat.image} alt={globalCat.name} />
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(24,16,41,0.82))]" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                    Tách khỏi giỏ nội địa
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">Đặt hộ Amazon & quốc tế</h2>
                </div>
              </>
            ) : null}
          </Link>
        </div>
      </section>

      <section className="border-y border-line bg-white py-14">
        <div className="container-page grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
          <div className="min-w-0">
            <p className="eyebrow">Luồng 3 · Báo giá B2B</p>
            <h3 className="headline mt-2 text-2xl">
              Vật tư cửa hàng sỉ + Hạt nhựa / Vật tư nhà máy
            </h3>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
              Giá sỉ minh bạch, xuất VAT và nhận tìm nguồn theo yêu cầu. Đơn báo
              giá được Dolphin xử lý một đầu mối.
            </p>
            <div className="mt-6 min-w-0">
              <ProductRail products={b2b} />
            </div>
            <Link href="/sourcing/" className="btn-primary mt-6">
              Gửi yêu cầu báo giá / RFQ
            </Link>
          </div>
          <Link
            href="/products/?category=industrial-supplies"
            className="relative min-h-[280px] min-w-0 w-full overflow-hidden bg-stone"
          >
            {industrial ? (
              <>
                <div className="absolute inset-0">
                  <EditorialImage fileName={industrial.image} alt={industrial.name} />
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(24,16,41,0.82))]" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                    B2B Direct
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">Cung ứng nhà máy</h2>
                </div>
              </>
            ) : null}
          </Link>
        </div>
      </section>
    </>
  );
}

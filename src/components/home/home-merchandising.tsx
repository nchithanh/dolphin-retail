"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { categories } from "@/data/categories";
import { getStorefrontProducts } from "@/lib/storefront";
import { ProductCard } from "@/components/product/product-card";
import { cn } from "@/lib/cn";
import type { CategorySlug } from "@/types/commerce";

export function HomeMerchandising() {
  const products = getStorefrontProducts();
  const [category, setCategory] = useState<CategorySlug | "all">("all");

  const visible = useMemo(() => {
    const list =
      category === "all"
        ? products.filter((product) => product.featured)
        : products.filter((product) => product.category === category);
    return list;
  }, [category, products]);

  return (
    <section className="container-page py-16">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Tuyển chọn</p>
          <h2 className="headline mt-2 text-3xl md:text-4xl">Sản phẩm tuyển chọn</h2>
        </div>
        <Link href="/products/" className="text-sm font-semibold text-navy">
          Xem toàn bộ catalog
        </Link>
      </div>

      <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
        <TabButton active={category === "all"} onClick={() => setCategory("all")}>
          Tất cả
        </TabButton>
        {categories.map((item) => (
          <TabButton
            key={item.slug}
            active={category === item.slug}
            onClick={() => setCategory(item.slug)}
          >
            {item.tabLabel}
          </TabButton>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
        {visible.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </section>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 border px-4 py-2 text-sm font-medium transition",
        active
          ? "border-navy bg-navy text-white"
          : "border-line bg-transparent text-navy hover:border-navy",
      )}
    >
      {children}
    </button>
  );
}

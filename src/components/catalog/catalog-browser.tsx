"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { categories } from "@/data/categories";
import { getStorefrontProducts } from "@/lib/storefront";
import { ProductCard } from "@/components/product/product-card";
import { cn } from "@/lib/cn";
import type { CategorySlug, OrderType } from "@/types/commerce";

type SortKey = "featured" | "price-asc" | "price-desc" | "name";

const PRICE_RANGES = [
  { id: "all", label: "Mọi mức giá", min: 0, max: Infinity },
  { id: "under-150", label: "Dưới 150.000 ₫", min: 0, max: 149999 },
  { id: "150-400", label: "150.000 – 400.000 ₫", min: 150000, max: 400000 },
  { id: "over-400", label: "Trên 400.000 ₫", min: 400001, max: Infinity },
  { id: "quote", label: "Hàng báo giá", min: 0, max: Infinity },
];

export function CatalogBrowser() {
  const searchParams = useSearchParams();
  const products = getStorefrontProducts();
  const urlQuery = searchParams.get("q") || "";
  const urlCategory = (searchParams.get("category") as CategorySlug) || "all";
  const [query, setQuery] = useState(urlQuery);
  const [category, setCategory] = useState<CategorySlug | "all">(urlCategory);
  const [syncedParams, setSyncedParams] = useState({
    q: urlQuery,
    category: urlCategory,
  });
  const [orderType, setOrderType] = useState<OrderType | "all">("all");
  const [priceRange, setPriceRange] = useState("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [sheetOpen, setSheetOpen] = useState(false);

  if (syncedParams.q !== urlQuery || syncedParams.category !== urlCategory) {
    setSyncedParams({ q: urlQuery, category: urlCategory });
    setQuery(urlQuery);
    setCategory(urlCategory);
  }

  const filtered = useMemo(() => {
    const range = PRICE_RANGES.find((item) => item.id === priceRange) || PRICE_RANGES[0];
    const q = query.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesQuery =
        !q ||
        [product.name, product.summary, product.sku, ...product.tags]
          .join(" ")
          .toLowerCase()
          .includes(q);
      const matchesCategory = category === "all" || product.category === category;
      const matchesOrder = orderType === "all" || product.orderType === orderType;
      const matchesPrice =
        range.id === "all"
          ? true
          : range.id === "quote"
            ? product.selling_price === null
            : product.selling_price !== null &&
              product.selling_price >= range.min &&
              product.selling_price <= range.max;
      return matchesQuery && matchesCategory && matchesOrder && matchesPrice;
    });

    return list.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name, "vi");
      if (sort === "price-asc") {
        return (a.selling_price ?? Number.MAX_SAFE_INTEGER) - (b.selling_price ?? Number.MAX_SAFE_INTEGER);
      }
      if (sort === "price-desc") {
        return (b.selling_price ?? -1) - (a.selling_price ?? -1);
      }
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, query, category, orderType, priceRange, sort]);

  const pills = [
    category !== "all"
      ? categories.find((item) => item.slug === category)?.shortName
      : null,
    orderType === "buy_now" ? "Mua ngay" : null,
    orderType === "rfq" ? "Yêu cầu báo giá" : null,
    priceRange !== "all"
      ? PRICE_RANGES.find((item) => item.id === priceRange)?.label
      : null,
    query ? `“${query}”` : null,
  ].filter(Boolean) as string[];

  const filters = (
    <div className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-navy">Tìm kiếm</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="field"
          placeholder="Tên hoặc SKU"
        />
      </label>
      <div>
        <p className="mb-2 text-sm font-medium text-navy">Hình thức</p>
        <div className="flex flex-wrap gap-2">
          <FilterChip active={orderType === "all"} onClick={() => setOrderType("all")}>
            Tất cả
          </FilterChip>
          <FilterChip
            active={orderType === "buy_now"}
            onClick={() => setOrderType("buy_now")}
          >
            Mua ngay
          </FilterChip>
          <FilterChip active={orderType === "rfq"} onClick={() => setOrderType("rfq")}>
            Yêu cầu báo giá
          </FilterChip>
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-navy">Khoảng giá</p>
        <div className="flex flex-wrap gap-2">
          {PRICE_RANGES.map((item) => (
            <FilterChip
              key={item.id}
              active={priceRange === item.id}
              onClick={() => setPriceRange(item.id)}
            >
              {item.label}
            </FilterChip>
          ))}
        </div>
      </div>
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-navy">Sắp xếp</span>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value as SortKey)}
          className="field"
        >
          <option value="featured">Nổi bật trước</option>
          <option value="price-asc">Giá tăng dần</option>
          <option value="price-desc">Giá giảm dần</option>
          <option value="name">Tên A–Z</option>
        </select>
      </label>
    </div>
  );

  return (
    <div className="container-page py-10">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Catalog trực tiếp</p>
          <h1 className="headline mt-2 text-3xl md:text-4xl">Sản phẩm</h1>
          <p className="mt-2 text-sm text-muted">{filtered.length} sản phẩm phù hợp</p>
        </div>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="btn-secondary md:hidden"
        >
          <SlidersHorizontal size={16} />
          Lọc
        </button>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        <FilterChip active={category === "all"} onClick={() => setCategory("all")}>
          Tất cả
        </FilterChip>
        {categories.map((item) => (
          <FilterChip
            key={item.slug}
            active={category === item.slug}
            onClick={() => setCategory(item.slug)}
          >
            {item.tabLabel}
          </FilterChip>
        ))}
      </div>

      {pills.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {pills.map((pill) => (
            <span
              key={pill}
              className="border border-line bg-stone px-3 py-1 text-xs font-medium text-navy"
            >
              {pill}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-8 grid gap-8 md:grid-cols-[240px_1fr]">
        <aside className="hidden h-fit border border-line p-5 md:block">{filters}</aside>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {filtered.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted">
          Chưa có sản phẩm khớp bộ lọc. Thử bỏ bớt điều kiện hoặc gửi yêu cầu báo giá.
        </p>
      ) : null}

      {sheetOpen ? (
        <div className="fixed inset-0 z-50 flex items-end bg-navy/40 md:hidden">
          <div className="max-h-[86vh] w-full overflow-y-auto border-t border-line bg-[#FAFAF8] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-navy">Lọc & sắp xếp</h2>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center hover:bg-stone"
              >
                <X size={18} />
              </button>
            </div>
            {filters}
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              className="btn-primary mt-6 w-full"
            >
              Xem {filtered.length} sản phẩm
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FilterChip({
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
        "border px-3 py-2 text-sm",
        active ? "border-navy bg-navy text-white" : "border-line bg-transparent text-navy",
      )}
    >
      {children}
    </button>
  );
}

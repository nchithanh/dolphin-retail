"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { categories } from "@/data/categories";
import { catalogService } from "@/services/catalog.service";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/cn";
import type { CategorySlug, OrderType } from "@/types/commerce";

type SortKey = "featured" | "price-asc" | "price-desc" | "name";
type CatalogGroup = "" | "consumer";

const CONSUMER_CATEGORIES: CategorySlug[] = [
  "pet-accessories",
  "global-products",
];

const PRICE_RANGES = [
  { id: "all", label: "Mọi mức giá", min: 0, max: Infinity },
  { id: "under-150", label: "Dưới 150.000 ₫", min: 0, max: 149999 },
  { id: "150-400", label: "150.000 – 400.000 ₫", min: 150000, max: 400000 },
  { id: "over-400", label: "Trên 400.000 ₫", min: 400001, max: Infinity },
  { id: "quote", label: "Hàng báo giá", min: 0, max: Infinity },
];

function parseCategory(value: string | null): CategorySlug | "all" {
  if (value && categories.some((item) => item.slug === value)) {
    return value as CategorySlug;
  }
  return "all";
}

function parseGroup(value: string | null): CatalogGroup {
  return value === "consumer" ? "consumer" : "";
}

function serializeCatalogParams(
  query: string,
  category: CategorySlug | "all",
  group: CatalogGroup,
) {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query);
  if (category !== "all") params.set("category", category);
  else if (group) params.set("group", group);
  return params.toString();
}

export function CatalogBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const products = catalogService.listProductsSync();
  const urlQuery = searchParams.get("q") || "";
  const urlCategory = parseCategory(searchParams.get("category"));
  const urlGroup = urlCategory === "all" ? parseGroup(searchParams.get("group")) : "";
  const urlSerialized = serializeCatalogParams(urlQuery, urlCategory, urlGroup);

  const [query, setQuery] = useState(urlQuery);
  const [category, setCategory] = useState<CategorySlug | "all">(urlCategory);
  const [group, setGroup] = useState<CatalogGroup>(urlGroup);
  const [orderType, setOrderType] = useState<OrderType | "all">("all");
  const [priceRange, setPriceRange] = useState("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [sheetOpen, setSheetOpen] = useState(false);
  const catalogRef = useRef({
    query: urlQuery,
    category: urlCategory,
    group: urlGroup,
    inFlightWrites: [] as string[],
  });

  useEffect(() => {
    const local = catalogRef.current;
    const localSerialized = serializeCatalogParams(
      local.query,
      local.category,
      local.group,
    );
    const landedIndex = local.inFlightWrites.indexOf(urlSerialized);

    if (landedIndex !== -1) {
      local.inFlightWrites = local.inFlightWrites.slice(landedIndex + 1);
      return;
    }

    if (localSerialized === urlSerialized) {
      local.inFlightWrites = [];
      return;
    }

    local.inFlightWrites = [];
    local.query = urlQuery;
    local.category = urlCategory;
    local.group = urlGroup;
    setQuery(urlQuery);
    setCategory(urlCategory);
    setGroup(urlGroup);
  }, [urlSerialized, urlQuery, urlCategory, urlGroup]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const closeSheetOnDesktop = () => {
      if (media.matches) setSheetOpen(false);
    };
    closeSheetOnDesktop();
    media.addEventListener("change", closeSheetOnDesktop);
    return () => media.removeEventListener("change", closeSheetOnDesktop);
  }, []);

  function syncUrl(
    nextQuery: string,
    nextCategory: CategorySlug | "all",
    nextGroup: CatalogGroup,
  ) {
    const qs = serializeCatalogParams(nextQuery, nextCategory, nextGroup);
    if (qs === urlSerialized) return;
    catalogRef.current.inFlightWrites = [...catalogRef.current.inFlightWrites, qs];
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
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
      const matchesCategory =
        category !== "all"
          ? product.category === category
          : group === "consumer"
            ? CONSUMER_CATEGORIES.includes(product.category)
            : true;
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
  }, [products, query, category, group, orderType, priceRange, sort]);

  const pills = [
    group === "consumer" && category === "all" ? "Tiêu dùng & Quốc tế" : null,
    category !== "all"
      ? categories.find((item) => item.slug === category)?.shortName
      : null,
    orderType === "buy_now" ? "Mua ngay" : null,
    orderType === "global_order" ? "Đặt hộ quốc tế" : null,
    orderType === "rfq" ? "Yêu cầu báo giá" : null,
    priceRange !== "all"
      ? PRICE_RANGES.find((item) => item.id === priceRange)?.label
      : null,
    query.trim() ? `“${query.trim()}”` : null,
  ].filter(Boolean) as string[];

  function selectCategory(nextCategory: CategorySlug | "all") {
    catalogRef.current.category = nextCategory;
    catalogRef.current.group = "";
    setCategory(nextCategory);
    setGroup("");
    syncUrl(query, nextCategory, "");
  }

  const filters = (
    <div className="space-y-5">
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-foreground">Tìm kiếm</span>
        <input
          value={query}
          onChange={(event) => {
            const next = event.target.value;
            catalogRef.current.query = next;
            setQuery(next);
            syncUrl(next, category, group);
          }}
          className="field"
          placeholder="Tên hoặc SKU"
        />
      </label>
      <div>
        <p className="mb-2 text-sm font-medium text-foreground">Danh mục</p>
        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={category === "all" && group !== "consumer"}
            onClick={() => selectCategory("all")}
          >
            Tất cả
          </FilterChip>
          <FilterChip
            active={group === "consumer" && category === "all"}
            onClick={() => {
              catalogRef.current.category = "all";
              catalogRef.current.group = "consumer";
              setCategory("all");
              setGroup("consumer");
              syncUrl(query, "all", "consumer");
            }}
          >
            Tiêu dùng
          </FilterChip>
          {categories.map((item) => (
            <FilterChip
              key={item.slug}
              active={category === item.slug}
              onClick={() => selectCategory(item.slug)}
            >
              {item.shortName}
            </FilterChip>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-foreground">Hình thức</p>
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
          <FilterChip
            active={orderType === "global_order"}
            onClick={() => setOrderType("global_order")}
          >
            Đặt hộ quốc tế
          </FilterChip>
          <FilterChip active={orderType === "rfq"} onClick={() => setOrderType("rfq")}>
            Báo giá B2B
          </FilterChip>
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-foreground">Khoảng giá</p>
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
        <span className="mb-2 block text-sm font-medium text-foreground">Sắp xếp</span>
        <Select value={sort} onValueChange={(value) => setSort(value as SortKey)}>
          <SelectTrigger>
            <SelectValue placeholder="Sắp xếp" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="featured">Nổi bật trước</SelectItem>
            <SelectItem value="price-asc">Giá tăng dần</SelectItem>
            <SelectItem value="price-desc">Giá giảm dần</SelectItem>
            <SelectItem value="name">Tên A–Z</SelectItem>
          </SelectContent>
        </Select>
      </label>
    </div>
  );

  return (
    <div className="container-page min-w-0 py-10">
      <div className="flex min-w-0 items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow">Catalog trực tiếp</p>
          <h1 className="headline mt-2 text-3xl md:text-4xl">Sản phẩm</h1>
          <p className="mt-2 text-sm text-muted">{filtered.length} sản phẩm phù hợp</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          className="md:hidden"
          onClick={() => setSheetOpen(true)}
        >
          <SlidersHorizontal size={16} />
          Lọc
        </Button>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        <FilterChip
          active={category === "all" && group !== "consumer"}
          onClick={() => selectCategory("all")}
        >
          Tất cả
        </FilterChip>
        <FilterChip
          active={group === "consumer" && category === "all"}
          onClick={() => {
            catalogRef.current.category = "all";
            catalogRef.current.group = "consumer";
            setCategory("all");
            setGroup("consumer");
            syncUrl(query, "all", "consumer");
          }}
        >
          Tiêu dùng
        </FilterChip>
        {categories.map((item) => (
          <FilterChip
            key={item.slug}
            active={category === item.slug}
            onClick={() => selectCategory(item.slug)}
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
              className="border border-line bg-tint px-3 py-1 text-xs font-medium text-brand-deep"
            >
              {pill}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-8 grid min-w-0 gap-8 md:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden h-fit min-w-0 border border-line bg-white p-5 md:block">{filters}</aside>
        <div className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-6">
          {filtered.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 border border-line bg-white p-8 text-center">
          <p className="text-sm text-muted">
            Chưa có sản phẩm khớp bộ lọc. Đặt lại để xem toàn bộ catalog.
          </p>
          <button
            type="button"
            className="btn-primary mt-5"
            onClick={() => {
              catalogRef.current.query = "";
              catalogRef.current.category = "all";
              catalogRef.current.group = "";
              setQuery("");
              setCategory("all");
              setGroup("");
              setOrderType("all");
              setPriceRange("all");
              setSort("featured");
              syncUrl("", "all", "");
            }}
          >
            Xóa bộ lọc
          </button>
        </div>
      ) : null}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="bottom"
          overlayClassName="md:hidden"
          className="md:hidden"
        >
          <SheetHeader>
            <SheetTitle>Lọc & sắp xếp</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto px-5 py-4">
            {filters}
            <Button
              type="button"
              className="mt-6 w-full"
              onClick={() => setSheetOpen(false)}
            >
              Xem {filtered.length} sản phẩm
            </Button>
          </div>
        </SheetContent>
      </Sheet>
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
        "shrink-0 whitespace-nowrap border px-3 py-2 text-sm",
        active
          ? "border-brand bg-brand text-white"
          : "border-line bg-white text-foreground",
      )}
    >
      {children}
    </button>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGrid, SlidersHorizontal, Table2, X } from "lucide-react";
import { categories } from "@/data/categories";
import { catalogService } from "@/services/catalog.service";
import { ProductCard } from "@/components/product/product-card";
import { ProductTable } from "@/components/catalog/product-table";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { productMatchesQuery, supplyChannelOf } from "@/lib/catalog-meta";
import { cn } from "@/lib/cn";
import type { CategorySlug, SupplyChannel } from "@/types/commerce";

type ViewMode = "grid" | "table";
type SortMode = "default" | "price-asc" | "price-desc";

function parseCategory(value: string | null): CategorySlug | "all" {
  if (value && categories.some((item) => item.slug === value)) {
    return value as CategorySlug;
  }
  return "all";
}

function parseChannel(value: string | null): SupplyChannel | "all" {
  if (value === "domestic" || value === "amazon" || value === "b2b") return value;
  return "all";
}

export function CatalogBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const products = catalogService.listProductsSync();
  const urlQuery = searchParams.get("q") || "";
  const category = parseCategory(searchParams.get("category"));
  const channel = parseChannel(searchParams.get("channel"));
  const view: ViewMode = searchParams.get("view") === "table" ? "table" : "grid";
  const inStockOnly = searchParams.get("stock") === "1";
  const vatOnly = searchParams.get("vat") === "1";
  const sort = (searchParams.get("sort") as SortMode) || "default";
  const invalidCategory = Boolean(searchParams.get("category") && category === "all");

  const [query, setQuery] = useState(urlQuery);
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery);
    setQuery(urlQuery);
  }
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (media.matches) setSheetOpen(false);
    };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  function buildParams(next: {
    q?: string;
    category?: CategorySlug | "all";
    channel?: SupplyChannel | "all";
    view?: ViewMode;
    stock?: boolean;
    vat?: boolean;
    sort?: SortMode;
  }) {
    const params = new URLSearchParams();
    const q = (next.q ?? query).trim();
    const nextCategory = next.category ?? category;
    const nextChannel = next.channel ?? channel;
    const nextView = next.view ?? view;
    const nextStock = next.stock ?? inStockOnly;
    const nextVat = next.vat ?? vatOnly;
    const nextSort = next.sort ?? sort;
    if (q) params.set("q", q);
    if (nextCategory !== "all") params.set("category", nextCategory);
    if (nextChannel !== "all") params.set("channel", nextChannel);
    if (nextView === "table") params.set("view", "table");
    if (nextStock) params.set("stock", "1");
    if (nextVat) params.set("vat", "1");
    if (nextSort !== "default") params.set("sort", nextSort);
    return params;
  }

  function sync(next: Parameters<typeof buildParams>[0]) {
    const qs = buildParams(next).toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const list = products.filter((product) => {
    const matchesQuery = productMatchesQuery(product, query);
    const matchesCategory = category === "all" || product.category === category;
    const matchesChannel = channel === "all" || supplyChannelOf(product) === channel;
    const matchesStock =
      !inStockOnly ||
      ((product.stock_status === "in_stock" || product.stock_status === "low_stock") &&
        product.lead_time_bucket === "1-3");
    const matchesVat = !vatOnly || product.vat_invoice;
    return matchesQuery && matchesCategory && matchesChannel && matchesStock && matchesVat;
  });
  const filtered =
    sort === "price-asc"
      ? [...list].sort((a, b) => (a.selling_price ?? Infinity) - (b.selling_price ?? Infinity))
      : sort === "price-desc"
        ? [...list].sort((a, b) => (b.selling_price ?? -1) - (a.selling_price ?? -1))
        : list;

  const activeFilters = [
    channel !== "all"
      ? {
          key: "channel",
          label:
            channel === "domestic"
              ? "Luồng: Hàng có sẵn nội địa"
              : channel === "amazon"
                ? "Luồng: Đặt hộ Amazon"
                : "Luồng: Báo giá B2B",
          clear: () => sync({ channel: "all" }),
        }
      : null,
    category !== "all"
      ? {
          key: "category",
          label: categories.find((item) => item.slug === category)?.name || category,
          clear: () => sync({ category: "all" }),
        }
      : null,
    inStockOnly
      ? { key: "stock", label: "Kho: Sẵn kho 1–3 ngày", clear: () => sync({ stock: false }) }
      : null,
    vatOnly ? { key: "vat", label: "Xuất hóa đơn VAT", clear: () => sync({ vat: false }) } : null,
    query.trim()
      ? { key: "q", label: `Từ khóa: ${query.trim()}`, clear: () => { setQuery(""); sync({ q: "" }); } }
      : null,
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const counts = {
    all: products.length,
    domestic: products.filter((product) => supplyChannelOf(product) === "domestic").length,
    amazon: products.filter((product) => supplyChannelOf(product) === "amazon").length,
    b2b: products.filter((product) => supplyChannelOf(product) === "b2b").length,
  };

  const filters = (
    <div className="space-y-4 text-sm">
      <div className="flex items-center justify-between">
        <p className="inline-flex items-center gap-2 font-bold">
          <SlidersHorizontal size={15} />
          Bộ lọc
          {activeFilters.length > 0 ? <span className="badge badge-brand">{activeFilters.length}</span> : null}
        </p>
        {activeFilters.length > 0 ? (
          <button type="button" className="inline-link text-xs" onClick={() => { setQuery(""); router.push(pathname); }}>
            Xóa tất cả
          </button>
        ) : null}
      </div>
      <div>
        <p className="mb-2 text-xs font-bold uppercase text-muted">Ngành hàng</p>
        <div className="space-y-2">
          {categories.map((item) => {
            const count = products.filter((product) => product.category === item.slug).length;
            return (
              <label key={item.slug} className="flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  checked={category === item.slug}
                  onChange={() => sync({ category: category === item.slug ? "all" : item.slug })}
                />
                {item.name} ({count})
              </label>
            );
          })}
        </div>
      </div>
      <div className="border-t border-line pt-3">
        <p className="mb-2 text-xs font-bold uppercase text-muted">Tình trạng kho</p>
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={inStockOnly} onChange={(event) => sync({ stock: event.target.checked })} />
          Sẵn kho giao 1–3 ngày
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={vatOnly} onChange={(event) => sync({ vat: event.target.checked })} />
          Xuất hóa đơn VAT
        </label>
      </div>
    </div>
  );

  return (
    <div className="container-page min-w-0 py-4">
      <p className="text-xs text-muted">
        <Link href="/">Trang chủ</Link> / <span className="font-semibold text-foreground">Danh mục SKU</span>
      </p>
      <div className="mt-3 flex min-w-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="headline text-[22px] md:text-[28px]">Danh mục sản phẩm</h1>
          <p className="tabular-nums mt-1 text-sm text-muted">
            Hiển thị {filtered.length} SKU khớp bộ lọc (trong tổng {products.length} SKU)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="catalog-sort">Sắp xếp</label>
          <select
            id="catalog-sort"
            className="field w-auto min-w-[180px]"
            value={sort}
            onChange={(event) => sync({ sort: event.target.value as SortMode })}
          >
            <option value="default">Sắp xếp: Mặc định</option>
            <option value="price-asc">Giá thấp đến cao</option>
            <option value="price-desc">Giá cao đến thấp</option>
          </select>
          <div className="hidden overflow-hidden rounded-[4px] border border-[var(--color-control-border)] md:inline-flex">
            <button
              type="button"
              aria-pressed={view === "grid"}
              className={cn("inline-flex min-h-11 items-center gap-1 px-3 text-sm", view === "grid" ? "bg-tint text-brand-deep" : "bg-white")}
              onClick={() => sync({ view: "grid" })}
            >
              <LayoutGrid size={15} />
              Lưới
            </button>
            <button
              type="button"
              aria-pressed={view === "table"}
              className={cn("inline-flex min-h-11 items-center gap-1 border-l border-[var(--color-control-border)] px-3 text-sm", view === "table" ? "bg-tint text-brand-deep" : "bg-white")}
              onClick={() => sync({ view: "table" })}
            >
              <Table2 size={15} />
              Bảng
            </button>
          </div>
          <Button type="button" variant="secondary" className="md:hidden" onClick={() => setSheetOpen(true)}>
            <SlidersHorizontal size={16} />
            Lọc{activeFilters.length > 0 ? ` (${activeFilters.length})` : ""}
          </Button>
        </div>
      </div>

      {invalidCategory ? (
        <p className="callout callout-warning mt-3">Danh mục trên liên kết không hợp lệ. Đang hiển thị toàn bộ catalog.</p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2 border-b border-[var(--color-border-strong)] pb-3">
        {(
          [
            ["all", `Tất cả (${counts.all})`],
            ["domestic", `Hàng có sẵn nội địa (${counts.domestic})`],
            ["amazon", `Đặt hộ Amazon (${counts.amazon})`],
            ["b2b", `Báo giá B2B (${counts.b2b})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={channel === id}
            className={channel === id ? "btn-primary" : "btn-secondary"}
            onClick={() => sync({ channel: id })}
          >
            {label}
          </button>
        ))}
      </div>

      {activeFilters.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted">Đang áp dụng:</span>
          {activeFilters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className="badge badge-brand min-h-11"
              onClick={filter.clear}
            >
              {filter.label}
              <X size={13} />
            </button>
          ))}
          <button type="button" className="btn-ghost text-xs" onClick={() => { setQuery(""); router.push(pathname); }}>
            Xóa bộ lọc
          </button>
        </div>
      ) : null}

      <div className="mt-4 grid min-w-0 gap-4 md:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="surface hidden h-fit min-w-0 p-4 md:block">{filters}</aside>
        <div className="min-w-0">
          {filtered.length === 0 ? (
            <div className="surface p-8 text-center">
              <h2 className="text-lg font-bold">
                {query.trim()
                  ? `Không tìm thấy sản phẩm cho từ khóa “${query.trim()}”`
                  : "Không có sản phẩm khớp bộ lọc"}
              </h2>
              <p className="mt-2 text-sm text-muted">
                Thử tìm bằng tiếng Việt không dấu, mã SKU hoặc gỡ bớt điều kiện lọc.
              </p>
              <div className="mt-4 flex flex-col items-center justify-center gap-2 sm:flex-row">
                <button type="button" className="btn-primary" onClick={() => { setQuery(""); router.push(pathname); }}>
                  Xóa từ khóa & Xem {products.length} SKU
                </button>
                <Link href="/global-order/" className="btn-secondary">Gửi yêu cầu đặt hộ</Link>
                <Link href="/sourcing/" className="btn-secondary">Báo giá B2B</Link>
              </div>
            </div>
          ) : view === "table" ? (
            <>
              <div className="hidden md:block">
                <ProductTable products={filtered} />
              </div>
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filtered.map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>
            </>
          ) : (
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" overlayClassName="md:hidden" className="md:hidden">
          <SheetHeader>
            <SheetTitle>Bộ lọc catalog</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto px-4 py-3">
            {filters}
            <Button type="button" className="mt-4 w-full" onClick={() => setSheetOpen(false)}>
              Xem {filtered.length} SKU
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

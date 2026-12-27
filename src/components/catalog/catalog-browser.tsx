"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGrid, SlidersHorizontal, Table2 } from "lucide-react";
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
import {
  LEAD_TIME_BUCKET_LABEL,
  catalogOrigins,
  hasMoqTiers,
  productMatchesQuery,
  supplyChannelOf,
} from "@/lib/catalog-meta";
import { cn } from "@/lib/cn";
import { withBasePath } from "@/lib/paths";
import type { CategorySlug, LeadTimeBucket, SupplyChannel } from "@/types/commerce";

type ViewMode = "grid" | "table";

const PRICE_RANGES = [
  { id: "all", label: "Mọi mức giá", min: 0, max: Infinity },
  { id: "under-150", label: "Dưới 150.000 ₫", min: 0, max: 149999 },
  { id: "150-400", label: "150.000 – 400.000 ₫", min: 150000, max: 400000 },
  { id: "over-400", label: "Trên 400.000 ₫", min: 400001, max: Infinity },
];

function parseCategory(value: string | null): CategorySlug | "all" {
  if (value && categories.some((item) => item.slug === value)) {
    return value as CategorySlug;
  }
  return "all";
}

export function CatalogBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const products = catalogService.listProductsSync();
  const urlQuery = searchParams.get("q") || "";
  const category = parseCategory(searchParams.get("category"));
  const view: ViewMode = searchParams.get("view") === "table" ? "table" : "grid";

  const [query, setQuery] = useState(urlQuery);
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  const [searchFocused, setSearchFocused] = useState(false);
  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery);
    if (!searchFocused) {
      setQuery(urlQuery);
    }
  }

  const [channel, setChannel] = useState<SupplyChannel | "all">("all");
  const [priceRange, setPriceRange] = useState("all");
  const [leadTime, setLeadTime] = useState<LeadTimeBucket | "all">("all");
  const [moqOnly, setMoqOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [vatOnly, setVatOnly] = useState(false);
  const [origins, setOrigins] = useState<string[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const originOptions = useMemo(() => catalogOrigins(products), [products]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (media.matches) setSheetOpen(false);
    };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  function catalogQueryString(
    nextQuery: string,
    nextCategory: CategorySlug | "all",
    nextView: ViewMode,
  ) {
    const params = new URLSearchParams();
    const trimmed = nextQuery.trim();
    if (trimmed) params.set("q", trimmed);
    if (nextCategory !== "all") params.set("category", nextCategory);
    if (nextView === "table") params.set("view", "table");
    return params.toString();
  }

  function catalogHref(
    nextQuery: string,
    nextCategory: CategorySlug | "all",
    nextView: ViewMode,
  ) {
    const qs = catalogQueryString(nextQuery, nextCategory, nextView);
    return qs ? `${pathname}?${qs}` : pathname;
  }

  function syncUrl(nextQuery: string, nextCategory: CategorySlug | "all", nextView: ViewMode) {
    router.replace(catalogHref(nextQuery, nextCategory, nextView), { scroll: false });
  }

  function writeQueryUrl(nextQuery: string, nextCategory: CategorySlug | "all", nextView: ViewMode) {
    window.history.replaceState(
      window.history.state,
      "",
      withBasePath(catalogHref(nextQuery, nextCategory, nextView)),
    );
  }

  const filtered = useMemo(() => {
    const range = PRICE_RANGES.find((item) => item.id === priceRange) || PRICE_RANGES[0];
    const q = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesQuery = !q || productMatchesQuery(product, query);
      const matchesCategory = category === "all" || product.category === category;
      const matchesChannel = channel === "all" || supplyChannelOf(product) === channel;
      const matchesPrice =
        range.id === "all"
          ? true
          : product.selling_price !== null &&
            product.selling_price >= range.min &&
            product.selling_price <= range.max;
      const matchesLead = leadTime === "all" || product.lead_time_bucket === leadTime;
      const matchesMoq = !moqOnly || hasMoqTiers(product);
      const matchesStock = !inStockOnly || product.stock_status === "in_stock" || product.stock_status === "low_stock";
      const matchesVat = !vatOnly || product.vat_invoice;
      const matchesOrigin = origins.length === 0 || origins.includes(product.origin);
      return (
        matchesQuery &&
        matchesCategory &&
        matchesChannel &&
        matchesPrice &&
        matchesLead &&
        matchesMoq &&
        matchesStock &&
        matchesVat &&
        matchesOrigin
      );
    });
  }, [products, query, category, channel, priceRange, leadTime, moqOnly, inStockOnly, vatOnly, origins]);

  const filters = (
    <div className="space-y-4 text-sm">
      <label className="block">
        <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em] text-muted">
          SKU / từ khóa
        </span>
        <input
          value={query}
          onFocus={() => {
            setSearchFocused(true);
          }}
          onBlur={() => {
            setSearchFocused(false);
            writeQueryUrl(query, category, view);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
          className="field"
          placeholder="DM-PET-001, giấy K80..."
        />
      </label>
      <FilterGroup title="Ngành hàng">
        <Chip active={category === "all"} onClick={() => { syncUrl(query, "all", view); }}>
          Tất cả
        </Chip>
        {categories.map((item) => (
          <Chip
            key={item.slug}
            active={category === item.slug}
            onClick={() => {
              syncUrl(query, item.slug, view);
            }}
          >
            {item.shortName}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="Hình thức cung ứng">
        {(
          [
            ["all", "Tất cả"],
            ["domestic", "Nội địa"],
            ["amazon", "Đặt hộ Amazon"],
            ["b2b", "Báo giá B2B"],
          ] as const
        ).map(([id, label]) => (
          <Chip key={id} active={channel === id} onClick={() => setChannel(id)}>
            {label}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="Xuất xứ">
        <Chip active={origins.length === 0} onClick={() => setOrigins([])}>
          Tất cả
        </Chip>
        {originOptions.map((origin) => (
          <Chip
            key={origin}
            active={origins.includes(origin)}
            onClick={() =>
              setOrigins((current) =>
                current.includes(origin)
                  ? current.filter((item) => item !== origin)
                  : [...current, origin],
              )
            }
          >
            {origin}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="Khoảng giá">
        {PRICE_RANGES.map((item) => (
          <Chip key={item.id} active={priceRange === item.id} onClick={() => setPriceRange(item.id)}>
            {item.label}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="Thời gian giao">
        <Chip active={leadTime === "all"} onClick={() => setLeadTime("all")}>
          Tất cả
        </Chip>
        {(Object.keys(LEAD_TIME_BUCKET_LABEL) as LeadTimeBucket[]).map((bucket) => (
          <Chip key={bucket} active={leadTime === bucket} onClick={() => setLeadTime(bucket)}>
            {LEAD_TIME_BUCKET_LABEL[bucket]}
          </Chip>
        ))}
      </FilterGroup>
      <div className="space-y-2">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={moqOnly} onChange={(event) => setMoqOnly(event.target.checked)} />
          Có bậc giá sỉ / MOQ
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)} />
          Sẵn kho
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={vatOnly} onChange={(event) => setVatOnly(event.target.checked)} />
          Có xuất VAT
        </label>
      </div>
    </div>
  );

  return (
    <div className="container-page min-w-0 py-4">
      <div className="flex min-w-0 flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Catalog SKU</p>
          <h1 className="headline mt-1 text-2xl">Sản phẩm Dolphin Mart</h1>
          <p className="tabular-nums mt-1 text-sm text-muted">{filtered.length} SKU phù hợp</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex border border-line bg-white">
            <button
              type="button"
              className={cn("inline-flex min-h-10 items-center gap-1 px-3 text-sm", view === "grid" ? "bg-brand text-white" : "")}
              onClick={() => {
                syncUrl(query, category, "grid");
              }}
            >
              <LayoutGrid size={15} />
              Lưới
            </button>
            <button
              type="button"
              className={cn("inline-flex min-h-10 items-center gap-1 px-3 text-sm", view === "table" ? "bg-brand text-white" : "")}
              onClick={() => {
                syncUrl(query, category, "table");
              }}
            >
              <Table2 size={15} />
              Bảng
            </button>
          </div>
          <Button type="button" variant="secondary" className="md:hidden" onClick={() => setSheetOpen(true)}>
            <SlidersHorizontal size={16} />
            Lọc
          </Button>
        </div>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 md:hidden">
        <Chip active={category === "all"} onClick={() => { syncUrl(query, "all", view); }}>
          Tất cả
        </Chip>
        {categories.map((item) => (
          <Chip
            key={item.slug}
            active={category === item.slug}
            onClick={() => {
              syncUrl(query, item.slug, view);
            }}
          >
            {item.shortName}
          </Chip>
        ))}
      </div>

      <div className="mt-4 grid min-w-0 gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden h-fit min-w-0 border border-line bg-white p-3 md:block">{filters}</aside>
        <div className="min-w-0">
          {view === "table" ? (
            <>
              <div className="hidden md:block">
                <ProductTable products={filtered} />
              </div>
              <div className="grid grid-cols-1 gap-2 md:hidden">
                {filtered.map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>
            </>
          ) : (
            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          )}
          {filtered.length === 0 ? (
            <div className="mt-4 border border-line bg-white p-6 text-center text-sm text-muted">
              Không có SKU khớp bộ lọc.
            </div>
          ) : null}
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

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-muted">{title}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Chip({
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
        "inline-flex min-h-10 shrink-0 items-center whitespace-nowrap border px-2 py-1 text-[12px]",
        active ? "border-brand bg-brand text-white" : "border-line bg-white text-foreground",
      )}
    >
      {children}
    </button>
  );
}

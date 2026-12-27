"use client";

import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { catalogService } from "@/services/catalog.service";
import {
  SUPPLY_CHANNEL_LABEL,
  productMatchesQuery,
  supplyChannelOf,
} from "@/lib/catalog-meta";
import { SUPPLY_TRACK_ICONS } from "@/lib/catalog-icons";
import { formatVnd } from "@/lib/format";
import { cn } from "@/lib/cn";
import { ProductImage } from "@/components/product/product-image";

export function SkuSearch({
  variant = "header",
  initialQuery = "",
  inputId,
  onNavigate,
}: {
  variant?: "header" | "hero" | "menu";
  initialQuery?: string;
  inputId?: string;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const generatedId = useId();
  const id = inputId ?? generatedId;
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const products = catalogService.listProductsSync();

  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    return products.filter((product) => productMatchesQuery(product, query)).slice(0, 4);
  }, [products, query]);

  useEffect(() => {
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  function goToResults() {
    const q = query.trim();
    setOpen(false);
    onNavigate?.();
    router.push(q ? `/products/?q=${encodeURIComponent(q)}` : "/products/");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    goToResults();
  }

  const showDropdown = open && query.trim().length > 0;
  const tall = variant === "hero";

  return (
    <div ref={rootRef} className="relative min-w-0 flex-1">
      <form onSubmit={onSubmit} className="min-w-0">
        <label className="sr-only" htmlFor={id}>
          Tìm SKU hoặc tên hàng
        </label>
        <div
          className={cn(
            "flex w-full min-w-0 border border-line bg-white",
            tall && "shadow-sm",
          )}
        >
          <input
            id={id}
            value={query}
            autoComplete="off"
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
            }}
            placeholder="Tìm SKU, tên hàng, quy cách..."
            className={cn(
              "min-w-0 flex-1 px-3 outline-none",
              tall ? "min-h-12 text-base" : "min-h-11 text-sm",
            )}
          />
          <button
            type="submit"
            className={cn(
              "inline-flex items-center gap-1 bg-brand px-3 font-semibold text-white",
              tall ? "min-h-12 text-sm" : "min-h-11 text-sm",
            )}
          >
            <Search size={15} />
            Tìm
          </button>
        </div>
      </form>

      {showDropdown ? (
        <div
          role="listbox"
          aria-label="Gợi ý sản phẩm"
          className="absolute inset-x-0 top-[calc(100%+4px)] z-50 max-h-[min(380px,70vh)] overflow-y-auto border border-line bg-white shadow-sm"
        >
          {suggestions.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted">Không có SKU khớp từ khóa này.</p>
          ) : (
            <ul>
              {suggestions.map((product) => {
                const channel = supplyChannelOf(product);
                const TrackIcon = SUPPLY_TRACK_ICONS[channel];
                return (
                  <li key={product.slug}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={false}
                      className="flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left hover:bg-tint"
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                        router.push(`/products/${product.slug}/`);
                      }}
                    >
                      <span className="h-12 w-12 shrink-0 overflow-hidden bg-stone">
                        <ProductImage fileName={product.images[0]} alt={product.name} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="tabular-nums block text-[11px] font-semibold text-brand">
                          {product.sku}
                        </span>
                        <span className="block truncate text-sm font-medium">{product.name}</span>
                        <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted">
                          <TrackIcon size={12} />
                          {SUPPLY_CHANNEL_LABEL[channel]}
                        </span>
                      </span>
                      <span className="tabular-price shrink-0 text-sm font-semibold">
                        {product.selling_price === null
                          ? "Báo giá"
                          : formatVnd(product.selling_price)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <button
            type="button"
            className="flex min-h-11 w-full items-center justify-center border-t border-line px-3 text-sm font-semibold text-brand hover:bg-tint"
            onClick={goToResults}
          >
            Xem tất cả kết quả
          </button>
        </div>
      ) : null}
    </div>
  );
}

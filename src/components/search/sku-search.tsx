"use client";

import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { catalogService } from "@/services/catalog.service";
import { productMatchesQuery } from "@/lib/catalog-meta";
import { formatVnd } from "@/lib/format";
import { ProductImage } from "@/components/product/product-image";

export function SkuSearch({
  variant = "header",
  initialQuery = "",
  inputId,
}: {
  variant?: "header" | "hero" | "menu";
  initialQuery?: string;
  inputId?: string;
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
    router.push(q ? `/products/?q=${encodeURIComponent(q)}` : "/products/");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    goToResults();
  }

  const showDropdown = open && query.trim().length > 0;

  return (
    <div ref={rootRef} className="relative min-w-0 flex-1">
      <form onSubmit={onSubmit} className="min-w-0">
        <label className="sr-only" htmlFor={id}>
          Tìm SKU, tên sản phẩm, quy cách
        </label>
        <div className="flex w-full min-w-0 overflow-hidden rounded-[4px] border border-[var(--color-control-border)] bg-white focus-within:shadow-[0_0_0_2px_#fff,0_0_0_4px_#7C3AED]">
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
            placeholder="Tìm mã SKU, tên sản phẩm, quy cách..."
            className="min-h-11 min-w-0 flex-1 px-3 text-sm outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-11 items-center gap-1 bg-brand px-3 text-sm font-semibold text-white hover:bg-brand-ink"
          >
            <Search size={15} />
            <span className={variant === "menu" ? "" : "sr-only sm:not-sr-only"}>Tìm</span>
          </button>
        </div>
      </form>

      {showDropdown ? (
        <div className="absolute inset-x-0 top-[calc(100%+4px)] z-50 max-h-[min(380px,70vh)] overflow-y-auto border border-line bg-white shadow-sm">
          {suggestions.length === 0 ? (
            <div className="px-3 py-4 text-sm">
              <p className="font-semibold">Không tìm thấy sản phẩm cho từ khóa này.</p>
              <p className="mt-1 text-muted">Thử tiếng Việt không dấu, mã SKU, hoặc chuyển sang luồng khác.</p>
              <div className="mt-3 grid gap-2">
                <button type="button" className="btn-secondary w-full" onClick={goToResults}>
                  Xem danh mục
                </button>
                <button
                  type="button"
                  className="btn-secondary w-full"
                  onClick={() => {
                    setOpen(false);
                    router.push("/global-order/");
                  }}
                >
                  Gửi yêu cầu đặt hộ
                </button>
                <button
                  type="button"
                  className="btn-secondary w-full"
                  onClick={() => {
                    setOpen(false);
                    router.push("/sourcing/");
                  }}
                >
                  Báo giá B2B
                </button>
              </div>
            </div>
          ) : (
            <ul>
              {suggestions.map((product) => (
                <li key={product.slug}>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left hover:bg-tint"
                    onClick={() => {
                      setOpen(false);
                      router.push(`/products/${product.slug}/`);
                    }}
                  >
                    <span className="h-12 w-12 shrink-0 overflow-hidden bg-stone">
                      <ProductImage fileName={product.images[0]} alt="" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="tabular-nums block text-xs font-semibold text-brand">
                        {product.sku}
                      </span>
                      <span className="block truncate text-sm font-medium">{product.name}</span>
                    </span>
                    <span className="tabular-price shrink-0 text-sm font-semibold">
                      {product.selling_price === null ? "Báo giá" : formatVnd(product.selling_price)}
                    </span>
                  </button>
                </li>
              ))}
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

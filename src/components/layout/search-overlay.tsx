"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useUi } from "@/context/ui-context";
import { getStorefrontProducts } from "@/lib/storefront";
import { ProductImage } from "@/components/product/product-image";
import { Price } from "@/components/product/price";

export function SearchOverlay() {
  const { searchOpen, closeSearch } = useUi();
  const [query, setQuery] = useState("");
  const products = getStorefrontProducts();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter((product) =>
      [product.name, product.summary, product.sku, ...product.tags]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [products, query]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-navy/40 p-4">
      <div className="mx-auto mt-8 w-full max-w-2xl rounded-3xl bg-white p-4 shadow-xl">
        <div className="flex items-center gap-2">
          <Search size={18} className="text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm dây dắt, giấy in bill, hạt nhựa..."
            className="field border-0 px-0 focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-sand"
            aria-label="Đóng tìm kiếm"
          >
            <X size={18} />
          </button>
        </div>
        <div className="mt-3 max-h-[60vh] space-y-2 overflow-y-auto">
          {results.map((product) => (
            <Link
              key={product.slug}
              href={`/products/${product.slug}/`}
              onClick={closeSearch}
              className="flex items-center gap-3 rounded-2xl p-2 hover:bg-sand"
            >
              <div className="h-14 w-14 overflow-hidden rounded-xl bg-sand">
                <ProductImage fileName={product.images[0]} alt={product.name} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-navy">
                  {product.name}
                </p>
                <Price product={product} />
              </div>
            </Link>
          ))}
          {results.length === 0 ? (
            <p className="px-2 py-6 text-sm text-muted">
              Không tìm thấy sản phẩm phù hợp.
            </p>
          ) : null}
        </div>
        <Link
          href={`/products/?q=${encodeURIComponent(query)}`}
          onClick={closeSearch}
          className="btn-secondary mt-3 w-full"
        >
          Xem tất cả kết quả
        </Link>
      </div>
    </div>
  );
}

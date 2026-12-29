"use client";

import { usePathname } from "next/navigation";
import { catalogService } from "@/services/catalog.service";
import { useCompare } from "@/context/compare-context";
import { CompareDialog } from "@/components/catalog/compare-dialog";

export function CompareTray() {
  const pathname = usePathname();
  const { slugs, remove, clear, openCompare } = useCompare();
  const products = slugs
    .map((slug) => catalogService.getProductBySlugSync(slug))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));
  const onProductPage =
    pathname.startsWith("/products/") && pathname !== "/products/" && pathname !== "/products";

  return (
    <>
      {products.length > 0 ? (
        <div
          className={`fixed inset-x-0 z-30 border-t border-line bg-white md:bottom-0 md:pr-28 ${
            onProductPage
              ? "bottom-[calc(148px+env(safe-area-inset-bottom))]"
              : "bottom-[calc(64px+env(safe-area-inset-bottom))]"
          }`}
        >
          <div className="container-page flex min-w-0 items-center gap-2 py-2">
            <p className="shrink-0 text-xs font-semibold">
              So sánh <span className="tabular-nums">{products.length}</span>/4
            </p>
            <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
              {products.map((product) => (
                <button
                  key={product.slug}
                  type="button"
                  onClick={() => remove(product.slug)}
                  className="inline-flex min-h-11 shrink-0 items-center border border-[var(--color-control-border)] bg-[var(--color-bg)] px-3 text-xs"
                  aria-label={`Bỏ ${product.sku} khỏi so sánh`}
                >
                  <span className="tabular-nums font-semibold">{product.sku}</span> ×
                </button>
              ))}
            </div>
            <button type="button" className="btn-secondary shrink-0" onClick={clear}>
              Xóa
            </button>
            <button type="button" className="btn-primary shrink-0" onClick={openCompare}>
              So sánh nhanh
            </button>
          </div>
        </div>
      ) : null}
      <CompareDialog />
    </>
  );
}

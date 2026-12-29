import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Sản phẩm",
  "Catalog Dolphin Mart: SKU nội địa, đặt hộ Amazon và vật tư báo giá B2B.",
);

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16" role="status" aria-live="polite">
          <p className="text-sm text-muted">Đang tải danh mục sản phẩm…</p>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            <div className="aspect-square animate-pulse bg-white" />
            <div className="hidden aspect-square animate-pulse bg-white sm:block" />
            <div className="hidden aspect-square animate-pulse bg-white md:block" />
          </div>
        </div>
      }
    >
      <CatalogBrowser />
    </Suspense>
  );
}

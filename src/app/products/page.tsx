import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Sản phẩm",
  "Catalog Dolphin Retail: hàng nội địa giao nhanh, sản phẩm đặt hộ quốc tế và vật tư báo giá B2B.",
);

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16">
          <div className="h-8 w-40 animate-pulse bg-stone" />
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            <div className="aspect-square animate-pulse bg-white" />
            <div className="aspect-square animate-pulse bg-white" />
            <div className="hidden aspect-square animate-pulse bg-white md:block" />
          </div>
        </div>
      }
    >
      <CatalogBrowser />
    </Suspense>
  );
}

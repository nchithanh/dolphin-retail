import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";

export const metadata = {
  title: "Sản phẩm",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16 text-sm text-muted">
          Đang tải danh sách sản phẩm...
        </div>
      }
    >
      <CatalogBrowser />
    </Suspense>
  );
}

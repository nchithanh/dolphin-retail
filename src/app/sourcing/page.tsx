import { Suspense } from "react";
import { RfqForm } from "@/components/sourcing/rfq-form";
import { SourcingCatalog } from "@/components/sourcing/sourcing-catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Báo giá B2B",
  "Bảng vật tư nhà máy và form RFQ Dolphin Mart. Tư vấn Zalo 0779 937 633.",
);

export default function SourcingPage() {
  return (
    <div className="container-page min-w-0 py-4">
      <p className="text-xs text-muted">Trang chủ / Báo giá B2B & Nhà máy</p>
      <div className="mt-2 mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="headline text-[22px] md:text-[28px]">Cung ứng vật tư B2B & Nhà máy</h1>
          <p className="mt-1 text-sm text-muted">
            Gửi yêu cầu báo giá cho vật tư công nghiệp theo số lượng tối thiểu của từng sản phẩm.
          </p>
        </div>
        <a href="#rfq-form" className="btn-primary">
          Đi tới form yêu cầu báo giá
        </a>
      </div>
      <SourcingCatalog />
      <div className="mt-6">
        <Suspense fallback={<div className="h-72 animate-pulse bg-white" role="status" aria-label="Đang tải biểu mẫu báo giá" />}>
          <RfqForm />
        </Suspense>
      </div>
    </div>
  );
}

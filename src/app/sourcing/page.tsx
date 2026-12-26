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
      <p className="eyebrow">B2B / Industrial sourcing</p>
      <h1 className="headline mt-1 text-2xl">Vật tư nhà máy & yêu cầu báo giá</h1>
      <div className="mt-4">
        <SourcingCatalog />
      </div>
      <div className="mt-6">
        <Suspense fallback={<div className="h-72 animate-pulse bg-white" />}>
          <RfqForm />
        </Suspense>
      </div>
    </div>
  );
}

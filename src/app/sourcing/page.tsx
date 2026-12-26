import { Suspense } from "react";
import { RfqForm } from "@/components/sourcing/rfq-form";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Báo giá B2B",
  "Gửi yêu cầu báo giá vật tư công nghiệp và đơn sỉ Dolphin Retail. Tư vấn Zalo 0779 937 633.",
);

export default function SourcingPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16">
          <div className="h-8 w-56 animate-pulse bg-stone" />
          <div className="mt-6 h-72 animate-pulse bg-white" />
        </div>
      }
    >
      <RfqForm />
    </Suspense>
  );
}

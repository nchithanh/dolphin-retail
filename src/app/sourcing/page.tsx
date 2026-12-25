import { Suspense } from "react";
import { RfqForm } from "@/components/sourcing/rfq-form";

export const metadata = {
  title: "Đặt hàng / B2B",
};

export default function SourcingPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16 text-sm text-muted">
          Đang tải biểu mẫu báo giá...
        </div>
      }
    >
      <RfqForm />
    </Suspense>
  );
}

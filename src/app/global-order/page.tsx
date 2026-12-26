import { Suspense } from "react";
import { GlobalOrderForm } from "@/components/global-order/global-order-form";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Đặt hộ quốc tế",
  "Đặt hộ Amazon và hàng quốc tế với Dolphin Retail. Ước tính chi phí minh bạch, đặt cọc 50% hoặc thanh toán 100%, giao dự kiến 2–4 tuần.",
);

export default function GlobalOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16">
          <div className="h-8 w-56 animate-pulse bg-stone" />
          <div className="mt-6 h-72 animate-pulse bg-white" />
        </div>
      }
    >
      <GlobalOrderForm />
    </Suspense>
  );
}

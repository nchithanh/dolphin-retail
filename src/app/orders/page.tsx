import { Suspense } from "react";
import { OrderTracker } from "@/components/orders/order-tracker";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Tra cứu đơn hàng",
  "Tra cứu đơn nội địa DR-, yêu cầu đặt hộ GLB- và báo giá B2B RFQ- của Dolphin Retail.",
);

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16">
          <div className="h-8 w-48 animate-pulse bg-stone" />
          <div className="mt-6 h-40 animate-pulse bg-white" />
        </div>
      }
    >
      <OrderTracker />
    </Suspense>
  );
}

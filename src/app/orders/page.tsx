import { Suspense } from "react";
import { OrderTracker } from "@/components/orders/order-tracker";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Tra cứu đơn hàng",
  "Tra cứu yêu cầu đã lưu trên thiết bị: đơn nội địa, đặt hộ, báo giá B2B và tư vấn dịch vụ.",
);

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16" role="status">
          <p className="text-sm text-muted">Đang tải trang tra cứu…</p>
        </div>
      }
    >
      <OrderTracker />
    </Suspense>
  );
}

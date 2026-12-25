import { Suspense } from "react";
import { OrderTracker } from "@/components/orders/order-tracker";

export const metadata = {
  title: "Tra cứu đơn hàng",
};

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-16 text-sm text-muted">
          Đang tải trang tra cứu...
        </div>
      }
    >
      <OrderTracker />
    </Suspense>
  );
}

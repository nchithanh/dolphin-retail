import { CheckoutForm } from "@/components/checkout/checkout-form";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Thanh toán nội địa",
  "Thanh toán đơn giao nhanh 1–3 ngày của Dolphin Retail. Hỗ trợ COD, chuyển khoản và hóa đơn VAT.",
);

export default function CheckoutPage() {
  return <CheckoutForm />;
}

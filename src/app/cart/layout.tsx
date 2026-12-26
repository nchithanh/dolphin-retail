import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Giỏ hàng nội địa",
  "Giỏ hàng giao nhanh 1–3 ngày của Dolphin Retail. Hàng đặt hộ quốc tế không nằm trong giỏ này.",
);

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}

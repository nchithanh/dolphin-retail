import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Giỏ hàng nội địa",
  "Giỏ hàng giao nhanh 1–3 ngày của Dolphin Mart. Hàng đặt hộ Amazon không nằm trong giỏ này.",
);

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}

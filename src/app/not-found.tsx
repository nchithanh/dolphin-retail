import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Không tìm thấy trang",
  "Đường dẫn không tồn tại trên cửa hàng Dolphin Retail.",
);

export default function NotFound() {
  return (
    <div className="container-page py-20 text-center">
      <p className="eyebrow">404</p>
      <h1 className="headline mt-3 text-3xl">Không tìm thấy trang này</h1>
      <p className="mt-3 text-muted">
        Đường dẫn có thể đã đổi. Bạn có thể quay về trang chủ hoặc xem sản phẩm.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link href="/" className="btn-primary">
          Về trang chủ
        </Link>
        <Link href="/products/" className="btn-secondary">
          Xem sản phẩm
        </Link>
      </div>
    </div>
  );
}

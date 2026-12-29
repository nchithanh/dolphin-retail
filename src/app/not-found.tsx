import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Không tìm thấy trang",
  "Đường dẫn không tồn tại trên cửa hàng Dolphin Mart.",
);

export default function NotFound() {
  return (
    <div className="container-page py-16 text-center">
      <p className="eyebrow">404</p>
      <h1 className="headline mt-3 text-3xl">Không tìm thấy trang này</h1>
      <p className="mx-auto mt-3 max-w-lg text-sm text-muted">
        Đường dẫn có thể đã đổi. Chọn một trong bốn mảng bên dưới hoặc quay về trang chủ.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
        <Link href="/" className="btn-primary">
          Về trang chủ
        </Link>
        <Link href="/products/?channel=domestic" className="btn-secondary">
          Hàng có sẵn
        </Link>
        <Link href="/global-order/" className="btn-secondary">
          Đặt hộ Amazon
        </Link>
        <Link href="/sourcing/" className="btn-secondary">
          Báo giá B2B
        </Link>
        <Link href="/services/" className="btn-secondary">
          Dịch vụ
        </Link>
      </div>
    </div>
  );
}

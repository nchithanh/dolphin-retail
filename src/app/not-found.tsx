import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal">
        404
      </p>
      <h1 className="mt-3 text-3xl font-semibold text-navy">
        Không tìm thấy trang này
      </h1>
      <p className="mt-3 text-muted">
        Đường dẫn có thể đã đổi. Bạn có thể quay về trang chủ hoặc xem sản phẩm.
      </p>
      <div className="mt-8 flex justify-center gap-3">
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

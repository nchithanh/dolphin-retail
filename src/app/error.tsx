"use client";

import { company } from "@/data/company";

export default function ErrorPage({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className="container-page py-16 text-center">
      <p className="eyebrow">Lỗi hiển thị</p>
      <h1 className="headline mt-2 text-3xl">Không tải được trang này</h1>
      <p className="mx-auto mt-3 max-w-lg text-sm text-muted">
        Bạn vẫn có thể thử tải lại. Nếu trình duyệt đang chặn lưu trữ, catalog vẫn xem được sau khi tải lại.
        Cần hỗ trợ, gọi hoặc nhắn Zalo {company.phone}.
      </p>
      <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button type="button" className="btn-primary" onClick={() => retry()}>
          Tải lại trang
        </button>
        <a href={company.zaloUrl} target="_blank" rel="noreferrer" className="btn-secondary">
          Liên hệ Zalo {company.zalo}
        </a>
      </div>
    </div>
  );
}

import { ImageOff } from "lucide-react";
import { ServiceConsultForm } from "@/components/services/service-consult-form";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Dịch vụ đối tác — Spa & Giáo dục",
  "Nội dung mẫu về dịch vụ spa và giáo dục. Để lại thông tin tư vấn trên Dolphin Mart.",
);

function SampleImage({ label }: { label: string }) {
  return (
    <div className="flex aspect-[16/9] flex-col items-center justify-center gap-2 border-b border-line bg-[var(--color-surface-subtle)] px-4 text-center text-xs font-semibold text-muted">
      <ImageOff size={28} aria-hidden />
      <span>{label}</span>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <div className="container-page min-w-0 py-4">
      <p className="text-xs text-muted">Trang chủ / Dịch vụ đối tác (Spa & Giáo dục)</p>
      <div className="callout callout-warning mt-3">
        <div>
          <strong>NỘI DUNG MẪU:</strong> Các thông tin trên trang này chỉ là nội dung minh họa. Thông tin chính thức về đối tác đang được cập nhật.
        </div>
      </div>
      <div className="mt-4">
        <h1 className="headline text-[22px] md:text-[28px]">Dịch vụ đối tác — Spa & Giáo dục</h1>
        <p className="mt-1 text-sm text-muted">
          Bạn có thể để lại nhu cầu về dịch vụ Spa hoặc Giáo dục qua biểu mẫu bên dưới.
        </p>
      </div>

      <div className="surface mt-4 grid gap-4 p-4 md:grid-cols-3">
        <div>
          <span className="badge badge-sample mb-2">Nội dung mẫu</span>
          <p className="font-semibold">Bước 1 · Chọn nhóm & gửi nhu cầu</p>
          <p className="mt-1 text-sm text-muted">Chọn Spa hoặc Giáo dục, điền số điện thoại / Zalo và mô tả ngắn.</p>
        </div>
        <div>
          <span className="badge badge-sample mb-2">Nội dung mẫu</span>
          <p className="font-semibold">Bước 2 · Lưu thông tin trên thiết bị</p>
          <p className="mt-1 text-sm text-muted">
            Bản demo chỉ lưu thông tin trên thiết bị này. Cửa hàng chưa nhận yêu cầu tư vấn.
          </p>
        </div>
        <div>
          <span className="badge badge-sample mb-2">Nội dung mẫu</span>
          <p className="font-semibold">Bước 3 · Kết nối đối tác</p>
          <p className="mt-1 text-sm text-muted">Cách kết nối sẽ được cập nhật khi có thông tin chính thức.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <article className="surface overflow-hidden border-dashed border-[#B45309]">
          <SampleImage label="Ảnh đối tác Spa — Chờ cập nhật (Nội dung mẫu)" />
          <div className="flex flex-col gap-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="badge badge-brand">Nhóm 1 · Spa & Làm đẹp</span>
              <span className="badge badge-sample">Nội dung mẫu</span>
            </div>
            <h2 className="text-base font-semibold">Dịch vụ Spa & Chăm sóc cá nhân</h2>
            <p className="text-sm text-muted">
              [Nội dung mẫu] Nhóm dịch vụ Spa. Thông tin đối tác và chi tiết dịch vụ đang được cập nhật.
            </p>
            <p className="text-sm text-muted">
              Hình thức hiện tại: <strong>Để lại thông tin tư vấn</strong> · Chưa mở đặt lịch trực tuyến
            </p>
          </div>
        </article>
        <article className="surface overflow-hidden border-dashed border-[#B45309]">
          <SampleImage label="Ảnh đối tác Giáo dục — Chờ cập nhật (Nội dung mẫu)" />
          <div className="flex flex-col gap-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="badge badge-info">Nhóm 2 · Giáo dục & Đào tạo</span>
              <span className="badge badge-sample">Nội dung mẫu</span>
            </div>
            <h2 className="text-base font-semibold">Chương trình Đào tạo & Trung tâm Giáo dục</h2>
            <p className="text-sm text-muted">
              [Nội dung mẫu] Nhóm dịch vụ Giáo dục. Thông tin đối tác và chi tiết dịch vụ đang được cập nhật.
            </p>
            <p className="text-sm text-muted">
              Hình thức hiện tại: <strong>Để lại thông tin tư vấn</strong> · Chưa mở mua gói trực tuyến
            </p>
          </div>
        </article>
      </div>

      <div className="mt-6">
        <ServiceConsultForm />
      </div>
    </div>
  );
}

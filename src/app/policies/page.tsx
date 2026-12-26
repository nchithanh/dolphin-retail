import Link from "next/link";
import { PolicyShell } from "@/components/policies/policy-shell";
import { company, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from "@/data/company";
import { formatVnd } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Chính sách",
  "Thông tin đơn vị vận hành, giao hàng, đổi trả và bảo mật dữ liệu của Dolphin Retail.",
);

export default function PoliciesPage() {
  return (
    <PolicyShell title="Chính sách cửa hàng">
      <p>
        Dolphin Retail công bố các chính sách giao dịch điện tử để khách hàng nắm
        rõ quyền lợi trước khi mua hàng nội địa, đặt hộ quốc tế hoặc gửi yêu cầu
        báo giá B2B.
      </p>

      <section>
        <h2 className="text-lg font-semibold text-navy">
          1. Thông tin đơn vị vận hành & liên hệ
        </h2>
        <dl className="mt-3 divide-y divide-line border border-line">
          {[
            ["Đơn vị vận hành", company.legalName],
            ["Người đại diện", company.representative],
            ["Mã số thuế", company.taxCode],
            ["Giấy chứng nhận ĐKKD", company.businessLicense],
            ["Địa chỉ", company.address],
            ["Hotline / Zalo", company.phone],
            ["Email", company.email],
            ["Website Dolphin Software", company.parentHost],
          ].map(([label, value]) => (
            <div key={label} className="grid gap-1 px-4 py-3 md:grid-cols-[220px_1fr]">
              <dt className="font-medium text-navy">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-navy">2. Chính sách giao hàng</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            Hàng nội địa (thú cưng, vật tư kinh doanh): giao nhanh 1–3 ngày. Phí
            tiêu chuẩn {formatVnd(STANDARD_SHIPPING_FEE)}, miễn phí từ{" "}
            {formatVnd(FREE_SHIPPING_THRESHOLD)}.
          </li>
          <li>
            Đặt hộ quốc tế / Amazon: giao dự kiến 2–4 tuần sau khi mua thành công.
            Luồng này tách khỏi giỏ hàng nội địa.
          </li>
          <li>
            Hàng công nghiệp B2B: giao theo lô và lịch đã thống nhất trên báo giá
            hoặc hợp đồng.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-navy">3. Chính sách đổi trả & bảo hành</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            Hàng nội địa: đổi trả trong 7 ngày nếu còn nguyên tem, chưa qua sử
            dụng ngoài điều kiện bảo quản thông thường, hoặc lỗi nhà sản xuất.
          </li>
          <li>
            Đặt hộ quốc tế: Dolphin kiểm tra hàng theo link/thông số trước khi
            mua, hỗ trợ khiếu nại theo chính sách hãng/sàn gốc. Không áp dụng đổi
            trả cảm tính như hàng nội địa.
          </li>
          <li>
            Hàng công nghiệp B2B: giao theo hợp đồng; khiếu nại chất lượng trong
            48 giờ sau nhận hàng, kèm hình ảnh và biên bản giao nhận.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-navy">
          4. Chính sách bảo mật dữ liệu khách hàng
        </h2>
        <p className="mt-3">
          Dolphin thu thập họ tên, số điện thoại, email, địa chỉ giao hàng và
          thông tin xuất hóa đơn khi bạn đặt mua, đặt hộ hoặc gửi RFQ.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            Mục đích: xử lý đơn, giao hàng, chăm sóc khách, xuất chứng từ và đối
            soát thanh toán.
          </li>
          <li>
            Phạm vi sử dụng: nội bộ Dolphin và các bên giao nhận, thanh toán khi
            cần để hoàn tất giao dịch. Không bán dữ liệu cho bên thứ ba.
          </li>
          <li>
            Thời gian lưu trữ: trong thời gian cần thiết để hoàn tất giao dịch và
            theo nghĩa vụ kế toán, thuế hiện hành.
          </li>
          <li>
            Quyền của khách: yêu cầu xem, chỉnh sửa hoặc xóa dữ liệu liên hệ qua{" "}
            {company.supportEmail} hoặc Zalo {company.zalo}.
          </li>
          <li>
            Đầu mối liên hệ: {company.representative} · {company.phone} ·{" "}
            {company.email}.
          </li>
        </ul>
        <p className="mt-3">
          Trên phiên bản cửa hàng tĩnh này, giỏ hàng và mã đơn được lưu trên trình
          duyệt của bạn (localStorage) để tra cứu ngay.
        </p>
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        {[
          { href: "/policies/shipping/", title: "Chi tiết giao hàng" },
          { href: "/policies/returns/", title: "Chi tiết đổi trả" },
          { href: "/policies/privacy/", title: "Chi tiết bảo mật" },
          { href: "/policies/company/", title: "Thông tin đơn vị vận hành" },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="border border-line bg-stone p-4">
            <p className="font-semibold text-navy">{item.title}</p>
          </Link>
        ))}
      </div>
    </PolicyShell>
  );
}

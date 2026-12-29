import Link from "next/link";
import { PolicyShell } from "@/components/policies/policy-shell";
import { company, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from "@/data/company";
import { formatVnd } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Chính sách",
  "Thông tin đơn vị vận hành, giao hàng, đổi trả và bảo mật dữ liệu của Dolphin Mart.",
);

export default function PoliciesPage() {
  return (
    <PolicyShell title="Chính sách cửa hàng">
      <p>
        Dolphin Mart công bố các chính sách để khách nắm quyền lợi trước khi mua hàng nội địa,
        đặt hộ quốc tế, gửi yêu cầu báo giá B2B hoặc để lại thông tin tư vấn dịch vụ.
      </p>
      <p>
        Phiên bản hiện tại là bản demo giao diện. Yêu cầu chỉ được lưu trên thiết bị của bạn.
        Cửa hàng chưa nhận đơn. Để đặt thật, gọi hoặc nhắn Zalo {company.phone}.
      </p>

      <section>
        <h2 className="text-lg font-semibold text-foreground">1. Thông tin đơn vị vận hành & liên hệ</h2>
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
              <dt className="font-medium text-foreground">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground">2. Chính sách giao hàng</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            Hàng nội địa (thú cưng, vật tư kinh doanh): giao nhanh 1–3 ngày. Phí tiêu chuẩn{" "}
            {formatVnd(STANDARD_SHIPPING_FEE)}, miễn phí từ {formatVnd(FREE_SHIPPING_THRESHOLD)}.
          </li>
          <li>
            Đặt hộ quốc tế / Amazon: giao dự kiến 2–4 tuần sau khi mua thành công. Luồng này tách khỏi giỏ hàng nội địa.
          </li>
          <li>Hàng công nghiệp B2B: giao theo lô và lịch đã thống nhất trên báo giá hoặc hợp đồng.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground">3. Chính sách đổi trả & bảo hành</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            Hàng nội địa: đổi trả trong 7 ngày. Mỗi sản phẩm giữ điều kiện riêng, ví dụ còn nguyên tem,
            chưa qua sử dụng ngoài điều kiện bảo quản thông thường, hoặc lỗi nhà sản xuất.
          </li>
          <li>
            Đặt hộ quốc tế: Dolphin kiểm tra hàng theo link/thông số trước khi mua, hỗ trợ khiếu nại theo
            chính sách hãng/sàn gốc. Không áp dụng đổi trả cảm tính như hàng nội địa.
          </li>
          <li>
            Hàng công nghiệp B2B: giao theo hợp đồng; khiếu nại chất lượng trong 48 giờ sau nhận hàng,
            kèm hình ảnh và biên bản giao nhận.
          </li>
        </ul>
      </section>

      <section id="dat-ho-quoc-te">
        <h2 className="text-lg font-semibold text-foreground">4. Điều khoản đặt hộ quốc tế</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Thời gian giao dự kiến 2–4 tuần sau khi mua thành công.</li>
          <li>Giá trên form là tạm tính theo tỷ giá và phí hiện có trên website.</li>
          <li>Hỗ trợ khiếu nại theo chính sách hãng hoặc sàn gốc.</li>
          <li>Chính sách đổi trả và bảo hành riêng, không áp dụng như hàng nội địa.</li>
        </ul>
        <p className="mt-3">
          Cách xử lý chênh lệch giá, hoàn cọc hoặc hủy yêu cầu chưa được công bố thêm trên bản demo này.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground">5. Chính sách bảo mật dữ liệu khách hàng</h2>
        <p className="mt-3">
          Trên bản demo, họ tên, số điện thoại, email, địa chỉ và thông tin hóa đơn chỉ được lưu trên trình duyệt
          của bạn để tra cứu lại. Cửa hàng chưa nhận các yêu cầu này.
        </p>
        <p className="mt-3">
          Bạn có thể yêu cầu hỗ trợ qua {company.supportEmail} hoặc Zalo {company.zalo}. Đầu mối liên hệ:{" "}
          {company.representative} · {company.phone} · {company.email}.
        </p>
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        {[
          { href: "/policies/shipping/", title: "Chi tiết giao hàng" },
          { href: "/policies/returns/", title: "Chi tiết đổi trả" },
          { href: "/policies/privacy/", title: "Chi tiết bảo mật" },
          { href: "/policies/company/", title: "Thông tin đơn vị vận hành" },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="border border-line bg-[var(--color-bg)] p-4">
            <p className="font-semibold text-foreground">{item.title}</p>
          </Link>
        ))}
      </div>
    </PolicyShell>
  );
}

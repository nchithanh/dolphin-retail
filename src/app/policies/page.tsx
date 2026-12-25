import Link from "next/link";
import { PolicyShell } from "@/components/policies/policy-shell";

export const metadata = { title: "Chính sách" };

export default function PoliciesPage() {
  return (
    <PolicyShell title="Chính sách cửa hàng">
      <p>
        Dolphin Retail công bố các chính sách giao dịch điện tử theo Nghị định
        52/2013/NĐ-CP và Nghị định 85/2021/NĐ-CP, giúp khách hàng nắm rõ quyền
        lợi trước khi mua hàng hoặc gửi yêu cầu báo giá.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {[
          {
            href: "/policies/shipping/",
            title: "Chính sách giao hàng",
            text: "Phạm vi giao, phí vận chuyển và thời gian nhận hàng.",
          },
          {
            href: "/policies/returns/",
            title: "Đổi trả và hoàn tiền",
            text: "Điều kiện đổi trả hàng bán lẻ và hàng công nghiệp.",
          },
          {
            href: "/policies/privacy/",
            title: "Chính sách bảo mật",
            text: "Cách chúng tôi thu thập và bảo vệ thông tin khách hàng.",
          },
          {
            href: "/policies/company/",
            title: "Thông tin doanh nghiệp",
            text: "Tên pháp lý, mã số thuế, địa chỉ và kênh liên hệ.",
          },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="border border-line bg-stone p-4">
            <p className="font-semibold text-navy">{item.title}</p>
            <p className="mt-1">{item.text}</p>
          </Link>
        ))}
      </div>
    </PolicyShell>
  );
}

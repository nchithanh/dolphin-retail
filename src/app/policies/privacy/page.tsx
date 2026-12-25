import { PolicyShell } from "@/components/policies/policy-shell";
import { company } from "@/data/company";

export const metadata = { title: "Chính sách bảo mật" };

export default function PrivacyPolicyPage() {
  return (
    <PolicyShell title="Chính sách bảo mật thông tin">
      <p>
        Dolphin Retail thu thập họ tên, số điện thoại, email, địa chỉ giao hàng
        và thông tin xuất hóa đơn khi bạn đặt mua hoặc gửi yêu cầu báo giá. Dữ
        liệu dùng để xử lý đơn, giao hàng, chăm sóc khách và xuất chứng từ.
      </p>
      <p>
        Trên phiên bản cửa hàng tĩnh này, giỏ hàng, đơn hàng và yêu cầu báo giá
        được lưu trên trình duyệt của bạn (localStorage) để bạn xem lại. Chúng
        tôi không bán thông tin cá nhân cho bên thứ ba.
      </p>
      <p>
        Khi kết nối hệ thống vận hành thật, dữ liệu sẽ được lưu trên máy chủ
        của doanh nghiệp và chỉ chia sẻ với đơn vị vận chuyển, cổng thanh toán
        hoặc cơ quan nhà nước khi pháp luật yêu cầu.
      </p>
      <p>
        Bạn có thể yêu cầu xem, chỉnh sửa hoặc xóa thông tin liên hệ qua{" "}
        {company.supportEmail}. Chính sách này áp dụng cho website bán hàng của{" "}
        {company.legalName}.
      </p>
    </PolicyShell>
  );
}

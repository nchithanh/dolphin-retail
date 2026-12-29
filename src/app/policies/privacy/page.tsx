import { PolicyShell } from "@/components/policies/policy-shell";
import { company } from "@/data/company";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Chính sách bảo mật",
  "Cách bản demo Dolphin Mart lưu dữ liệu trên trình duyệt và kênh liên hệ hỗ trợ.",
);

export default function PrivacyPolicyPage() {
  return (
    <PolicyShell title="Chính sách bảo mật thông tin">
      <p>
        Trên bản demo này, họ tên, số điện thoại, email, địa chỉ giao hàng và thông tin xuất hóa đơn
        chỉ được lưu trên trình duyệt của bạn khi bạn lưu yêu cầu mua nội địa, đặt hộ, báo giá B2B
        hoặc tư vấn dịch vụ.
      </p>
      <p>
        Cửa hàng chưa nhận các yêu cầu đó. Dữ liệu không được gửi lên máy chủ trong phiên bản tĩnh này.
        Đổi thiết bị, trình duyệt hoặc xóa dữ liệu trình duyệt sẽ không tra cứu lại được.
      </p>
      <p>
        Bạn có thể xóa dữ liệu đã lưu bằng cách xóa dữ liệu trang web trên trình duyệt.
        Cần hỗ trợ, liên hệ {company.supportEmail} hoặc Zalo {company.zalo}. Đầu mối phụ trách:{" "}
        {company.representative}.
      </p>
    </PolicyShell>
  );
}

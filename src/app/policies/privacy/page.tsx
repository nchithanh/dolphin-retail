import { PolicyShell } from "@/components/policies/policy-shell";
import { company } from "@/data/company";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Chính sách bảo mật",
  "Cách Dolphin Retail thu thập, sử dụng, lưu trữ và hỗ trợ chỉnh sửa dữ liệu khách hàng.",
);

export default function PrivacyPolicyPage() {
  return (
    <PolicyShell title="Chính sách bảo mật thông tin">
      <p>
        Dolphin Retail thu thập họ tên, số điện thoại, email, địa chỉ giao hàng
        và thông tin xuất hóa đơn khi bạn đặt mua nội địa, đặt hộ quốc tế hoặc
        gửi yêu cầu báo giá.
      </p>
      <p>
        Mục đích thu thập: xử lý đơn, giao hàng, chăm sóc khách, xuất chứng từ và
        đối soát thanh toán. Phạm vi sử dụng giới hạn trong vận hành đơn hàng và
        các bên giao nhận, thanh toán liên quan. Dolphin không bán thông tin cá
        nhân cho bên thứ ba.
      </p>
      <p>
        Thời gian lưu trữ gắn với thời gian hoàn tất giao dịch và nghĩa vụ kế
        toán, thuế. Bạn có quyền yêu cầu xem, chỉnh sửa hoặc xóa dữ liệu liên hệ
        qua {company.supportEmail} hoặc Zalo {company.zalo}. Đầu mối phụ trách:{" "}
        {company.representative}.
      </p>
      <p>
        Trên phiên bản cửa hàng tĩnh này, giỏ hàng, đơn hàng và yêu cầu báo giá
        được lưu trên trình duyệt của bạn (localStorage) để bạn xem lại.
      </p>
      <p>
        Khi kết nối hệ thống vận hành thật, dữ liệu sẽ được lưu trên máy chủ của
        đơn vị vận hành và chỉ chia sẻ với đơn vị vận chuyển, cổng thanh toán
        hoặc cơ quan nhà nước khi pháp luật yêu cầu. Chính sách này áp dụng cho
        website bán hàng của {company.legalName}.
      </p>
    </PolicyShell>
  );
}

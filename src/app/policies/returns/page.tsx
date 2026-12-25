import { PolicyShell } from "@/components/policies/policy-shell";
import { company } from "@/data/company";

export const metadata = { title: "Đổi trả và hoàn tiền" };

export default function ReturnsPolicyPage() {
  return (
    <PolicyShell title="Chính sách đổi trả và hoàn tiền">
      <p>
        Với sản phẩm bán lẻ, khách được yêu cầu đổi trả trong 7 ngày kể từ khi
        nhận hàng nếu sản phẩm còn nguyên tem, chưa qua sử dụng ngoài điều kiện
        bảo quản thông thường, hoặc phát sinh lỗi từ nhà sản xuất.
      </p>
      <p>
        Dolphin Retail từ chối đổi trả với hàng đã qua sử dụng làm mất giá trị
        thương mại, hàng đặt theo quy cách riêng, hoặc sản phẩm thuộc nhóm vệ
        sinh thú cưng đã mở và sử dụng, trừ trường hợp lỗi kỹ thuật.
      </p>
      <p>
        Hàng công nghiệp giao theo hợp đồng. Khiếu nại chất lượng thực hiện
        trong 48 giờ sau nhận hàng, kèm hình ảnh và biên bản giao nhận. Việc đổi
        hàng hoặc hoàn tiền được xử lý sau khi hai bên xác nhận nguyên nhân.
      </p>
      <p>
        Yêu cầu đổi trả gửi về {company.supportEmail} hoặc Zalo {company.zalo}.
        Thời gian hoàn tiền dự kiến 3–7 ngày làm việc sau khi kho nhận lại hàng
        hợp lệ.
      </p>
    </PolicyShell>
  );
}

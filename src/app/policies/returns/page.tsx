import { PolicyShell } from "@/components/policies/policy-shell";
import { company } from "@/data/company";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Đổi trả và bảo hành",
  "Điều kiện đổi trả hàng nội địa, đặt hộ quốc tế và hàng công nghiệp B2B của Dolphin Retail.",
);

export default function ReturnsPolicyPage() {
  return (
    <PolicyShell title="Chính sách đổi trả và bảo hành">
      <p>
        Hàng nội địa: khách được yêu cầu đổi trả trong 7 ngày kể từ khi nhận hàng
        nếu sản phẩm còn nguyên tem, chưa qua sử dụng ngoài điều kiện bảo quản
        thông thường, hoặc phát sinh lỗi từ nhà sản xuất.
      </p>
      <p>
        Dolphin Retail từ chối đổi trả hàng nội địa đã qua sử dụng làm mất giá
        trị thương mại, hàng đặt theo quy cách riêng, hoặc sản phẩm vệ sinh thú
        cưng đã mở và sử dụng, trừ trường hợp lỗi kỹ thuật.
      </p>
      <p>
        Đặt hộ quốc tế: Dolphin kiểm tra hàng theo link/thông số trước khi mua,
        hỗ trợ khiếu nại theo chính sách hãng hoặc sàn gốc. Không áp dụng đổi trả
        cảm tính như hàng nội địa.
      </p>
      <p>
        Hàng công nghiệp giao theo hợp đồng. Khiếu nại chất lượng thực hiện trong
        48 giờ sau nhận hàng, kèm hình ảnh và biên bản giao nhận.
      </p>
      <p>
        Yêu cầu đổi trả gửi về {company.supportEmail} hoặc Zalo {company.zalo}.
        Thời gian hoàn tiền dự kiến 3–7 ngày làm việc sau khi kho nhận lại hàng
        hợp lệ.
      </p>
    </PolicyShell>
  );
}

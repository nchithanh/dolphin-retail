import { PolicyShell } from "@/components/policies/policy-shell";
import { company, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from "@/data/company";
import { formatVnd } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Chính sách giao hàng",
  "Giao nhanh nội địa 1–3 ngày, đặt hộ quốc tế 2–4 tuần, và giao theo lô B2B của Dolphin Mart.",
);

export default function ShippingPolicyPage() {
  return (
    <PolicyShell title="Chính sách giao hàng">
      <p>
        Hàng nội địa Dolphin bán trực tiếp thường được giao trong 1–3 ngày. Phí giao hàng tiêu chuẩn là{" "}
        {formatVnd(STANDARD_SHIPPING_FEE)}. Đơn từ {formatVnd(FREE_SHIPPING_THRESHOLD)} được miễn phí
        giao hàng nội địa với các sản phẩm mua ngay.
      </p>
      <p>
        Đặt hộ quốc tế / Amazon giao dự kiến 2–4 tuần sau khi mua thành công. Luồng này không đi chung
        với giỏ giao nhanh nội địa.
      </p>
      <p>
        Hàng công nghiệp và đơn báo giá được giao theo lịch đã thống nhất trên báo giá hoặc hợp đồng.
        Khách kiểm tra số lượng, quy cách khi nhận hàng và phản hồi trong 48 giờ nếu có sai lệch.
      </p>
      <p>
        Điều phối giao hàng: {company.address}. Hotline hỗ trợ giao nhận: {company.phone}.
      </p>
      <p>
        Bản demo không tạo vận đơn. Các mốc giao hàng trên trang tra cứu chỉ là dữ liệu mẫu hoặc trạng thái lưu trên thiết bị.
      </p>
    </PolicyShell>
  );
}

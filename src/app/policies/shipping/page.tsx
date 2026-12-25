import { PolicyShell } from "@/components/policies/policy-shell";
import { company, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from "@/data/company";
import { formatVnd } from "@/lib/format";

export const metadata = { title: "Chính sách giao hàng" };

export default function ShippingPolicyPage() {
  return (
    <PolicyShell title="Chính sách giao hàng">
      <p>
        Dolphin Retail giao hàng toàn quốc. Các mặt hàng bán lẻ sẵn kho tại
        TP.HCM thường được giao trong 1–3 ngày tại nội thành và vùng lân cận.
        Hàng tuyển chọn quốc tế và hàng đặt sản xuất có thời gian riêng trên
        từng trang sản phẩm.
      </p>
      <p>
        Phí giao hàng tiêu chuẩn là {formatVnd(STANDARD_SHIPPING_FEE)}. Đơn từ{" "}
        {formatVnd(FREE_SHIPPING_THRESHOLD)} được miễn phí giao hàng nội địa với
        các sản phẩm mua ngay.
      </p>
      <p>
        Hàng công nghiệp và đơn báo giá được giao theo lịch đã thống nhất trên
        hợp đồng hoặc phiếu xác nhận. Khách kiểm tra số lượng, quy cách khi nhận
        hàng và phản hồi trong 48 giờ nếu có sai lệch.
      </p>
      <p>
        Kho xuất hàng: {company.warehouse}. Hotline hỗ trợ giao nhận: {company.phone}.
      </p>
    </PolicyShell>
  );
}

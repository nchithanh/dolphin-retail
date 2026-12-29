import { PolicyShell } from "@/components/policies/policy-shell";
import { catalogService } from "@/services/catalog.service";
import { company } from "@/data/company";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Đổi trả và bảo hành",
  "Điều kiện đổi trả hàng nội địa trong 7 ngày, đặt hộ quốc tế và hàng công nghiệp B2B của Dolphin Mart.",
);

export default function ReturnsPolicyPage() {
  const domestic = catalogService
    .listProductsSync()
    .filter((product) => product.supply_channel === "domestic");

  return (
    <PolicyShell title="Chính sách đổi trả và bảo hành">
      <p>
        Hàng nội địa: khách được yêu cầu đổi trả trong 7 ngày kể từ khi nhận hàng.
        Điều kiện cụ thể theo từng sản phẩm được liệt kê bên dưới và trên trang chi tiết.
      </p>
      <p>
        Dolphin Mart từ chối đổi trả hàng nội địa đã qua sử dụng làm mất giá trị thương mại,
        hàng đặt theo quy cách riêng, hoặc sản phẩm vệ sinh thú cưng đã mở và sử dụng,
        trừ trường hợp lỗi kỹ thuật.
      </p>
      <ul className="list-disc space-y-2 pl-5">
        {domestic.map((product) => (
          <li key={product.sku}>
            <span className="font-semibold text-foreground">{product.sku}</span> · {product.shortName}:{" "}
            {product.return_policy}
          </li>
        ))}
      </ul>
      <p>
        Đặt hộ quốc tế: hỗ trợ khiếu nại theo chính sách hãng hoặc sàn gốc. Không áp dụng đổi trả
        cảm tính như hàng nội địa.
      </p>
      <p>
        Hàng công nghiệp giao theo hợp đồng. Khiếu nại chất lượng thực hiện trong 48 giờ sau nhận hàng,
        kèm hình ảnh và biên bản giao nhận.
      </p>
      <p>
        Yêu cầu đổi trả gửi về {company.supportEmail} hoặc Zalo {company.zalo}.
        Thời gian hoàn tiền dự kiến 3–7 ngày làm việc sau khi kho nhận lại hàng hợp lệ.
      </p>
    </PolicyShell>
  );
}

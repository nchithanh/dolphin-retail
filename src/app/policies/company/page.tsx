import { PolicyShell } from "@/components/policies/policy-shell";
import { company } from "@/data/company";

export const metadata = { title: "Thông tin doanh nghiệp" };

export default function CompanyInfoPage() {
  const rows = [
    ["Tên thương mại", company.brand],
    ["Hệ sinh thái", `${company.parentBrand} · ${company.parentTagline}`],
    ["Website Dolphin", company.parentHost],
    ["Tên pháp lý", company.legalName],
    ["Người đại diện", company.representative],
    ["Mã số thuế", company.taxCode],
    ["Giấy chứng nhận ĐKKD", company.businessLicense],
    ["Địa chỉ trụ sở", company.address],
    ["Kho hàng", company.warehouse],
    ["Email", company.email],
    ["Hotline", company.phone],
    ["Zalo", company.zalo],
    ["Giờ hỗ trợ", company.hours],
  ];

  return (
    <PolicyShell title="Thông tin doanh nghiệp">
      <p>
        Thông tin dưới đây phục vụ minh bạch giao dịch điện tử theo quy định
        thương mại điện tử Việt Nam. Đây là dữ liệu giới thiệu cửa hàng mẫu
        Dolphin Retail.
      </p>
      <dl className="divide-y divide-line border border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 px-4 py-3 md:grid-cols-[220px_1fr]">
            <dt className="font-medium text-navy">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </PolicyShell>
  );
}

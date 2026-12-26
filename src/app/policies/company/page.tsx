import { PolicyShell } from "@/components/policies/policy-shell";
import { company } from "@/data/company";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Thông tin đơn vị vận hành",
  "Dolphin Retail vận hành bởi Dolphin Software. Người đại diện Nguyễn Chí Thành, hotline 0779 937 633.",
);

export default function CompanyInfoPage() {
  const rows = [
    ["Tên thương mại", company.brand],
    ["Đơn vị vận hành", company.legalName],
    ["Hệ sinh thái", `${company.parentBrand} · ${company.parentTagline}`],
    ["Website Dolphin", company.parentHost],
    ["Người đại diện", company.representative],
    ["Mã số thuế", company.taxCode],
    ["Giấy chứng nhận ĐKKD", company.businessLicense],
    ["Địa chỉ", company.address],
    ["Email", company.email],
    ["Hotline / Zalo", company.phone],
    ["Giờ hỗ trợ", company.hours],
  ];

  return (
    <PolicyShell title="Thông tin đơn vị vận hành">
      <p>
        Thông tin dưới đây phục vụ minh bạch giao dịch điện tử. Các trường pháp
        lý chưa hoàn tất được ghi “Đang cập nhật”.
      </p>
      <dl className="divide-y divide-line border border-line">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-1 px-4 py-3 md:grid-cols-[220px_1fr]">
            <dt className="font-medium text-navy">{label}</dt>
            <dd>
              {label === "Website Dolphin" ? (
                <a href={company.parentWebsite} target="_blank" rel="noreferrer">
                  {value}
                </a>
              ) : label === "Hotline / Zalo" ? (
                <a href={company.zaloUrl} target="_blank" rel="noreferrer">
                  {value}
                </a>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </PolicyShell>
  );
}

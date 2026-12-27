import { FileText, Layers3, MessageCircle, ShieldCheck } from "lucide-react";
import { company } from "@/data/company";

const ITEMS = [
  {
    icon: ShieldCheck,
    label: "Vận hành bởi Dolphin Software",
  },
  {
    icon: FileText,
    label: "Hỗ trợ xuất hóa đơn VAT",
  },
  {
    icon: Layers3,
    label: "3 luồng minh bạch tách biệt",
  },
  {
    icon: MessageCircle,
    label: `Tư vấn trực tiếp Zalo ${company.zalo}`,
    href: company.zaloUrl,
  },
];

export function TrustStrip() {
  return (
    <section className="border-b border-line bg-white">
      <div className="container-page grid gap-2 py-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const content = (
            <>
              <Icon size={16} className="shrink-0 text-brand" />
              <span>{item.label}</span>
            </>
          );
          const className =
            "flex min-h-11 items-center gap-2 border border-line bg-mist px-3 text-[13px] font-medium";
          if (item.href) {
            return (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className={className}
              >
                {content}
              </a>
            );
          }
          return (
            <div key={item.label} className={className}>
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
}

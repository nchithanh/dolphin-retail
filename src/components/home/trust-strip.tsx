import type { ReactNode } from "react";
import { company, FREE_SHIPPING_THRESHOLD } from "@/data/company";
import { formatVnd } from "@/lib/format";

function Range({ children }: { children: ReactNode }) {
  return <span className="whitespace-nowrap">{children}</span>;
}

const ITEMS: { id: string; title: ReactNode; detail: ReactNode }[] = [
  {
    id: "shipping",
    title: (
      <>
        Giao nội địa <Range>1–3 ngày</Range>
      </>
    ),
    detail: (
      <>
        Miễn phí giao cho đơn từ <Range>{formatVnd(FREE_SHIPPING_THRESHOLD)}</Range>.
      </>
    ),
  },
  {
    id: "returns",
    title: (
      <>
        Đổi trả trong <Range>7 ngày</Range>
      </>
    ),
    detail: "Áp dụng cho hàng nội địa, theo điều kiện của từng sản phẩm.",
  },
  {
    id: "vat",
    title: "Hóa đơn VAT",
    detail: "Hỗ trợ xuất cho hàng nội địa và vật tư công nghiệp.",
  },
  {
    id: "support",
    title: (
      <>
        Hỗ trợ <Range>8:00–21:00</Range>
      </>
    ),
    detail: (
      <>
        Hotline{" "}
        <a
          href={`tel:${company.phone.replace(/\s/g, "")}`}
          className="inline-link whitespace-nowrap font-semibold hover:text-brand active:text-brand-ink"
        >
          {company.phone}
        </a>
        , Thứ Hai đến Chủ nhật.
      </>
    ),
  },
];

export function TrustStrip() {
  return (
    <section aria-labelledby="home-trust-heading" className="shell pb-8 pt-4 md:pb-12">
      <h2 id="home-trust-heading" className="sr-only">
        Cam kết khi mua hàng
      </h2>
      <ul className="grid gap-6 border-t border-[var(--color-border-strong)] pt-8 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        {ITEMS.map((item) => (
          <li key={item.id} className="min-w-0">
            <p className="text-base font-bold leading-6">{item.title}</p>
            <p className="mt-1 text-sm leading-6 text-muted">{item.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

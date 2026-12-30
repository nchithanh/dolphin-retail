import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type ChannelFacts = {
  time: ReactNode;
  minimum: ReactNode;
  method: ReactNode;
};

function Range({ children }: { children: ReactNode }) {
  return <span className="whitespace-nowrap">{children}</span>;
}

function Facts({ facts, large = false }: { facts: ChannelFacts; large?: boolean }) {
  const rows = [
    { label: "Thời gian", value: facts.time },
    { label: "Số lượng tối thiểu", value: facts.minimum },
    { label: "Cách đặt", value: facts.method },
  ];
  return (
    <dl className={cn("grid", large ? "gap-4 text-base lg:gap-6" : "gap-1 text-sm")}>
      {rows.map((row) => (
        <div
          key={row.label}
          className={cn(
            "grid gap-x-4",
            large
              ? "border-t border-[var(--color-border-strong)] pt-4 md:grid-cols-[176px_minmax(0,1fr)] lg:pt-6"
              : "grid-cols-[128px_minmax(0,1fr)]",
          )}
        >
          <dt className="text-muted">{row.label}</dt>
          <dd className={large ? "font-semibold" : undefined}>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const SIDE_CHANNELS: {
  title: string;
  sample?: boolean;
  facts: ChannelFacts;
  href: string;
  linkLabel: string;
}[] = [
  {
    title: "Đặt hộ Amazon",
    facts: {
      time: (
        <>
          Dự kiến <Range>2–4 tuần</Range>
        </>
      ),
      minimum: "1 sản phẩm",
      method: "Gửi link hoặc chọn mã, xem bảng phí, cọc 50% hoặc 100%",
    },
    href: "/global-order/",
    linkLabel: "Tính phí đặt hộ Amazon",
  },
  {
    title: "Báo giá B2B",
    facts: {
      time: (
        <>
          <Range>5–15 ngày</Range>, tùy mã hàng
        </>
      ),
      minimum: "Theo MOQ của từng mã",
      method: "Gửi yêu cầu, nhận báo giá theo sản lượng",
    },
    href: "/sourcing/",
    linkLabel: "Xem bảng giá B2B",
  },
  {
    title: "Dịch vụ Spa & Edu",
    sample: true,
    facts: {
      time: "Đang cập nhật",
      minimum: "Không áp dụng",
      method: "Để lại thông tin tư vấn",
    },
    href: "/services/",
    linkLabel: "Xem dịch vụ Spa & Edu",
  },
];

export function OrderChannels({ domesticCount }: { domesticCount: number }) {
  return (
    <section aria-labelledby="home-channels-heading" className="shell py-8 md:py-12 lg:py-16">
      <h2 id="home-channels-heading" className="headline text-2xl leading-8 lg:text-[32px] lg:leading-10">
        Chọn cách đặt hàng
      </h2>
      <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-5">
        <article className="flex min-w-0 flex-col rounded-[4px] bg-[var(--color-surface-subtle)] p-6 lg:col-span-3 lg:p-10">
          <h3 className="text-2xl font-bold leading-8 lg:text-[28px] lg:leading-9">Hàng nội địa</h3>
          <p className="mt-2 max-w-[56ch] text-base leading-6 text-muted">
            Phụ kiện thú cưng và vật tư kinh doanh có sẵn trong kho, có hóa đơn VAT.
          </p>
          <div className="mt-8">
            <Facts
              large
              facts={{
                time: <Range>1–3 ngày</Range>,
                minimum: "1 sản phẩm",
                method: "Thêm vào giỏ, thanh toán COD hoặc chuyển khoản",
              }}
            />
          </div>
          <div className="mt-8 lg:mt-auto lg:pt-8">
            <Link
              href="/products/?channel=domestic"
              className="inline-link inline-flex min-h-11 items-center text-base font-semibold hover:text-brand active:text-brand-ink"
            >
              Xem {domesticCount} sản phẩm nội địa
            </Link>
          </div>
        </article>

        <ul className="min-w-0 border-b border-line lg:col-span-2">
          {SIDE_CHANNELS.map((channel) => (
            <li key={channel.href} className="border-t border-line py-4">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-lg font-bold leading-7">{channel.title}</h3>
                {channel.sample ? <span className="badge badge-sample">Nội dung mẫu</span> : null}
              </div>
              <div className="mt-2">
                <Facts facts={channel.facts} />
              </div>
              <Link
                href={channel.href}
                className="inline-link mt-1 inline-flex min-h-11 items-center text-sm font-semibold hover:text-brand active:text-brand-ink"
              >
                {channel.linkLabel}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

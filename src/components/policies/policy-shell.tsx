import Link from "next/link";
import type { ReactNode } from "react";

const LINKS = [
  { href: "/policies/", label: "Tổng quan" },
  { href: "/policies/shipping/", label: "Giao hàng" },
  { href: "/policies/returns/", label: "Đổi trả" },
  { href: "/policies/privacy/", label: "Bảo mật" },
  { href: "/policies/company/", label: "Doanh nghiệp" },
];

export function PolicyShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="container-page min-w-0 py-10">
      <p className="eyebrow">Chính sách & pháp lý</p>
      <h1 className="headline mt-2 text-3xl md:text-4xl">{title}</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="border border-line px-3 py-2 text-sm text-navy hover:border-navy"
          >
            {link.label}
          </Link>
        ))}
      </div>
      <article className="mt-6 space-y-4 border border-line p-5 text-sm leading-7 text-muted md:p-8">
        {children}
      </article>
    </div>
  );
}

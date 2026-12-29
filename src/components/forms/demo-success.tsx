"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { company } from "@/data/company";
import { DEMO_SAVED_DETAIL, DEMO_SAVED_TITLE } from "@/lib/demo";

export function DemoSuccess({
  title,
  code,
  extra,
  trackHref,
}: {
  title: string;
  code: string;
  extra?: React.ReactNode;
  trackHref: string;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="surface mx-auto max-w-2xl p-6 md:p-8">
      <p className="eyebrow">Bản demo</p>
      <h1 ref={headingRef} tabIndex={-1} className="headline mt-2 text-2xl md:text-3xl">
        {title}
      </h1>
      <div className="callout callout-warning mt-4">
        <div>
          <p className="font-semibold">{DEMO_SAVED_TITLE}</p>
          <p className="mt-1">{DEMO_SAVED_DETAIL}</p>
        </div>
      </div>
      <p className="mt-4 text-sm">
        Mã lưu trên thiết bị: <span className="tabular-nums font-semibold">{code}</span>
      </p>
      {extra}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href={trackHref} className="btn-primary">
          Tra cứu trên thiết bị này
        </Link>
        <a href={company.zaloUrl} target="_blank" rel="noreferrer" className="btn-secondary">
          Liên hệ Zalo {company.zalo}
        </a>
        <a href={`tel:${company.phone.replace(/\s/g, "")}`} className="btn-secondary">
          Gọi {company.phone}
        </a>
      </div>
    </div>
  );
}

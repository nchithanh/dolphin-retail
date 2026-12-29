"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, ClipboardList, Globe, Home, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/cn";

const ITEMS = [
  { href: "/", label: "Trang chủ", icon: Home, match: (path: string) => path === "/" },
  {
    href: "/products/",
    label: "Danh mục",
    icon: LayoutGrid,
    match: (path: string) => path.startsWith("/products"),
  },
  {
    href: "/global-order/",
    label: "Quốc tế",
    icon: Globe,
    match: (path: string) => path.startsWith("/global-order"),
  },
  {
    href: "/sourcing/",
    label: "B2B",
    icon: ClipboardList,
    match: (path: string) => path.startsWith("/sourcing"),
  },
  {
    href: "/services/",
    label: "Dịch vụ",
    icon: Briefcase,
    match: (path: string) => path.startsWith("/services"),
  },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Điều hướng chính trên điện thoại"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-border-strong)] bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {ITEMS.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-1 text-xs font-semibold",
                  active ? "text-brand" : "text-muted",
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

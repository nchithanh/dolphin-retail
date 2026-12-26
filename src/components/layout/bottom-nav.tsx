"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Globe,
  Home,
  PackageSearch,
  Store,
} from "lucide-react";
import { cn } from "@/lib/cn";

const ITEMS = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/products/", label: "Nội địa", icon: Store },
  { href: "/global-order/", label: "Quốc tế", icon: Globe },
  { href: "/sourcing/", label: "B2B", icon: ClipboardList },
  { href: "/orders/", label: "Tra cứu", icon: PackageSearch },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Điều hướng chính trên điện thoại"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href.replace(/\/$/, ""));
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "relative flex min-h-[64px] flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  active ? "text-brand" : "text-muted",
                )}
              >
                <Icon size={20} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

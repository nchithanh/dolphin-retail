"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Home,
  PackageSearch,
  ShoppingBag,
  Store,
} from "lucide-react";
import { useCart } from "@/context/cart-context";
import { cn } from "@/lib/cn";

const ITEMS = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/products/", label: "Sản phẩm", icon: Store },
  { href: "/sourcing/", label: "Báo giá", icon: ClipboardList },
  { href: "/orders/", label: "Tra cứu", icon: PackageSearch },
  { href: "/cart/", label: "Giỏ hàng", icon: ShoppingBag },
];

export function BottomNav() {
  const pathname = usePathname();
  const { itemCount } = useCart();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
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
                  active ? "text-teal" : "text-muted",
                )}
              >
                <Icon size={20} />
                {item.label}
                {item.href === "/cart/" && itemCount > 0 ? (
                  <span className="absolute right-[18%] top-2 inline-flex min-w-4 items-center justify-center rounded-full bg-teal px-1 text-[10px] font-semibold text-white">
                    {itemCount}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

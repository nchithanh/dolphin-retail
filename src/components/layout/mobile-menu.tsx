"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { categories } from "@/data/categories";
import { company } from "@/data/company";
import { useUi } from "@/context/ui-context";
import { CATEGORY_ICONS } from "@/lib/catalog-icons";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { SkuSearch } from "@/components/search/sku-search";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const ROUTES = [
  { href: "/", label: "Trang chủ" },
  { href: "/products/", label: "Catalog SKU" },
  { href: "/global-order/", label: "Đặt hộ Amazon" },
  { href: "/sourcing/", label: "Báo giá B2B" },
  { href: "/orders/", label: "Tra cứu đơn" },
  { href: "/cart/", label: "Giỏ hàng nội địa" },
  { href: "/policies/", label: "Chính sách" },
];

export function MobileMenu() {
  const { menuOpen, setMenuOpen, closeMenu } = useUi();
  const pathname = usePathname();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, setMenuOpen]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => {
      if (media.matches) setMenuOpen(false);
    };
    closeOnDesktop();
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, [setMenuOpen]);

  return (
    <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
      <SheetContent side="left" className="md:hidden" overlayClassName="md:hidden">
        <SheetHeader>
          <SheetTitle className="sr-only">Menu Dolphin Mart</SheetTitle>
          <SheetDescription className="sr-only">
            Điều hướng catalog, ngành hàng và liên hệ Zalo.
          </SheetDescription>
          <BrandLockup size="md" onClick={closeMenu} />
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
          <SkuSearch variant="menu" inputId="mobile-menu-search" onNavigate={closeMenu} />
          <nav className="grid gap-1">
            {ROUTES.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className="flex min-h-11 items-center border border-line bg-white px-3 text-sm font-medium"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              Ngành hàng
            </p>
            <div className="grid gap-1">
              {categories.map((category) => {
                const Icon = CATEGORY_ICONS[category.slug];
                return (
                  <Link
                    key={category.slug}
                    href={`/products/?category=${category.slug}`}
                    onClick={closeMenu}
                    className="flex min-h-11 items-center gap-2 border border-line bg-mist px-3 text-sm font-medium"
                  >
                    <Icon size={16} className="text-brand" />
                    {category.name}
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="mt-auto grid gap-2 border-t border-line pt-4">
            <a
              href={company.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary w-full"
              onClick={closeMenu}
            >
              <MessageCircle size={16} />
              Zalo {company.zalo}
            </a>
            <a
              href={`tel:${company.phone.replace(/\s/g, "")}`}
              className="btn-secondary w-full"
              onClick={closeMenu}
            >
              <Phone size={16} />
              Hotline {company.phone}
            </a>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

"use client";

import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { company } from "@/data/company";
import { useUi } from "@/context/ui-context";
import { MENU_BUTTON_ID, MENU_PANEL_ID } from "@/lib/layout";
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
  { href: "/products/?channel=domestic", label: "Hàng có sẵn nội địa" },
  { href: "/global-order/", label: "Đặt hộ Amazon" },
  { href: "/sourcing/", label: "Báo giá B2B" },
  { href: "/services/", label: "Dịch vụ Spa & Giáo dục" },
  { href: "/orders/", label: "Tra cứu đơn" },
  { href: "/cart/", label: "Giỏ hàng nội địa" },
  { href: "/policies/", label: "Chính sách" },
];

export function MobileMenu() {
  const { menuOpen, setMenuOpen, closeMenu } = useUi();

  return (
    <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
      <SheetContent
        id={MENU_PANEL_ID}
        side="right"
        className="lg:hidden"
        overlayClassName="lg:hidden"
        onCloseAutoFocus={(event) => {
          // Menu mở từ context, không có SheetTrigger, nên tự trả focus về nút Menu.
          event.preventDefault();
          document.getElementById(MENU_BUTTON_ID)?.focus();
        }}
      >
        <SheetHeader>
          <SheetTitle className="sr-only">Menu Dolphin Mart</SheetTitle>
          <SheetDescription className="sr-only">
            Điều hướng bốn mảng hoạt động và liên hệ hỗ trợ.
          </SheetDescription>
          <BrandLockup size="md" />
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
          <div className="shrink-0">
            <SkuSearch variant="menu" inputId="mobile-menu-search" />
          </div>
          <nav className="grid gap-1" aria-label="Menu điện thoại">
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
          <div className="mt-auto grid gap-2 border-t border-line pt-4">
            <a href={company.zaloUrl} target="_blank" rel="noreferrer" className="btn-primary w-full">
              <MessageCircle size={16} />
              Zalo {company.zalo}
            </a>
            <a href={`tel:${company.phone.replace(/\s/g, "")}`} className="btn-secondary w-full">
              <Phone size={16} />
              Hotline {company.phone}
            </a>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

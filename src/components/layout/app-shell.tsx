"use client";

import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";
import { Footer } from "./footer";
import { Header } from "./header";
import { MobileMenu } from "./mobile-menu";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CompareTray } from "@/components/catalog/compare-tray";
import { QuickViewDialog } from "@/components/product/quick-view-dialog";
import { SearchCommand } from "@/components/search-command";
import { QuickRfqDialog } from "@/components/sourcing/quick-rfq-dialog";
import { DEMO_NOTICE } from "@/lib/demo";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Đến nội dung chính
      </a>
      <Header />
      <aside
        aria-label="Thông báo bản demo"
        className="border-b border-line bg-white px-4 py-1.5 text-center text-xs text-muted"
      >
        {DEMO_NOTICE}
      </aside>
      <main id="main-content" className="min-w-0 flex-1">
        {children}
      </main>
      <Footer />
      <BottomNav />
      <CartDrawer />
      <SearchCommand />
      <QuickViewDialog />
      <QuickRfqDialog />
      <MobileMenu />
      <CompareTray />
    </>
  );
}

"use client";

import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";
import { Footer } from "./footer";
import { Header } from "./header";
import { MobileMenu } from "./mobile-menu";
import { ZaloButton } from "./zalo-button";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CompareTray } from "@/components/catalog/compare-tray";
import { QuickViewDialog } from "@/components/product/quick-view-dialog";
import { SearchCommand } from "@/components/search-command";
import { QuickRfqDialog } from "@/components/sourcing/quick-rfq-dialog";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-w-0 flex-1">{children}</main>
      <Footer />
      <BottomNav />
      <ZaloButton />
      <CartDrawer />
      <SearchCommand />
      <QuickViewDialog />
      <QuickRfqDialog />
      <MobileMenu />
      <CompareTray />
    </>
  );
}

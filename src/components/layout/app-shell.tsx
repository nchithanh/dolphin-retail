"use client";

import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";
import { Footer } from "./footer";
import { Header } from "./header";
import { ZaloButton } from "./zalo-button";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CompareTray } from "@/components/catalog/compare-tray";
import { QuickViewDialog } from "@/components/product/quick-view-dialog";
import { SearchCommand } from "@/components/search-command";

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
      <CompareTray />
    </>
  );
}

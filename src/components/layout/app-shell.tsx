"use client";

import type { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";
import { Footer } from "./footer";
import { Header } from "./header";
import { SearchOverlay } from "./search-overlay";
import { ZaloButton } from "./zalo-button";
import { CartDrawer } from "@/components/cart/cart-drawer";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="safe-bottom flex-1">{children}</main>
      <Footer />
      <BottomNav />
      <ZaloButton />
      <CartDrawer />
      <SearchOverlay />
    </>
  );
}

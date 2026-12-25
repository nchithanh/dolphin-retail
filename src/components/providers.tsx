"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/context/cart-context";
import { UiProvider } from "@/context/ui-context";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <UiProvider>{children}</UiProvider>
    </CartProvider>
  );
}

"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/cart-context";
import { UiProvider } from "@/context/ui-context";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <UiProvider>
        {children}
        <Toaster
          position="bottom-right"
          offset={{ bottom: 24, right: 16 }}
          mobileOffset={{ bottom: 88, right: 12 }}
          toastOptions={{
            className: "border border-line bg-white text-foreground",
          }}
        />
      </UiProvider>
    </CartProvider>
  );
}

"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/cart-context";
import { UiProvider } from "@/context/ui-context";

function isProductDetailPath(pathname: string) {
  return /^\/products\/[^/]+\/?$/.test(pathname);
}

function StorefrontToaster() {
  const pathname = usePathname();
  const productDetail = isProductDetailPath(pathname);

  return (
    <Toaster
      position="bottom-right"
      offset={{ bottom: 24, right: 16 }}
      mobileOffset={{
        bottom: productDetail
          ? "calc(188px + env(safe-area-inset-bottom, 0px))"
          : "calc(88px + env(safe-area-inset-bottom, 0px))",
        right: 12,
      }}
      toastOptions={{
        className: "border border-line bg-white text-foreground",
      }}
    />
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <UiProvider>
        {children}
        <StorefrontToaster />
      </UiProvider>
    </CartProvider>
  );
}

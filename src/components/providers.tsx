"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Toaster } from "sonner";
import { CartProvider } from "@/context/cart-context";
import { CompareProvider, useCompare } from "@/context/compare-context";
import { UiProvider } from "@/context/ui-context";

function isProductDetailPath(pathname: string) {
  return /^\/products\/[^/]+\/?$/.test(pathname);
}

function StorefrontToaster() {
  const pathname = usePathname();
  const productDetail = isProductDetailPath(pathname);
  const compareOpen = useCompare().slugs.length > 0;
  const [compactViewport, setCompactViewport] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setCompactViewport(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const compactBottom = productDetail
    ? compareOpen
      ? "calc(220px + env(safe-area-inset-bottom, 0px))"
      : "calc(188px + env(safe-area-inset-bottom, 0px))"
    : compareOpen
      ? "calc(136px + env(safe-area-inset-bottom, 0px))"
      : "calc(88px + env(safe-area-inset-bottom, 0px))";

  return (
    <Toaster
      position="bottom-right"
      offset={{
        bottom: compactViewport ? compactBottom : 24,
        right: compactViewport ? 12 : 16,
      }}
      mobileOffset={{
        bottom: compactBottom,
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
      <CompareProvider>
        <UiProvider>
          {children}
          <StorefrontToaster />
        </UiProvider>
      </CompareProvider>
    </CartProvider>
  );
}

"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

type UiContextValue = {
  cartOpen: boolean;
  searchOpen: boolean;
  zaloOpen: boolean;
  quickViewSlug: string | null;
  openCart: () => void;
  closeCart: () => void;
  setCartOpen: (open: boolean) => void;
  openSearch: () => void;
  closeSearch: () => void;
  setSearchOpen: (open: boolean) => void;
  openZalo: () => void;
  closeZalo: () => void;
  setZaloOpen: (open: boolean) => void;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
};

const UiContext = createContext<UiContextValue | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [zaloOpen, setZaloOpen] = useState(false);
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);

  const value = useMemo(
    () => ({
      cartOpen,
      searchOpen,
      zaloOpen,
      quickViewSlug,
      openCart: () => {
        toast.dismiss();
        setCartOpen(true);
      },
      closeCart: () => setCartOpen(false),
      setCartOpen,
      openSearch: () => setSearchOpen(true),
      closeSearch: () => setSearchOpen(false),
      setSearchOpen,
      openZalo: () => setZaloOpen(true),
      closeZalo: () => setZaloOpen(false),
      setZaloOpen,
      openQuickView: (slug: string) => setQuickViewSlug(slug),
      closeQuickView: () => setQuickViewSlug(null),
    }),
    [cartOpen, searchOpen, zaloOpen, quickViewSlug],
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  const context = useContext(UiContext);
  if (!context) {
    throw new Error("useUi must be used within UiProvider");
  }
  return context;
}

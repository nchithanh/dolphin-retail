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
  menuOpen: boolean;
  quickViewSlug: string | null;
  quickRfqSlug: string | null;
  openCart: () => void;
  closeCart: () => void;
  setCartOpen: (open: boolean) => void;
  openSearch: () => void;
  closeSearch: () => void;
  setSearchOpen: (open: boolean) => void;
  openZalo: () => void;
  closeZalo: () => void;
  setZaloOpen: (open: boolean) => void;
  openMenu: () => void;
  closeMenu: () => void;
  setMenuOpen: (open: boolean) => void;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
  openQuickRfq: (slug: string) => void;
  closeQuickRfq: () => void;
};

const UiContext = createContext<UiContextValue | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [zaloOpen, setZaloOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);
  const [quickRfqSlug, setQuickRfqSlug] = useState<string | null>(null);

  const value = useMemo(
    () => ({
      cartOpen,
      searchOpen,
      zaloOpen,
      menuOpen,
      quickViewSlug,
      quickRfqSlug,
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
      openMenu: () => setMenuOpen(true),
      closeMenu: () => setMenuOpen(false),
      setMenuOpen,
      openQuickView: (slug: string) => setQuickViewSlug(slug),
      closeQuickView: () => setQuickViewSlug(null),
      openQuickRfq: (slug: string) => {
        toast.dismiss();
        setQuickRfqSlug(slug);
      },
      closeQuickRfq: () => setQuickRfqSlug(null),
    }),
    [cartOpen, searchOpen, zaloOpen, menuOpen, quickViewSlug, quickRfqSlug],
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

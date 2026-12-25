"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type UiContextValue = {
  cartOpen: boolean;
  searchOpen: boolean;
  zaloOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openZalo: () => void;
  closeZalo: () => void;
};

const UiContext = createContext<UiContextValue | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [zaloOpen, setZaloOpen] = useState(false);

  const value = useMemo(
    () => ({
      cartOpen,
      searchOpen,
      zaloOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      openSearch: () => setSearchOpen(true),
      closeSearch: () => setSearchOpen(false),
      openZalo: () => setZaloOpen(true),
      closeZalo: () => setZaloOpen(false),
    }),
    [cartOpen, searchOpen, zaloOpen],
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

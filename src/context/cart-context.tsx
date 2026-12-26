"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { catalogService } from "@/services/catalog.service";
import { unitPriceForCartLine } from "@/lib/catalog-meta";
import { isDomesticBuyNow } from "@/lib/storefront";
import {
  getStorageRaw,
  setStorageRaw,
  subscribeStorageKey,
} from "@/lib/local-store";
import { STORAGE_KEYS } from "@/lib/storage";
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from "@/data/company";
import type { CartItem } from "@/types/commerce";

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  freeShippingRemaining: number;
  hydrated: boolean;
  addItem: (slug: string, quantity?: number, variantLabel?: string) => boolean;
  updateQuantity: (slug: string, quantity: number, variantLabel?: string) => void;
  removeItem: (slug: string, variantLabel?: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function sameLine(item: CartItem, slug: string, variantLabel?: string) {
  return item.slug === slug && (item.variantLabel || "") === (variantLabel || "");
}

function isDomesticCartItem(item: CartItem) {
  const product = catalogService.getProductBySlugSync(item.slug);
  return Boolean(product && isDomesticBuyNow(product));
}

function parseCart(raw: string): CartItem[] {
  try {
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed.filter(isDomesticCartItem) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(
    (listener) => subscribeStorageKey(STORAGE_KEYS.cart, listener),
    () => getStorageRaw(STORAGE_KEYS.cart, "[]"),
    () => "[]",
  );
  const hydrated = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
  const items = useMemo(() => parseCart(raw), [raw]);

  const persist = useCallback((next: CartItem[]) => {
    setStorageRaw(STORAGE_KEYS.cart, JSON.stringify(next.filter(isDomesticCartItem)));
  }, []);

  const addItem = useCallback(
    (slug: string, quantity = 1, variantLabel?: string) => {
      const product = catalogService.getProductBySlugSync(slug);
      if (!product || !isDomesticBuyNow(product)) return false;
      const current = parseCart(getStorageRaw(STORAGE_KEYS.cart, "[]"));
      const existing = current.find((item) => sameLine(item, slug, variantLabel));
      const next = existing
        ? current.map((item) =>
            sameLine(item, slug, variantLabel)
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        : [...current, { slug, quantity, variantLabel }];
      persist(next);
      return true;
    },
    [persist],
  );

  const updateQuantity = useCallback(
    (slug: string, quantity: number, variantLabel?: string) => {
      const current = parseCart(getStorageRaw(STORAGE_KEYS.cart, "[]"));
      persist(
        current
          .map((item) =>
            sameLine(item, slug, variantLabel) ? { ...item, quantity } : item,
          )
          .filter((item) => item.quantity > 0),
      );
    },
    [persist],
  );

  const removeItem = useCallback(
    (slug: string, variantLabel?: string) => {
      const current = parseCart(getStorageRaw(STORAGE_KEYS.cart, "[]"));
      persist(current.filter((item) => !sameLine(item, slug, variantLabel)));
    },
    [persist],
  );

  const clearCart = useCallback(() => persist([]), [persist]);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = items.reduce((sum, item) => {
      const product = catalogService.getProductBySlugSync(item.slug);
      const unitPrice = product ? unitPriceForCartLine(product, items, item.slug) : null;
      return sum + (unitPrice || 0) * item.quantity;
    }, 0);
    const shippingFee =
      subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE;
    return {
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
      freeShippingRemaining: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
      hydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, hydrated, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}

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
import {
  cartStockIssues,
  isContactPriceVariant,
  remainingStock,
  skuCartQuantity,
} from "@/lib/stock";
import type { CartItem } from "@/types/commerce";

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  freeShippingRemaining: number;
  hydrated: boolean;
  stockIssues: ReturnType<typeof cartStockIssues>;
  addItem: (
    slug: string,
    quantity?: number,
    variantLabel?: string,
  ) => { ok: boolean; message?: string };
  updateQuantity: (
    slug: string,
    quantity: number,
    variantLabel?: string,
  ) => { ok: boolean; message?: string };
  removeItem: (slug: string, variantLabel?: string) => { ok: boolean; message?: string };
  restoreItem: (
    slug: string,
    quantity: number,
    variantLabel?: string,
  ) => { ok: boolean; message?: string };
  clearCart: () => { ok: boolean; message?: string };
};

const CartContext = createContext<CartContextValue | null>(null);

function sameLine(item: CartItem, slug: string, variantLabel?: string) {
  return item.slug === slug && (item.variantLabel || "") === (variantLabel || "");
}

function isDomesticCartItem(item: CartItem) {
  const product = catalogService.getProductBySlugSync(item.slug);
  return Boolean(product && isDomesticBuyNow(product) && !isContactPriceVariant(product, item.variantLabel));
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
    try {
      setStorageRaw(STORAGE_KEYS.cart, JSON.stringify(next.filter(isDomesticCartItem)));
      return { ok: true as const };
    } catch (error) {
      return {
        ok: false as const,
        message:
          error instanceof Error
            ? error.message
            : "Không lưu được giỏ hàng trên trình duyệt này.",
      };
    }
  }, []);

  const addItem = useCallback(
    (slug: string, quantity = 1, variantLabel?: string) => {
      const product = catalogService.getProductBySlugSync(slug);
      if (!product || !isDomesticBuyNow(product)) {
        return { ok: false, message: "Sản phẩm này không thuộc giỏ giao nhanh nội địa." };
      }
      if (isContactPriceVariant(product, variantLabel)) {
        return {
          ok: false,
          message: "Thùng 5 ream chưa có giá niêm yết. Vui lòng liên hệ để được báo giá.",
        };
      }
      if (!Number.isInteger(quantity) || quantity < 1) {
        return { ok: false, message: "Số lượng phải là số nguyên từ 1 trở lên." };
      }
      const current = parseCart(getStorageRaw(STORAGE_KEYS.cart, "[]"));
      const remaining = remainingStock(product, current);
      if (remaining !== null && quantity > remaining) {
        return {
          ok: false,
          message: `Kho chỉ còn ${product.stock_qty} ${product.unit}. Không thể thêm ${quantity} ${product.unit} vào giỏ hàng.`,
        };
      }
      const existing = current.find((item) => sameLine(item, slug, variantLabel));
      const next = existing
        ? current.map((item) =>
            sameLine(item, slug, variantLabel)
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        : [...current, { slug, quantity, variantLabel }];
      const saved = persist(next);
      if (!saved.ok) return saved;
      return { ok: true };
    },
    [persist],
  );

  const restoreItem = useCallback(
    (slug: string, quantity: number, variantLabel?: string) => {
      const product = catalogService.getProductBySlugSync(slug);
      if (!product || !isDomesticBuyNow(product)) {
        return { ok: false, message: "Sản phẩm này không thuộc giỏ giao nhanh nội địa." };
      }
      if (!Number.isInteger(quantity) || quantity < 1) {
        return { ok: false, message: "Số lượng phải là số nguyên từ 1 trở lên." };
      }
      const current = parseCart(getStorageRaw(STORAGE_KEYS.cart, "[]"));
      const existing = current.find((item) => sameLine(item, slug, variantLabel));
      if (existing) {
        return {
          ok: false,
          message: `${product.shortName} đã có lại trong giỏ với số lượng ${existing.quantity} ${product.unit}. Hoàn tác không đổi số lượng này.`,
        };
      }
      const remaining = remainingStock(product, current);
      if (remaining !== null && quantity > remaining) {
        return {
          ok: false,
          message: `Kho chỉ còn ${product.stock_qty} ${product.unit}. Không thể hoàn tác về ${quantity} ${product.unit}.`,
        };
      }
      const next = [...current, { slug, quantity, variantLabel }];
      const saved = persist(next);
      if (!saved.ok) return saved;
      return { ok: true };
    },
    [persist],
  );

  const updateQuantity = useCallback(
    (slug: string, quantity: number, variantLabel?: string) => {
      const product = catalogService.getProductBySlugSync(slug);
      const current = parseCart(getStorageRaw(STORAGE_KEYS.cart, "[]"));
      if (!product) return { ok: false, message: "Không tìm thấy sản phẩm." };
      if (quantity <= 0) {
        const saved = persist(current.filter((item) => !sameLine(item, slug, variantLabel)));
        if (!saved.ok) return saved;
        return { ok: true };
      }
      if (!Number.isInteger(quantity)) {
        return { ok: false, message: "Số lượng phải là số nguyên." };
      }
      const remaining = remainingStock(product, current, { slug, variantLabel });
      if (remaining !== null && quantity > remaining) {
        return {
          ok: false,
          message: `Kho chỉ còn ${product.stock_qty} ${product.unit}. Không thể đặt ${skuCartQuantity(current, slug) - (current.find((item) => sameLine(item, slug, variantLabel))?.quantity ?? 0) + quantity} ${product.unit}.`,
        };
      }
      const saved = persist(
        current.map((item) =>
          sameLine(item, slug, variantLabel) ? { ...item, quantity } : item,
        ),
      );
      if (!saved.ok) return saved;
      return { ok: true };
    },
    [persist],
  );

  const removeItem = useCallback(
    (slug: string, variantLabel?: string) => {
      const current = parseCart(getStorageRaw(STORAGE_KEYS.cart, "[]"));
      return persist(current.filter((item) => !sameLine(item, slug, variantLabel)));
    },
    [persist],
  );

  const clearCart = useCallback(() => persist([]), [persist]);

  const value = useMemo<CartContextValue>(() => {
    const products = catalogService.listProductsSync();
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
      stockIssues: cartStockIssues(items, products),
      addItem,
      updateQuantity,
      removeItem,
      restoreItem,
      clearCart,
    };
  }, [items, hydrated, addItem, updateQuantity, removeItem, restoreItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}

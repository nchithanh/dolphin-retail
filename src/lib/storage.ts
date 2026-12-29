export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export const STORAGE_KEYS = {
  cart: "dolphin-retail.cart",
  orders: "dolphin-retail.orders",
  globalOrders: "dolphin-retail.global-orders",
  rfqs: "dolphin-retail.rfqs",
  services: "dolphin-retail.services",
} as const;

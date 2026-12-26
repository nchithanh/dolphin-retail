import type { InternalProduct, StorefrontProduct } from "@/types/commerce";

const INTERNAL_FIELDS = [
  "supply_model",
  "supplier_id",
  "pos_store_id",
  "cost_price",
  "commission_rate",
] as const;

export function toStorefrontProduct(product: InternalProduct): StorefrontProduct {
  const storefront = { ...product };
  for (const field of INTERNAL_FIELDS) {
    delete storefront[field];
  }
  return storefront;
}

export function isQuoteOnly(product: StorefrontProduct): boolean {
  return product.orderType === "rfq" || product.selling_price === null;
}

export function isGlobalOrder(product: StorefrontProduct): boolean {
  return product.orderType === "global_order";
}

export function isDomesticBuyNow(product: StorefrontProduct): boolean {
  return product.orderType === "buy_now" && product.selling_price !== null;
}

import type {
  LeadTimeBucket,
  StockStatus,
  StorefrontProduct,
  SupplyChannel,
} from "@/types/commerce";

export const SUPPLY_CHANNEL_LABEL: Record<SupplyChannel, string> = {
  domestic: "Nội địa",
  amazon: "Đặt hộ Amazon",
  b2b: "Báo giá B2B",
};

export const STOCK_STATUS_LABEL: Record<StockStatus, string> = {
  in_stock: "Sẵn hàng",
  low_stock: "Sắp hết",
  preorder: "Đặt trước",
  quote: "Theo báo giá",
};

export const LEAD_TIME_BUCKET_LABEL: Record<LeadTimeBucket, string> = {
  "1-3": "1–3 ngày",
  "4-7": "4–7 ngày",
  "7-15": "7–15 ngày",
  "2-4w": "2–4 tuần",
};

export function supplyChannelOf(product: StorefrontProduct): SupplyChannel {
  if (product.supply_channel) return product.supply_channel;
  if (product.orderType === "global_order") return "amazon";
  if (product.orderType === "rfq") return "b2b";
  return "domestic";
}

export function wholesalePrice(product: StorefrontProduct): number | null {
  const tiers = product.price_tiers ?? [];
  if (tiers.length === 0) return product.selling_price;
  return tiers[tiers.length - 1]?.unitPrice ?? product.selling_price;
}

export function hasMoqTiers(product: StorefrontProduct): boolean {
  return (product.price_tiers?.length ?? 0) > 1 || product.moq > 1;
}

export function formatTierRange(minQty: number, maxQty: number | null, unit: string) {
  if (maxQty === null) return `≥ ${minQty} ${unit}`;
  if (minQty === maxQty) return `${minQty} ${unit}`;
  return `${minQty}–${maxQty} ${unit}`;
}

export function unitPriceForQuantity(
  product: StorefrontProduct,
  quantity: number,
): number | null {
  if (product.selling_price === null) return null;
  const qty = Math.max(1, quantity);
  const tiers = product.price_tiers ?? [];
  const match = tiers.find(
    (tier) => qty >= tier.minQty && (tier.maxQty === null || qty <= tier.maxQty),
  );
  if (match) return match.unitPrice;
  if (tiers.length > 0 && qty >= tiers[tiers.length - 1].minQty) {
    return tiers[tiers.length - 1].unitPrice;
  }
  return product.selling_price;
}

export function skuQuantity(
  items: { slug: string; quantity: number }[],
  slug: string,
): number {
  return items.reduce(
    (sum, item) => (item.slug === slug ? sum + item.quantity : sum),
    0,
  );
}

export function unitPriceForCartLine(
  product: StorefrontProduct,
  items: { slug: string; quantity: number }[],
  slug: string,
): number | null {
  return unitPriceForQuantity(product, skuQuantity(items, slug));
}

export function defaultVariantLabel(product: StorefrontProduct): string | undefined {
  if (product.variants.length === 0) return undefined;
  const label = product.variants
    .map((variant) => variant.options[0])
    .filter(Boolean)
    .join(" · ");
  return label || undefined;
}

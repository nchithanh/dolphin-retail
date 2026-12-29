import type { CartItem, StorefrontProduct } from "@/types/commerce";
import { isDomesticBuyNow } from "@/lib/storefront";

export const A4_SLUG = "giay-a4-70gsm-ream-500";
export const A4_REAM_OPTION = "1 ream";
export const A4_BOX_OPTION = "Thùng 5 ream";

export function isA4Product(product: StorefrontProduct): boolean {
  return product.sku === "DM-BIZ-007" || product.slug === A4_SLUG;
}

export function isContactPriceVariant(
  product: StorefrontProduct,
  variantLabel?: string,
): boolean {
  if (!isA4Product(product) || !variantLabel) return false;
  return variantLabel.includes(A4_BOX_OPTION);
}

export function skuCartQuantity(items: CartItem[], slug: string): number {
  return items.reduce((sum, item) => (item.slug === slug ? sum + item.quantity : sum), 0);
}

export function remainingStock(
  product: StorefrontProduct,
  items: CartItem[],
  except?: { slug: string; variantLabel?: string },
): number | null {
  if (!isDomesticBuyNow(product) || product.stock_qty === null) return null;
  const used = items.reduce((sum, item) => {
    if (item.slug !== product.slug) return sum;
    if (
      except &&
      item.slug === except.slug &&
      (item.variantLabel || "") === (except.variantLabel || "")
    ) {
      return sum;
    }
    return sum + item.quantity;
  }, 0);
  return Math.max(0, product.stock_qty - used);
}

export function cartStockIssues(items: CartItem[], products: StorefrontProduct[]) {
  const issues: { slug: string; name: string; stock: number; quantity: number; unit: string }[] = [];
  const bySlug = new Map(products.map((product) => [product.slug, product]));
  const totals = new Map<string, number>();
  for (const item of items) {
    totals.set(item.slug, (totals.get(item.slug) ?? 0) + item.quantity);
  }
  for (const [slug, quantity] of totals) {
    const product = bySlug.get(slug);
    if (!product || product.stock_qty === null) continue;
    if (quantity > product.stock_qty) {
      issues.push({
        slug,
        name: product.name,
        stock: product.stock_qty,
        quantity,
        unit: product.unit,
      });
    }
  }
  return issues;
}

export function parsePositiveInt(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1) return null;
  return parsed;
}

export function parseMoneyInput(
  value: string,
  currency: "USD" | "VND" = "VND",
): number | null {
  const trimmed = value.trim().replace(/\s/g, "");
  if (!trimmed) return null;

  let normalized = trimmed;
  if (currency === "USD") {
    const hasComma = trimmed.includes(",");
    const hasDot = trimmed.includes(".");
    if (hasComma && hasDot) {
      normalized =
        trimmed.lastIndexOf(".") > trimmed.lastIndexOf(",")
          ? trimmed.replace(/,/g, "")
          : trimmed.replace(/\./g, "").replace(",", ".");
    } else if (hasComma) {
      normalized = /^\d+,\d{1,2}$/.test(trimmed)
        ? trimmed.replace(",", ".")
        : trimmed.replace(/,/g, "");
    }
  } else {
    normalized = trimmed.replace(/\./g, "").replace(",", ".");
  }

  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

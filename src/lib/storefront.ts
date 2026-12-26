import { storefrontProducts } from "@/data/storefront-products";
import type { StorefrontProduct } from "@/types/commerce";

export {
  isDomesticBuyNow,
  isGlobalOrder,
  isQuoteOnly,
  toStorefrontProduct,
} from "@/lib/storefront-map";

export function getStorefrontProducts(): StorefrontProduct[] {
  return storefrontProducts;
}

export function getStorefrontProductBySlug(
  slug: string,
): StorefrontProduct | undefined {
  return storefrontProducts.find((product) => product.slug === slug);
}

export function getStorefrontFeaturedProducts(): StorefrontProduct[] {
  return storefrontProducts.filter((product) => product.featured);
}

export function getStorefrontRelatedProducts(
  slug: string,
  limit = 4,
): StorefrontProduct[] {
  const current = getStorefrontProductBySlug(slug);
  if (!current) return [];
  return storefrontProducts
    .filter(
      (product) =>
        product.slug !== slug && product.category === current.category,
    )
    .slice(0, limit);
}

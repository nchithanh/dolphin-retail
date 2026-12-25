import { products, getProductBySlug, getRelatedProducts } from "@/data/products";
import type { InternalProduct, StorefrontProduct } from "@/types/commerce";

export function toStorefrontProduct(product: InternalProduct): StorefrontProduct {
  const {
    supply_model: _supplyModel,
    supplier_id: _supplierId,
    cost_price: _costPrice,
    ...storefront
  } = product;
  void _supplyModel;
  void _supplierId;
  void _costPrice;
  return storefront;
}

export function getStorefrontProducts(): StorefrontProduct[] {
  return products.map(toStorefrontProduct);
}

export function getStorefrontProductBySlug(
  slug: string,
): StorefrontProduct | undefined {
  const product = getProductBySlug(slug);
  return product ? toStorefrontProduct(product) : undefined;
}

export function getStorefrontFeaturedProducts(): StorefrontProduct[] {
  return products.filter((product) => product.featured).map(toStorefrontProduct);
}

export function getStorefrontRelatedProducts(
  slug: string,
  limit = 4,
): StorefrontProduct[] {
  return getRelatedProducts(slug, limit).map(toStorefrontProduct);
}

export function isQuoteOnly(product: StorefrontProduct): boolean {
  return product.orderType === "rfq" || product.selling_price === null;
}

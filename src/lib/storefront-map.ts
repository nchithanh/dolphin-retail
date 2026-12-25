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

export function isQuoteOnly(product: StorefrontProduct): boolean {
  return product.orderType === "rfq" || product.selling_price === null;
}

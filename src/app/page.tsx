import { FeaturedProducts } from "@/components/home/featured-products";
import { HomeHero } from "@/components/home/home-hero";
import { OrderChannels } from "@/components/home/order-channels";
import { TrustStrip } from "@/components/home/trust-strip";
import { pageMetadata } from "@/lib/seo";
import { catalogService } from "@/services/catalog.service";
import type { StorefrontProduct } from "@/types/commerce";

export const metadata = pageMetadata(
  "Cung ứng nội địa, đặt hộ Amazon, báo giá B2B và dịch vụ",
  "Dolphin Mart: 28 mã SKU, bốn luồng tách biệt gồm hàng nội địa, đặt hộ Amazon, báo giá B2B và tư vấn dịch vụ đối tác.",
);

const HERO_SKU = "DM-PET-003";

const FEATURED_ROWS = [
  ["DM-BIZ-001", "DM-PET-001"],
  ["DM-AMZ-002", "DM-IND-001"],
];

function loadProducts(): StorefrontProduct[] | null {
  try {
    return catalogService.listProductsSync();
  } catch {
    return null;
  }
}

export default function HomePage() {
  const products = loadProducts();
  const bySku = new Map((products ?? []).map((product) => [product.sku, product]));
  const featuredRows = products
    ? FEATURED_ROWS.map((row) =>
        row
          .map((sku) => bySku.get(sku))
          .filter((product): product is StorefrontProduct => Boolean(product)),
      )
    : null;
  const domesticCount = (products ?? []).filter(
    (product) => product.supply_channel === "domestic",
  ).length;

  return (
    <div className="-mb-10 bg-white">
      <HomeHero product={bySku.get(HERO_SKU)} />
      <OrderChannels domesticCount={domesticCount} />
      <FeaturedProducts rows={featuredRows} />
      <TrustStrip />
    </div>
  );
}

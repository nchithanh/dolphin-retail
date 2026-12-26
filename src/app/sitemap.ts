import type { MetadataRoute } from "next";
import { catalogService } from "@/services/catalog.service";

export const dynamic = "force-static";

const SITE = "https://nchithanh.github.io/dolphin-retail";

const STATIC_PATHS = [
  "/",
  "/products/",
  "/global-order/",
  "/sourcing/",
  "/orders/",
  "/cart/",
  "/checkout/",
  "/policies/",
  "/policies/shipping/",
  "/policies/returns/",
  "/policies/privacy/",
  "/policies/company/",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const productPaths = catalogService
    .listProductsSync()
    .map((product) => `/products/${product.slug}/`);

  return [...STATIC_PATHS, ...productPaths].map((path) => ({
    url: `${SITE}${path}`,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : path.startsWith("/products/") && path !== "/products/" ? 0.6 : 0.8,
  }));
}

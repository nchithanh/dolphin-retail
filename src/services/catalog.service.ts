import { categories, getCategory } from "@/data/categories";
import {
  getStorefrontFeaturedProducts,
  getStorefrontProductBySlug,
  getStorefrontProducts,
  getStorefrontRelatedProducts,
} from "@/lib/storefront";
import type {
  CatalogQuery,
  Category,
  StorefrontProduct,
} from "@/types/commerce";

function matchesQuery(product: StorefrontProduct, q: string) {
  const haystack = [product.name, product.summary, product.sku, ...product.tags]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

export const catalogService = {
  async listProducts(query: CatalogQuery = {}): Promise<StorefrontProduct[]> {
    const q = query.q?.trim().toLowerCase() ?? "";
    return getStorefrontProducts().filter((product) => {
      const matchesCategory =
        !query.category || query.category === "all"
          ? true
          : product.category === query.category;
      const matchesOrder =
        !query.orderType || query.orderType === "all"
          ? true
          : product.orderType === query.orderType;
      const matchesSearch = !q || matchesQuery(product, q);
      return matchesCategory && matchesOrder && matchesSearch;
    });
  },

  async getProductBySlug(slug: string): Promise<StorefrontProduct | undefined> {
    return getStorefrontProductBySlug(slug);
  },

  async getFeaturedProducts(): Promise<StorefrontProduct[]> {
    return getStorefrontFeaturedProducts();
  },

  async getRelatedProducts(
    slug: string,
    limit = 4,
  ): Promise<StorefrontProduct[]> {
    return getStorefrontRelatedProducts(slug, limit);
  },

  async getCategories(): Promise<Category[]> {
    return categories;
  },

  async getCategory(slug: string): Promise<Category | undefined> {
    return getCategory(slug);
  },

  async searchProducts(q: string): Promise<StorefrontProduct[]> {
    return this.listProducts({ q });
  },

  listProductsSync(): StorefrontProduct[] {
    return getStorefrontProducts();
  },

  getProductBySlugSync(slug: string): StorefrontProduct | undefined {
    return getStorefrontProductBySlug(slug);
  },

  getRelatedProductsSync(slug: string, limit = 4): StorefrontProduct[] {
    return getStorefrontRelatedProducts(slug, limit);
  },

  getCategoriesSync(): Category[] {
    return categories;
  },
};

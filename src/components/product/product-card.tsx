import Link from "next/link";
import { getCategory } from "@/data/categories";
import { isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import { Price } from "./price";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: StorefrontProduct }) {
  const category = getCategory(product.category);

  return (
    <Link
      href={`/products/${product.slug}/`}
      className="group surface overflow-hidden transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(14,39,68,0.08)]"
    >
      <div className="aspect-square overflow-hidden bg-sand">
        <ProductImage
          fileName={product.images[0]}
          alt={product.name}
          className="transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="space-y-2 p-4">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-teal">
          {category?.shortName}
        </p>
        <h3 className="line-clamp-2 min-h-[2.6em] text-[15px] font-semibold leading-snug text-navy">
          {product.name}
        </h3>
        <Price product={product} />
        <p className="text-xs text-muted">
          {isQuoteOnly(product) ? "Yêu cầu báo giá" : "Mua ngay"}
        </p>
      </div>
    </Link>
  );
}

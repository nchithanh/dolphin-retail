import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product/product-detail";
import { products } from "@/data/products";
import {
  getStorefrontProductBySlug,
  getStorefrontRelatedProducts,
} from "@/lib/storefront";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getStorefrontProductBySlug(slug);
  return {
    title: product?.name || "Sản phẩm",
    description: product?.summary,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getStorefrontProductBySlug(slug);
  if (!product) notFound();

  return (
    <ProductDetail
      product={product}
      related={getStorefrontRelatedProducts(slug)}
    />
  );
}

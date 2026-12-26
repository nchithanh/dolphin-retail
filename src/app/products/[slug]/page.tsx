import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product/product-detail";
import { catalogService } from "@/services/catalog.service";

export const dynamicParams = false;

export function generateStaticParams() {
  return catalogService.listProductsSync().map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await catalogService.getProductBySlug(slug);
  return {
    title: product?.name || "Sản phẩm",
    description: product?.summary,
    openGraph: {
      title: product?.name || "Sản phẩm",
      description: product?.summary,
      locale: "vi_VN",
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await catalogService.getProductBySlug(slug);
  if (!product) notFound();

  return (
    <ProductDetail
      product={product}
      related={await catalogService.getRelatedProducts(slug)}
    />
  );
}

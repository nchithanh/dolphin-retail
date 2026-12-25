"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus } from "lucide-react";
import { getCategory } from "@/data/categories";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import { Price } from "./price";
import { ProductCard } from "./product-card";
import { ProductImage } from "./product-image";

export function ProductDetail({
  product,
  related,
}: {
  product: StorefrontProduct;
  related: StorefrontProduct[];
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const { openCart } = useUi();
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      product.variants.map((variant) => [variant.id, variant.options[0]]),
    ),
  );

  const category = getCategory(product.category);
  const quoteOnly = isQuoteOnly(product);
  const variantLabel = useMemo(
    () => product.variants.map((variant) => selected[variant.id]).join(" · "),
    [product.variants, selected],
  );

  function addToCart() {
    addItem(product.slug, quantity, variantLabel || undefined);
    openCart();
  }

  function buyNow() {
    addItem(product.slug, quantity, variantLabel || undefined);
    router.push("/checkout/");
  }

  return (
    <div className="container-page py-6 pb-40 md:py-10 md:pb-10">
      <p className="text-sm text-muted">
        <Link href="/products/">Sản phẩm</Link>
        <span className="mx-2">/</span>
        {category?.name}
      </p>

      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="surface overflow-hidden">
            <div className="aspect-square bg-sand">
              <ProductImage
                fileName={product.images[imageIndex]}
                alt={product.name}
                priority
              />
            </div>
          </div>
          <div className="mt-3 flex gap-3">
            {product.images.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => setImageIndex(index)}
                className={`h-20 w-20 overflow-hidden rounded-2xl border ${
                  imageIndex === index ? "border-teal" : "border-line"
                }`}
              >
                <ProductImage fileName={image} alt={`${product.name} ${index + 1}`} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">
            {product.sku}
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-navy">{product.name}</h1>
          <p className="mt-3 text-base leading-7 text-muted">{product.summary}</p>
          <div className="mt-4">
            <Price product={product} />
          </div>

          {product.variants.map((variant) => (
            <div key={variant.id} className="mt-5">
              <p className="mb-2 text-sm font-medium text-navy">{variant.name}</p>
              <div className="flex flex-wrap gap-2">
                {variant.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() =>
                      setSelected((current) => ({ ...current, [variant.id]: option }))
                    }
                    className={`rounded-full px-3 py-2 text-sm ${
                      selected[variant.id] === option
                        ? "bg-navy text-white"
                        : "bg-white text-navy ring-1 ring-line"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {!quoteOnly ? (
            <div className="mt-5 flex items-center gap-3">
              <p className="text-sm font-medium text-navy">Số lượng</p>
              <div className="inline-flex items-center rounded-full border border-line bg-white">
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                >
                  <Minus size={16} />
                </button>
                <span className="w-8 text-center">{quantity}</span>
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center"
                  onClick={() => setQuantity((value) => value + 1)}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-5 text-sm text-muted">
              Đơn tối thiểu: {product.moq} {product.unit}
            </p>
          )}

          <div className="mt-6 hidden gap-3 md:flex">
            {quoteOnly ? (
              <Link
                href={`/sourcing/?product=${product.slug}`}
                className="btn-primary"
              >
                Yêu cầu báo giá
              </Link>
            ) : (
              <>
                <button type="button" onClick={addToCart} className="btn-secondary">
                  Thêm vào giỏ
                </button>
                <button type="button" onClick={buyNow} className="btn-primary">
                  Mua ngay
                </button>
              </>
            )}
          </div>

          <div className="mt-8 grid gap-3">
            <InfoRow label="Thời gian giao" value={product.lead_time} />
            <InfoRow label="Đổi trả" value={product.return_policy} />
          </div>
        </div>
      </div>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="surface p-5 md:p-6">
          <h2 className="text-xl font-semibold text-navy">Mô tả sản phẩm</h2>
          <p className="mt-3 text-sm leading-7 text-muted">{product.description}</p>
          <ul className="mt-4 space-y-2 text-sm text-navy">
            {product.highlights.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>
        <div className="surface overflow-hidden">
          <h2 className="border-b border-line px-5 py-4 text-xl font-semibold text-navy">
            Thông số
          </h2>
          <dl>
            {product.specs.map((spec) => (
              <div
                key={spec.label}
                className="grid grid-cols-[140px_1fr] gap-3 border-b border-line px-5 py-3 text-sm last:border-0"
              >
                <dt className="text-muted">{spec.label}</dt>
                <dd className="font-medium text-navy">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-2xl font-semibold text-navy">Sản phẩm liên quan</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-white/95 p-3 backdrop-blur md:hidden">
        {quoteOnly ? (
          <Link
            href={`/sourcing/?product=${product.slug}`}
            className="btn-primary w-full"
          >
            Yêu cầu báo giá
          </Link>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={addToCart} className="btn-secondary">
              Thêm vào giỏ
            </button>
            <button type="button" onClick={buyNow} className="btn-primary">
              Mua ngay
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white px-4 py-3 ring-1 ring-line">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-teal">
        {label}
      </p>
      <p className="mt-1 text-sm leading-6 text-navy">{value}</p>
    </div>
  );
}

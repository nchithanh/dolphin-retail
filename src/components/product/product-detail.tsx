"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { getCategory } from "@/data/categories";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { isGlobalOrder, isQuoteOnly } from "@/lib/storefront";
import type { StorefrontProduct } from "@/types/commerce";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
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
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      product.variants.map((variant) => [variant.id, variant.options[0]]),
    ),
  );
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: product.images.length > 1 });
  const [imageIndex, setImageIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setImageIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  const category = getCategory(product.category);
  const quoteOnly = isQuoteOnly(product);
  const globalOrder = isGlobalOrder(product);
  const variantLabel = useMemo(
    () => product.variants.map((variant) => selected[variant.id]).join(" · "),
    [product.variants, selected],
  );
  const globalHref = `/global-order/?sku=${product.slug}${
    variantLabel ? `&variant=${encodeURIComponent(variantLabel)}` : ""
  }`;

  function addToCart() {
    const added = addItem(product.slug, quantity, variantLabel || undefined);
    if (added) openCart();
  }

  function buyNow() {
    const added = addItem(product.slug, quantity, variantLabel || undefined);
    if (added) router.push("/checkout/");
  }

  return (
    <div className="container-page min-w-0 py-5 pb-48 md:py-12 md:pb-16">
      <p className="text-sm text-muted">
        <Link href="/products/">Sản phẩm</Link>
        <span className="mx-2">/</span>
        {category?.name}
      </p>

      <div className="mt-4 grid min-w-0 gap-6 lg:mt-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
        <div className="order-2 min-w-0 lg:order-1">
          <div className="relative overflow-hidden bg-stone">
            <div ref={emblaRef} className="overflow-hidden">
              <div className="flex">
                {product.images.map((image, index) => (
                  <div key={image} className="min-w-0 flex-[0_0_100%]">
                    <div className="aspect-[5/4] sm:aspect-square">
                      <ProductImage
                        fileName={image}
                        alt={`${product.name} ${index + 1}`}
                        priority={index === 0}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {product.images.length > 1 ? (
              <>
                <button
                  type="button"
                  aria-label="Ảnh trước"
                  onClick={() => emblaApi?.scrollPrev()}
                  className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-white"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Ảnh sau"
                  onClick={() => emblaApi?.scrollNext()}
                  className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-white"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            ) : null}
          </div>
          <div className="mt-3 flex gap-3">
            {product.images.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => emblaApi?.scrollTo(index)}
                className={`h-20 w-20 overflow-hidden border bg-stone ${
                  imageIndex === index ? "border-brand" : "border-line"
                }`}
              >
                <ProductImage fileName={image} alt={`${product.name} ${index + 1}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="order-1 min-w-0 lg:order-2 lg:sticky lg:top-36 lg:self-start">
          <Badge variant="tint">{category?.name}</Badge>
          <p className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-muted">
            {product.sku}
          </p>
          <h1 className="headline mt-3 text-3xl md:text-4xl">{product.name}</h1>
          <p className="mt-4 text-base leading-7 text-muted">{product.summary}</p>
          <div className="mt-5">
            <Price product={product} size="lg" />
          </div>

          {product.variants.map((variant) => (
            <div key={variant.id} className="mt-6">
              <p className="mb-2 text-sm font-medium text-foreground">{variant.name}</p>
              <div className="flex flex-wrap gap-2">
                {variant.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() =>
                      setSelected((current) => ({ ...current, [variant.id]: option }))
                    }
                    className={`border px-3 py-2 text-sm ${
                      selected[variant.id] === option
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-white text-foreground"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {!quoteOnly ? (
            <div className="mt-6 flex items-center gap-3">
              <p className="text-sm font-medium text-foreground">Số lượng</p>
              <div className="inline-flex items-center border border-line bg-white">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  className="inline-flex h-11 w-11 items-center justify-center"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                >
                  <Minus size={16} />
                </button>
                <span className="tabular-price w-8 text-center">{quantity}</span>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  className="inline-flex h-11 w-11 items-center justify-center"
                  onClick={() => setQuantity((value) => value + 1)}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-6 text-sm text-muted">
              Đơn tối thiểu: {product.moq} {product.unit}
            </p>
          )}

          {globalOrder ? (
            <p className="mt-4 border border-line bg-tint px-4 py-3 text-sm leading-6 text-brand-deep">
              Sản phẩm này thuộc luồng đặt hộ quốc tế, giao dự kiến 2–4 tuần. Không
              thêm vào giỏ giao nhanh nội địa.
            </p>
          ) : null}

          <div className="mt-6 hidden gap-3 md:flex">
            {quoteOnly ? (
              <Link
                href={`/sourcing/?product=${product.slug}`}
                className="btn-primary"
              >
                Yêu cầu báo giá
              </Link>
            ) : globalOrder ? (
              <Link href={globalHref} className="btn-primary">
                Ước tính & đặt cọc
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

          <Accordion type="single" collapsible className="mt-8 border-t border-line">
            <AccordionItem value="specs">
              <AccordionTrigger>Thông số</AccordionTrigger>
              <AccordionContent>
                <dl className="space-y-2">
                  {product.specs.map((spec) => (
                    <div key={spec.label} className="grid min-w-0 grid-cols-[minmax(0,140px)_minmax(0,1fr)] gap-3">
                      <dt className="min-w-0">{spec.label}</dt>
                      <dd className="min-w-0 font-medium text-foreground">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger>Giao hàng</AccordionTrigger>
              <AccordionContent>{product.lead_time}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="returns">
              <AccordionTrigger>Đổi trả & bảo hành</AccordionTrigger>
              <AccordionContent>
                {product.return_policy} Dolphin Retail chịu trách nhiệm một đầu mối.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      <section className="mt-14">
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
          Mô tả sản phẩm
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">{product.description}</p>
        <ul className="mt-4 space-y-2 text-sm text-foreground">
          {product.highlights.map((item) => (
            <li key={item} className="border-l-2 border-brand/40 pl-3">
              {item}
            </li>
          ))}
        </ul>
      </section>

      {related.length > 0 ? (
        <section className="mt-16">
          <h2 className="headline text-2xl">Sản phẩm liên quan</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-white p-3 md:hidden">
        <div className="mb-2">
          <Price product={product} />
        </div>
        {quoteOnly ? (
          <Link
            href={`/sourcing/?product=${product.slug}`}
            className="btn-primary w-full"
          >
            Yêu cầu báo giá
          </Link>
        ) : globalOrder ? (
          <Link href={globalHref} className="btn-primary w-full">
            Ước tính & đặt cọc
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

"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { StorefrontProduct } from "@/types/commerce";
import { ProductCard } from "@/components/product/product-card";

export function ProductRail({ products }: { products: StorefrontProduct[] }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(products.length > 1);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  const productKey = products.map((product) => product.slug).join("|");

  useEffect(() => {
    emblaApi?.reInit();
  }, [emblaApi, productKey]);

  return (
    <div className="relative w-full min-w-0 overflow-x-clip">
      <div className="mb-4 flex justify-end gap-2">
        <button
          type="button"
          aria-label="Xem sản phẩm trước"
          disabled={!canPrev}
          onClick={() => emblaApi?.scrollPrev()}
          className="inline-flex h-10 w-10 items-center justify-center border border-line bg-white text-foreground disabled:opacity-40"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          aria-label="Xem sản phẩm tiếp"
          disabled={!canNext}
          onClick={() => emblaApi?.scrollNext()}
          className="inline-flex h-10 w-10 items-center justify-center border border-line bg-white text-foreground disabled:opacity-40"
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex gap-4">
          {products.map((product) => (
            <div
              key={product.slug}
              className="min-w-0 flex-[0_0_78%] sm:flex-[0_0_46%] lg:flex-[0_0_24%]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

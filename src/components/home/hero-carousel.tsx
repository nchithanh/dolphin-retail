"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EditorialImage } from "@/components/product/product-image";
import { cn } from "@/lib/cn";

const SLIDES = [
  {
    image: "hero-flagship.webp",
    kicker: "Dolphin Retail Flagship",
    title: "Mọi mặt hàng từ tiêu dùng đến nhà máy, trực tiếp bởi Dolphin.",
    text: "Một cửa hàng đa ngành: thú cưng, gia dụng, vật tư cửa hàng và cung ứng nhà máy — cùng một chuẩn kiểm định.",
    href: "/products/",
    cta: "Khám phá danh mục",
  },
  {
    image: "cat-pet-accessories.webp",
    kicker: "Thú cưng & Gia dụng quốc tế chọn lọc",
    title: "Hàng chính hãng tuyển chọn, giao nhanh toàn quốc.",
    text: "Đồ dùng thú cưng và tiện ích nhà ở được Dolphin chọn lọc, bán trực tiếp, hỗ trợ đổi trả một đầu mối.",
    href: "/products/?category=pet-accessories",
    cta: "Xem hàng tiêu dùng",
  },
  {
    image: "cat-industrial-supplies.webp",
    kicker: "Vật tư cửa hàng & Cung ứng công nghiệp B2B",
    title: "Giá sỉ minh bạch, xuất VAT, nhận tìm nguồn theo yêu cầu.",
    text: "Giấy bill, tem mã vạch, hạt nhựa và vật tư nhà máy — báo giá theo lô, chứng từ rõ ràng.",
    href: "/sourcing/",
    cta: "Gửi yêu cầu B2B",
  },
];

export function HeroCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 5600, stopOnInteraction: false, stopOnMouseEnter: true }),
  ]);
  const [index, setIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <section className="relative isolate overflow-x-clip bg-stone">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {SLIDES.map((slide) => (
            <div key={slide.kicker} className="relative min-w-0 flex-[0_0_100%]">
              <div className="relative min-h-[420px] md:min-h-[560px]">
                <EditorialImage
                  fileName={slide.image}
                  alt={slide.title}
                  width={1600}
                  height={900}
                  priority={slide.image === "hero-flagship.webp"}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.94)_0%,rgba(255,255,255,0.82)_42%,rgba(24,16,41,0.18)_100%)]" />
                <div className="container-page relative flex min-h-[420px] items-center py-12 md:min-h-[560px]">
                  <div className="max-w-xl">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
                      {slide.kicker}
                    </p>
                    <h1 className="headline mt-3 text-3xl leading-[1.15] md:text-5xl">
                      {slide.title}
                    </h1>
                    <p className="mt-4 max-w-lg text-sm leading-7 text-muted md:text-base">
                      {slide.text}
                    </p>
                    <Link href={slide.href} className="btn-primary mt-6">
                      {slide.cta}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container-page pointer-events-none absolute inset-x-0 bottom-5 flex items-center justify-between">
        <div className="pointer-events-auto flex gap-2">
          {SLIDES.map((slide, slideIndex) => (
            <button
              key={slide.kicker}
              type="button"
              aria-label={`Chuyển tới slide ${slideIndex + 1}`}
              onClick={() => emblaApi?.scrollTo(slideIndex)}
              className={cn(
                "h-2.5 rounded-full transition-all",
                index === slideIndex
                  ? "w-6 bg-brand"
                  : "w-2.5 bg-midnight/35 ring-1 ring-midnight/20",
              )}
            />
          ))}
        </div>
        <div className="pointer-events-auto flex gap-2">
          <button
            type="button"
            aria-label="Slide trước"
            onClick={() => emblaApi?.scrollPrev()}
            className="inline-flex h-11 w-11 items-center justify-center bg-white text-foreground shadow-sm"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Slide sau"
            onClick={() => emblaApi?.scrollNext()}
            className="inline-flex h-11 w-11 items-center justify-center bg-white text-foreground shadow-sm"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}

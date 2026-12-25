"use client";

import { usePathname } from "next/navigation";
import { MessageCircle, Phone, X } from "lucide-react";
import { company } from "@/data/company";
import { useUi } from "@/context/ui-context";
import { cn } from "@/lib/cn";

export function ZaloButton() {
  const { zaloOpen, openZalo, closeZalo } = useUi();
  const pathname = usePathname();
  const onProductPage =
    pathname.startsWith("/products/") &&
    pathname !== "/products/" &&
    pathname !== "/products";

  return (
    <>
      <button
        type="button"
        onClick={openZalo}
        className={cn(
          "fixed right-3 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#0068FF] text-white shadow-lg md:bottom-6 md:h-12 md:w-auto md:gap-2 md:px-4 md:text-sm md:font-semibold",
          onProductPage
            ? "bottom-[calc(148px+env(safe-area-inset-bottom))]"
            : "bottom-[calc(80px+env(safe-area-inset-bottom))]",
        )}
        aria-label="Tư vấn Zalo"
      >
        <MessageCircle size={18} />
        <span className="hidden md:inline">Zalo</span>
      </button>

      {zaloOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/40 p-4 md:items-center">
          <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-navy">Tư vấn nhanh</p>
                <p className="mt-1 text-sm text-muted">
                  Nhắn Zalo hoặc gọi hotline để được hỗ trợ chọn hàng và báo giá.
                </p>
              </div>
              <button
                type="button"
                onClick={closeZalo}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-sand"
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-5 grid gap-3">
              <a
                href={company.zaloUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full bg-[#0068FF]"
              >
                <MessageCircle size={18} />
                Chat Zalo {company.zalo}
              </a>
              <a href={`tel:${company.phone.replace(/\s/g, "")}`} className="btn-secondary w-full">
                <Phone size={18} />
                Gọi {company.phone}
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
